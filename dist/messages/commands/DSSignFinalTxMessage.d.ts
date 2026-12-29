import { Message, type MessageOptions } from '../Message.js';
export interface DSSignFinalTxArgs {
    signedInputs: Uint8Array[];
}
export declare class DSSignFinalTxMessage extends Message implements DSSignFinalTxArgs {
    signedInputs: Uint8Array[];
    constructor(arg: DSSignFinalTxArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
