import { Message } from '../Message.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
export class SendDSQueueMessage extends Message {
    enabled = false;
    constructor(arg, options) {
        super({ ...options, command: 'senddsq' });
        this.enabled = typeof arg === 'boolean' ? arg : arg?.enabled ?? false;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.enabled = r.bool();
        r.done();
    }
    getPayload() {
        return Uint8Array.of(Number(this.enabled));
    }
}
//# sourceMappingURL=SendDSQueueMessage.js.map