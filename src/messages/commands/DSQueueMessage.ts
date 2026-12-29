import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeSignature } from '../../coinjoin/wire.js';
import { utils } from 'dash-core-sdk';

export interface DSQueueArgs {
  denom: number;
  proTxHash: Uint8Array;
  time: bigint;
  ready: boolean;
  signature: Uint8Array;
}

export class DSQueueMessage extends Message implements DSQueueArgs {
  denom: number = 0;
  proTxHash: Uint8Array = new Uint8Array(0);
  time: bigint = 0n;
  ready: boolean = false;
  signature: Uint8Array = new Uint8Array(0);

  constructor(arg: DSQueueArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dsq' });
    this.denom = arg?.denom ?? this.denom;
    this.proTxHash = arg?.proTxHash ?? this.proTxHash;
    this.time = arg?.time ?? this.time;
    this.ready = arg?.ready ?? this.ready;
    this.signature = arg?.signature ?? this.signature;
  }

  private unsigned(): BufferWriter {
    if (this.proTxHash.length !== 32) throw new Error('Expected 32-byte proTxHash');
    return new BufferWriter().writeInt32LE(this.denom).write(this.proTxHash)
      .writeUInt64LE(this.time).writeUInt8(Number(this.ready));
  }

  get signatureHash(): Uint8Array {
    return utils.doubleSHA256(this.unsigned().concat());
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.denom = r.readInt32LE();
    this.proTxHash = r.read(32);
    this.time = BigInt.asIntN(64, r.readUInt64LE());
    this.ready = r.bool();
    this.signature = r.read(r.size(512));
    r.done();
  }

  getPayload(): Uint8Array {
    return writeSignature(this.unsigned(), this.signature).concat();
  }
}
