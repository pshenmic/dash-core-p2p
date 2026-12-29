import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { CoinJoinPoolState, CoinJoinPoolMessage, COINJOIN_POOL_STATES_WIRE, COINJOIN_POOL_MESSAGES_WIRE } from '../../coinjoin/types.js';

export interface DSStatusUpdateArgs {
  sessionId: number;
  state: CoinJoinPoolState;
  kind: 'accepted' | 'rejected';
  message: CoinJoinPoolMessage;
}

export class DSStatusUpdateMessage extends Message implements DSStatusUpdateArgs {
  sessionId: number = 0;
  state: CoinJoinPoolState = 'idle';
  kind: 'accepted' | 'rejected' = 'rejected';
  message: CoinJoinPoolMessage = 'no_error';

  constructor(arg: DSStatusUpdateArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dssu' });
    this.sessionId = arg?.sessionId ?? this.sessionId;
    this.state = arg?.state ?? this.state;
    this.kind = arg?.kind ?? this.kind;
    this.message = arg?.message ?? this.message;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.sessionId = r.readInt32LE();
    this.state = r.enumValue(COINJOIN_POOL_STATES_WIRE);
    this.kind = r.enumValue(['rejected', 'accepted'] as const);
    this.message = r.enumValue(COINJOIN_POOL_MESSAGES_WIRE);
    r.done();
  }

  getPayload(): Uint8Array {
    return new BufferWriter().writeInt32LE(this.sessionId)
      .writeInt32LE(COINJOIN_POOL_STATES_WIRE.indexOf(this.state))
      .writeInt32LE(this.kind === 'accepted' ? 1 : 0)
      .writeInt32LE(COINJOIN_POOL_MESSAGES_WIRE.indexOf(this.message)).concat();
  }
}
