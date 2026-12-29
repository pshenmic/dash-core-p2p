import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeSignature } from '../../coinjoin/wire.js';
import { utils } from 'dash-core-sdk';
export class DSQueueMessage extends Message {
    denom = 0;
    proTxHash = new Uint8Array(0);
    time = 0n;
    ready = false;
    signature = new Uint8Array(0);
    constructor(arg, options) {
        super({ ...options, command: 'dsq' });
        this.denom = arg?.denom ?? this.denom;
        this.proTxHash = arg?.proTxHash ?? this.proTxHash;
        this.time = arg?.time ?? this.time;
        this.ready = arg?.ready ?? this.ready;
        this.signature = arg?.signature ?? this.signature;
    }
    unsigned() {
        if (this.proTxHash.length !== 32)
            throw new Error('Expected 32-byte proTxHash');
        return new BufferWriter().writeInt32LE(this.denom).write(this.proTxHash)
            .writeUInt64LE(this.time).writeUInt8(Number(this.ready));
    }
    get signatureHash() {
        return utils.doubleSHA256(this.unsigned().concat());
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.denom = r.readInt32LE();
        this.proTxHash = r.read(32);
        this.time = BigInt.asIntN(64, r.readUInt64LE());
        this.ready = r.bool();
        this.signature = r.read(r.size(512));
        r.done();
    }
    getPayload() {
        return writeSignature(this.unsigned(), this.signature).concat();
    }
}
//# sourceMappingURL=DSQueueMessage.js.map