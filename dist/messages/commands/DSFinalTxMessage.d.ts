import { Message, type MessageOptions } from '../Message.js';
export interface DSFinalTxArgs {
    sessionId: number;
    txBytes: Uint8Array;
}
export declare class DSFinalTxMessage extends Message implements DSFinalTxArgs {
    sessionId: number;
    txBytes: Uint8Array;
    constructor(arg: DSFinalTxArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
