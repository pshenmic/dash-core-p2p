import { Message, type MessageOptions } from '../Message.js';
export interface SendDSQueueArgs {
    enabled: boolean;
}
export declare class SendDSQueueMessage extends Message implements SendDSQueueArgs {
    enabled: boolean;
    constructor(arg: SendDSQueueArgs | boolean | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
