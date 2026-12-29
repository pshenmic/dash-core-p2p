import { Message, type MessageOptions } from '../Message.js';
export interface DSAcceptArgs {
    denom: number;
    collateralTx: Uint8Array;
    flags?: number;
}
export declare class DSAcceptMessage extends Message implements DSAcceptArgs {
    denom: number;
    collateralTx: Uint8Array;
    flags: number;
    private readonly hasFlags;
    constructor(arg: DSAcceptArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
