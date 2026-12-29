import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { COINJOIN_REBALANCE_VERSION } from '../../coinjoin/types.js';

export interface DSAcceptArgs {
  denom: number;
  collateralTx: Uint8Array;
  flags?: number;
}

export class DSAcceptMessage extends Message implements DSAcceptArgs {
  denom: number = 0;
  collateralTx: Uint8Array = new Uint8Array(0);
  flags: number = 0;
  private readonly hasFlags: boolean;

  constructor(arg: DSAcceptArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dsa' });
    this.hasFlags = (options.protocolVersion ?? 0) >= COINJOIN_REBALANCE_VERSION;
    this.denom = arg?.denom ?? this.denom;
    this.collateralTx = arg?.collateralTx ?? this.collateralTx;
    this.flags = arg?.flags ?? this.flags;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.denom = r.readInt32LE();
    this.collateralTx = r.transaction();
    this.flags = this.hasFlags ? r.readUInt8() : 0;
    r.done();
  }

  getPayload(): Uint8Array {
    const w = new BufferWriter().writeInt32LE(this.denom).write(this.collateralTx);
    if (this.hasFlags) w.writeUInt8(this.flags);
    return w.concat();
  }
}
