import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import EventEmitter from 'eventemitter3';
import { bls } from 'dash-core-sdk';
import {
  Messages, Peer, Pool, Inventory, CoinJoinRunner, CoinJoinQueueTracker,
  verifyOperatorBasicSignature,
} from '../dist/index.js';

const m = new Messages({ protocolVersion: 70241 });
const secret = new Uint8Array(32).fill(1);
const key = bls.blsPublicKey(secret);
const proTxHash = Uint8Array.from({ length: 32 }, (_, i) => i);
const display = Buffer.from(proTxHash).reverse().toString('hex');
const inputs = [new Uint8Array(41)];
const outputs = [new Uint8Array(9)];
const txBytes = Uint8Array.of(2, 0, 0, 0, 1, ...inputs[0], 1, ...outputs[0], 0, 0, 0, 0);
const accept = { denom: 1, collateralTx: txBytes, flags: 1 };
const sha = bytes => createHash('sha256').update(bytes).digest();

function queue(time, ready = true) {
  const q = m.DSQueue({ denom: 1, proTxHash, time, ready });
  q.signature = bls.blsSign(q.signatureHash, secret);
  return q;
}

describe('CoinJoin', () => {
  it('round trips every command and rejects truncated or trailing bytes', () => {
    const q = queue(100n);
    const dstx = m.DSTx({ txBytes, proTxHash, signature: q.signature, sigTime: 123n });
    for (const msg of [
      q, dstx, m.DSAccept(accept), m.DSVin({ inputs, outputs, collateralTx: txBytes }),
      m.DSSignFinalTx({ signedInputs: inputs }), m.SendDSQueue(false),
      m.DSStatusUpdate({ sessionId: 7, state: 'queue', kind: 'accepted', message: 'no_error' }),
      m.DSFinalTx({ sessionId: 7, txBytes }), m.DSComplete({ sessionId: 7, message: 'success' }),
    ]) {
      const bytes = msg.toBytes();
      assert.deepEqual(m.parseBytes(bytes).message.toBytes(), bytes);
      assert.throws(() => msg.setPayload(bytes.subarray(24, -1)));
      assert.throws(() => msg.setPayload(Uint8Array.of(...bytes.subarray(24), 0)));
    }
    const unsigned = Uint8Array.of(...txBytes, ...proTxHash, 123, 0, 0, 0, 0, 0, 0, 0);
    assert.deepEqual(dstx.signatureHash, Uint8Array.from(sha(sha(unsigned))));
    assert.throws(() => m.DSQueue.fromBytes(new Uint8Array(8)));
    assert.throws(() => m.DSSignFinalTx.fromBytes(Uint8Array.of(253, 0, 0)));
  });

  it('gates flags on the common protocol version', () => {
    const old = new Messages({ protocolVersion: 70240 });
    const legacy = old.DSAccept(accept).getPayload();
    assert.deepEqual(m.DSAccept(accept).getPayload(), Uint8Array.of(...legacy, 1));
    assert.equal(old.DSAccept.fromBytes(legacy).flags, 0);
    assert.throws(() => m.DSAccept.fromBytes(legacy));
  });

  it('verifies unsigned DSQ bytes with basic and legacy operator keys', () => {
    const q = queue(100n);
    const hash = sha(sha(q.getPayload().subarray(0, 45)));
    assert.deepEqual(q.signatureHash, Uint8Array.from(hash));
    for (const pk of [key, bls.basicToLegacyPublicKey(key)]) {
      assert(verifyOperatorBasicSignature(pk, q.signature, q.signatureHash));
    }
    q.ready = false;
    assert(!verifyOperatorBasicSignature(key, q.signature, q.signatureHash));
  });

  it('subscribes, requests DSQ/DSTX inventory and tracks verified queues until expiry', () => {
    let now = 100n;
    const tracker = new CoinJoinQueueTracker(hash => hash === display ? key : undefined, () => now);
    const pool = new Pool();
    const peer = new Peer({});
    const sent = [];
    peer.sendMessage = msg => sent.push(msg);
    pool._addPeerEventHandlers(peer, {});
    const detach = tracker.listen(pool, true);
    peer.emit('ready');
    peer.emit('inv', m.Inventory.fromBytes(m.Inventory([
      Inventory.forDSQ(display), Inventory.forDSTX(display), Inventory.forTransaction(display),
    ]).getPayload()));
    assert.equal(sent[0].enabled, true);
    assert.equal(sent[1].command, 'getdata');
    assert.deepEqual(sent[1].inventory.map(i => i.type), [32, 16]);
    assert.deepEqual(sent[1].inventory[0].hash, proTxHash);
    assert.equal(m.GetData.forDSQ(display).inventory[0].type, 32);
    assert.equal(m.Inventory.forDSTX(display).inventory[0].type, 16);
    const q = queue(now, false);
    assert(!tracker.accept(queue(69n)));
    assert(!tracker.accept(queue(131n)));
    const forged = queue(now);
    forged.signature[0] ^= 1;
    assert(!tracker.accept(forged));
    peer.emit('dsq', q);
    assert.equal(tracker.snapshot()[0].ready, false);
    assert(!tracker.accept(q));
    assert(tracker.accept(queue(now)));
    assert(!tracker.accept(q));
    detach();
    now += 31n;
    assert.deepEqual(tracker.snapshot(), []);
    peer.emit('dsq', queue(now));
    assert.deepEqual(tracker.snapshot(), []);
  });
});

