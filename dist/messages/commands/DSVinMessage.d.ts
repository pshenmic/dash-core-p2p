import { Message, type MessageOptions } from '../Message.js';
export interface DSVinArgs {
    inputs: Uint8Array[];
    collateralTx: Uint8Array;
    outputs: Uint8Array[];
}
export declare class DSVinMessage extends Message implements DSVinArgs {
    inputs: Uint8Array[];
    collateralTx: Uint8Array;
    outputs: Uint8Array[];
    constructor(arg: DSVinArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
