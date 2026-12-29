import { Message } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeSignature } from '../../coinjoin/wire.js';
import { utils } from 'dash-core-sdk';
export class DSTxMessage extends Message {
    txBytes = new Uint8Array(0);
    proTxHash = new Uint8Array(0);
    signature = new Uint8Array(0);
    sigTime = 0n;
    constructor(arg, options) {
        super({ ...options, command: 'dstx' });
        this.txBytes = arg?.txBytes ?? this.txBytes;
        this.proTxHash = arg?.proTxHash ?? this.proTxHash;
        this.signature = arg?.signature ?? this.signature;
        this.sigTime = arg?.sigTime ?? this.sigTime;
    }
    unsigned() {
        if (this.proTxHash.length !== 32)
            throw new Error('Expected 32-byte proTxHash');
        return new BufferWriter().write(this.txBytes).write(this.proTxHash);
    }
    get signatureHash() {
        return utils.doubleSHA256(this.unsigned().writeUInt64LE(this.sigTime).concat());
    }
    setPayload(payload) {
        const r = new CoinJoinReader(payload);
        this.txBytes = r.transaction();
        this.proTxHash = r.read(32);
        this.signature = r.read(r.size(512));
        this.sigTime = BigInt.asIntN(64, r.readUInt64LE());
        r.done();
    }
    getPayload() {
        return writeSignature(this.unsigned(), this.signature).writeUInt64LE(this.sigTime).concat();
    }
}
//# sourceMappingURL=DSTxMessage.js.map