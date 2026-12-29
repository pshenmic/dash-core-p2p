import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeItems } from '../../coinjoin/wire.js';
export class DSVinMessage extends Message {
    inputs = [];
    collateralTx = new Uint8Array(0);
    outputs = [];
    constructor(arg, options) {
        super({ ...options, command: 'dsi' });
        this.inputs = arg?.inputs ?? this.inputs;
        this.collateralTx = arg?.collateralTx ?? this.collateralTx;
        this.outputs = arg?.outputs ?? this.outputs;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.inputs = r.items(true);
        this.collateralTx = r.transaction();
        this.outputs = r.items(false);
        r.done();
    }
    getPayload() {
        const w = writeItems(new BufferWriter(), this.inputs).write(this.collateralTx);
        return writeItems(w, this.outputs).concat();
    }
}
//# sourceMappingURL=DSVinMessage.js.map