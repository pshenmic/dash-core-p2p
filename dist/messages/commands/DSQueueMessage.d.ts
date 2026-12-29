import { Message, type MessageOptions } from '../Message.js';
export interface DSQueueArgs {
    denom: number;
    proTxHash: Uint8Array;
    time: bigint;
    ready: boolean;
    signature: Uint8Array;
}
export declare class DSQueueMessage extends Message implements DSQueueArgs {
    denom: number;
    proTxHash: Uint8Array;
    time: bigint;
    ready: boolean;
    signature: Uint8Array;
    constructor(arg: DSQueueArgs | undefined, options: MessageOptions);
    private unsigned;
    get signatureHash(): Uint8Array;
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
