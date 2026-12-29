import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { COINJOIN_POOL_STATES_WIRE, COINJOIN_POOL_MESSAGES_WIRE } from '../../coinjoin/types.js';
export class DSStatusUpdateMessage extends Message {
    sessionId = 0;
    state = 'idle';
    kind = 'rejected';
    message = 'no_error';
    constructor(arg, options) {
        super({ ...options, command: 'dssu' });
        this.sessionId = arg?.sessionId ?? this.sessionId;
        this.state = arg?.state ?? this.state;
        this.kind = arg?.kind ?? this.kind;
        this.message = arg?.message ?? this.message;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.sessionId = r.readInt32LE();
        this.state = r.enumValue(COINJOIN_POOL_STATES_WIRE);
        this.kind = r.enumValue(['rejected', 'accepted']);
        this.message = r.enumValue(COINJOIN_POOL_MESSAGES_WIRE);
        r.done();
    }
    getPayload() {
        return new BufferWriter().writeInt32LE(this.sessionId)
            .writeInt32LE(COINJOIN_POOL_STATES_WIRE.indexOf(this.state))
            .writeInt32LE(this.kind === 'accepted' ? 1 : 0)
            .writeInt32LE(COINJOIN_POOL_MESSAGES_WIRE.indexOf(this.message)).concat();
    }
}
//# sourceMappingURL=DSStatusUpdateMessage.js.map