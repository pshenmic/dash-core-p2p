import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';
import { COINJOIN_REBALANCE_VERSION } from '../../coinjoin/types.js';
export class DSAcceptMessage extends Message {
    denom = 0;
    collateralTx = new Uint8Array(0);
    flags = 0;
    hasFlags;
    constructor(arg, options) {
        super({ ...options, command: 'dsa' });
        this.hasFlags = (options.protocolVersion ?? 0) >= COINJOIN_REBALANCE_VERSION;
        this.denom = arg?.denom ?? this.denom;
        this.collateralTx = arg?.collateralTx ?? this.collateralTx;
        this.flags = arg?.flags ?? this.flags;
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.denom = r.readInt32LE();
        this.collateralTx = r.transaction();
        this.flags = this.hasFlags ? r.readUInt8() : 0;
        r.done();
    }
    getPayload() {
        const w = new BufferWriter().writeInt32LE(this.denom).write(this.collateralTx);
        if (this.hasFlags)
            w.writeUInt8(this.flags);
        return w.concat();
    }
}
//# sourceMappingURL=DSAcceptMessage.js.map