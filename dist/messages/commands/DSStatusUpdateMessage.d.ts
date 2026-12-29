import { Message, type MessageOptions } from '../Message.js';
import { CoinJoinPoolState, CoinJoinPoolMessage } from '../../coinjoin/types.js';
export interface DSStatusUpdateArgs {
    sessionId: number;
    state: CoinJoinPoolState;
    kind: 'accepted' | 'rejected';
    message: CoinJoinPoolMessage;
}
export declare class DSStatusUpdateMessage extends Message implements DSStatusUpdateArgs {
    sessionId: number;
    state: CoinJoinPoolState;
    kind: 'accepted' | 'rejected';
    message: CoinJoinPoolMessage;
    constructor(arg: DSStatusUpdateArgs | undefined, options: MessageOptions);
    setPayload(payload: Uint8Array): void;
    getPayload(): Uint8Array;
}
