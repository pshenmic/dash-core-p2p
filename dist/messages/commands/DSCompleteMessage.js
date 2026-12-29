import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { COINJOIN_POOL_MESSAGES_WIRE } from '../../coinjoin/types.js';
export class DSCompleteMessage extends Message {
    sessionId = 0;
    message = 'no_error';
    constructor(arg, options) {
        super({ ...options, command: 'dsc' });
        this.sessionId = arg?.sessionId ?? this.sessionId;
        this.message = arg?.message ?? this.message;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.sessionId = r.readInt32LE();
        this.message = r.enumValue(COINJOIN_POOL_MESSAGES_WIRE);
        r.done();
    }
    getPayload() {
        return new BufferWriter().writeInt32LE(this.sessionId)
            .writeInt32LE(COINJOIN_POOL_MESSAGES_WIRE.indexOf(this.message)).concat();
    }
}
//# sourceMappingURL=DSCompleteMessage.js.map