import { Message, type MessageOptions } from '../Message.js';
export interface DSTxArgs {
    txBytes: Uint8Array;
    proTxHash: Uint8Array;
    signature: Uint8Array;
    sigTime: bigint;
}
export declare class DSTxMessage extends Message implements DSTxArgs {
    txBytes: Uint8Array;
    proTxHash: Uint8Array;
    signature: Uint8Array;
    sigTime: bigint;
    constructor(arg: DSTxArgs | undefined, options: MessageOptions);
    private unsigned;
    get signatureHash(): Uint8Array;
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
