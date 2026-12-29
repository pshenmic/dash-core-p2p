import { BufferReader } from '../encoding/BufferReader.js';
import { COINJOIN_MAX_POOL_IO_COUNT } from './types.js';
// Embedded transactions have no length prefix. Keep exact wire bytes for the
// caller's signer and scan only the boundaries of each CTxIn/CTxOut.
export class CoinJoinReader extends BufferReader {
    data;
    constructor(data) {
        super(data);
        this.data = data;
    }
    read(n) {
        if (n > this.data.length - this.pos)
            throw new Error('Truncated CoinJoin payload');
        return super.read(n);
    }
    readUInt8() { return this.read(1)[0]; }
    done() {
        if (this.pos !== this.data.length)
            throw new Error('Invalid CoinJoin payload length');
    }
    bool() {
        const value = this.readUInt8();
        if (value > 1)
            throw new Error('Invalid boolean');
        return value === 1;
    }
    size(max = this.data.length) {
        const start = this.pos;
        const count = this.readVarintNum();
        const length = count < 253 ? 1 : count <= 65535 ? 3 : count <= 0xffffffff ? 5 : 9;
        if (count > max || this.pos - start !== length)
            throw new Error('Invalid CompactSize');
        return count;
    }
    skipItem(input) {
        this.read(input ? 36 : 8);
        this.read(this.size());
        if (input)
            this.read(4);
    }
    items(input) {
        return Array.from({ length: this.size(COINJOIN_MAX_POOL_IO_COUNT) }, () => {
            const start = this.pos;
            this.skipItem(input);
            return this.data.subarray(start, this.pos);
        });
    }
    transaction() {
        const start = this.pos;
        const version = this.readUInt16LE();
        const type = this.readUInt16LE();
        for (let n = this.size(); n; n--)
            this.skipItem(true);
        for (let n = this.size(); n; n--)
            this.skipItem(false);
        this.read(4);
        if (version >= 3 && type !== 0)
            this.read(this.size());
        return this.data.subarray(start, this.pos);
    }
    enumValue(values) {
        const value = values[this.readInt32LE()];
        if (value === undefined)
            throw new Error('Invalid CoinJoin status');
        return value;
    }
}
export function writeItems(writer, items) {
    if (items.length > COINJOIN_MAX_POOL_IO_COUNT)
        throw new Error('Too many CoinJoin entries');
    writer.writeVarintNum(items.length);
    for (const item of items)
        writer.write(item);
    return writer;
}
export function writeSignature(writer, signature) {
    if (signature.length > 512)
        throw new Error('Oversized signature');
    return writer.writeVarintNum(signature.length).write(signature);
}
//# sourceMappingURL=wire.js.map