class Socket extends EventEmitter {
  sent = [];
  connect() { this.emit('connect'); }
  write(bytes) { this.sent.push(m.parseBytes(bytes).message.command); }
  receive(msg) { this.emit('data', msg.toBytes()); }
  destroy() { this.closed = true; }
}
const tick = () => new Promise(resolve => setImmediate(resolve));
const options = socket => ({
  ...accept, network: 'mainnet', socketFactory: () => socket,
  masternode: { host: 'localhost', port: 9999, proTxHash: display, operatorPublicKey: key },
  createEntry: async () => ({ inputs, outputs }),
  signFinalTx: async bytes => { assert.deepEqual(bytes, txBytes); return inputs; },
});

describe('CoinJoinRunner', () => {
  it('completes one session, ignoring unsolicited and repeated signing requests', async () => {
    const socket = new Socket();
    const runner = new CoinJoinRunner();
    const done = runner.run(options(socket));
    await tick();
    socket.receive(m.Version());
    socket.receive(m.VerAck());
    const final = m.DSFinalTx({ sessionId: 7, txBytes });
    socket.receive(final);
    socket.receive(m.DSStatusUpdate({ sessionId: 7, kind: 'accepted', state: 'queue', message: 'no_error' }));
    socket.receive(m.Inventory.forDSQ(display));
    socket.receive(queue(BigInt(Math.floor(Date.now() / 1000))));
    await tick();
    socket.receive(m.DSFinalTx({ sessionId: 8, txBytes }));
    socket.receive(final);
    socket.receive(final);
    await tick();
    socket.receive(m.DSComplete({ sessionId: 8, message: 'success' }));
    assert.equal(runner.getStatus().state, 'signed');
    socket.receive(m.DSComplete({ sessionId: 7, message: 'success' }));
    assert.equal((await done).state, 'complete');
    assert.deepEqual(socket.sent, ['version', 'verack', 'senddsq', 'dsa', 'getdata', 'dsi', 'dss']);
    assert(socket.closed);
  });

  it('closes on timeout and cancellation', async () => {
    const socket = new Socket();
    const runner = new CoinJoinRunner();
    const result = await runner.run({ ...options(socket), timeouts: { handshake: 5 } });
    assert.match(result.error, /timed out/);
    assert(socket.closed);
    const next = runner.run(options(new Socket()));
    runner.stop();
    assert.equal((await next).state, 'error');
  });
});
