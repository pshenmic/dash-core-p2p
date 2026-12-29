import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
export class DSFinalTxMessage extends Message {
    sessionId = 0;
    txBytes = new Uint8Array(0);
    constructor(arg, options) {
        super({ ...options, command: 'dsf' });
        this.sessionId = arg?.sessionId ?? this.sessionId;
        this.txBytes = arg?.txBytes ?? this.txBytes;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.sessionId = r.readInt32LE();
        this.txBytes = r.transaction();
        r.done();
    }
    getPayload() {
        return new BufferWriter().writeInt32LE(this.sessionId).write(this.txBytes).concat();
    }
}
//# sourceMappingURL=DSFinalTxMessage.js.map