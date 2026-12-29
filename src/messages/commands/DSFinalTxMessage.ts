import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';

export interface DSFinalTxArgs {
  sessionId: number;
  txBytes: Uint8Array;
}

export class DSFinalTxMessage extends Message implements DSFinalTxArgs {
  sessionId: number = 0;
  txBytes: Uint8Array = new Uint8Array(0);

  constructor(arg: DSFinalTxArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dsf' });
    this.sessionId = arg?.sessionId ?? this.sessionId;
    this.txBytes = arg?.txBytes ?? this.txBytes;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.sessionId = r.readInt32LE();
    this.txBytes = r.transaction();
    r.done();
  }

  getPayload(): Uint8Array {
    return new BufferWriter().writeInt32LE(this.sessionId).write(this.txBytes).concat();
  }
}
