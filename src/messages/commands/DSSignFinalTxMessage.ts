import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeItems } from '../../coinjoin/wire.js';

export interface DSSignFinalTxArgs {
  signedInputs: Uint8Array[];
}

export class DSSignFinalTxMessage extends Message implements DSSignFinalTxArgs {
  signedInputs: Uint8Array[] = [];

  constructor(arg: DSSignFinalTxArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dss' });
    this.signedInputs = arg?.signedInputs ?? this.signedInputs;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.signedInputs = r.items(true);
    r.done();
  }

  getPayload(): Uint8Array {
    return writeItems(new BufferWriter(), this.signedInputs).concat();
  }
}
