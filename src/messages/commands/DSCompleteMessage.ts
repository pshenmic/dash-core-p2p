import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { CoinJoinPoolMessage, COINJOIN_POOL_MESSAGES_WIRE } from '../../coinjoin/types.js';

export interface DSCompleteArgs {
  sessionId: number;
  message: CoinJoinPoolMessage;
}

export class DSCompleteMessage extends Message implements DSCompleteArgs {
  sessionId: number = 0;
  message: CoinJoinPoolMessage = 'no_error';

  constructor(arg: DSCompleteArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dsc' });
    this.sessionId = arg?.sessionId ?? this.sessionId;
    this.message = arg?.message ?? this.message;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.sessionId = r.readInt32LE();
    this.message = r.enumValue(COINJOIN_POOL_MESSAGES_WIRE);
    r.done();
  }

  getPayload(): Uint8Array {
    return new BufferWriter().writeInt32LE(this.sessionId)
      .writeInt32LE(COINJOIN_POOL_MESSAGES_WIRE.indexOf(this.message)).concat();
  }
}
