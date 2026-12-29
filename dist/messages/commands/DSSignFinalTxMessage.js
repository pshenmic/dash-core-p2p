import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeItems } from '../../coinjoin/wire.js';
export class DSSignFinalTxMessage extends Message {
    signedInputs = [];
    constructor(arg, options) {
        super({ ...options, command: 'dss' });
        this.signedInputs = arg?.signedInputs ?? this.signedInputs;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.signedInputs = r.items(true);
        r.done();
    }
    getPayload() {
        return writeItems(new BufferWriter(), this.signedInputs).concat();
    }
}
//# sourceMappingURL=DSSignFinalTxMessage.js.map