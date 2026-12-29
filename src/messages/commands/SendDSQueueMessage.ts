import { Message, type MessageOptions } from '../Message.js';
import { CoinJoinReader } from '../../coinjoin/wire.js';

export interface SendDSQueueArgs {
  enabled: boolean;
}

export class SendDSQueueMessage extends Message implements SendDSQueueArgs {
  enabled: boolean = false;

  constructor(arg: SendDSQueueArgs | boolean | undefined, options: MessageOptions) {
    super({ ...options, command: 'senddsq' });
    this.enabled = typeof arg === 'boolean' ? arg : arg?.enabled ?? false;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.enabled = r.bool();
    r.done();
  }

  getPayload(): Uint8Array {
    return Uint8Array.of(Number(this.enabled));
  }
}
