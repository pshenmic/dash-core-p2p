import { BufferReader } from '../encoding/BufferReader.js';
import { BufferWriter } from '../encoding/BufferWriter.js';
export declare class CoinJoinReader extends BufferReader {
    private readonly data;
    constructor(data: Uint8Array);
    read(n: number): Uint8Array;
    readUInt8(): number;
    done(): void;
    bool(): boolean;
    size(max?: number): number;
    private skipItem;
    items(input: boolean): Uint8Array[];
    transaction(): Uint8Array;
    enumValue<T extends string>(values: readonly T[]): T;
}
export declare function writeItems(writer: BufferWriter, items: Uint8Array[]): BufferWriter;
export declare function writeSignature(writer: BufferWriter, signature: Uint8Array): BufferWriter;
