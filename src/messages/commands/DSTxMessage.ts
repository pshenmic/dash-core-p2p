import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeSignature } from '../../coinjoin/wire.js';
import { utils } from 'dash-core-sdk';

export interface DSTxArgs {
  txBytes: Uint8Array;
  proTxHash: Uint8Array;
  signature: Uint8Array;
  sigTime: bigint;
}

export class DSTxMessage extends Message implements DSTxArgs {
  txBytes: Uint8Array = new Uint8Array(0);
  proTxHash: Uint8Array = new Uint8Array(0);
  signature: Uint8Array = new Uint8Array(0);
  sigTime: bigint = 0n;

  constructor(arg: DSTxArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dstx' });
    this.txBytes = arg?.txBytes ?? this.txBytes;
    this.proTxHash = arg?.proTxHash ?? this.proTxHash;
    this.signature = arg?.signature ?? this.signature;
    this.sigTime = arg?.sigTime ?? this.sigTime;
  }

  private unsigned(): BufferWriter {
    if (this.proTxHash.length !== 32) throw new Error('Expected 32-byte proTxHash');
    return new BufferWriter().write(this.txBytes).write(this.proTxHash);
  }

  get signatureHash(): Uint8Array {
    return utils.doubleSHA256(this.unsigned().writeUInt64LE(this.sigTime).concat());
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.txBytes = r.transaction();
    this.proTxHash = r.read(32);
    this.signature = r.read(r.size(512));
    this.sigTime = BigInt.asIntN(64, r.readUInt64LE());
    r.done();
  }

  getPayload(): Uint8Array {
    return writeSignature(this.unsigned(), this.signature).writeUInt64LE(this.sigTime).concat();
  }
}
