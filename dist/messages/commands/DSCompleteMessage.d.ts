import { Message, type MessageOptions } from '../Message.js';
import { CoinJoinPoolMessage } from '../../coinjoin/types.js';
export interface DSCompleteArgs {
    sessionId: number;
    message: CoinJoinPoolMessage;
}
export declare class DSCompleteMessage extends Message implements DSCompleteArgs {
    sessionId: number;
    message: CoinJoinPoolMessage;
    constructor(arg: DSCompleteArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
