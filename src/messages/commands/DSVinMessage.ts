import { Message, type MessageOptions } from '../Message.js';
import { BufferWriter } from '../../encoding/BufferWriter.js';
import { CoinJoinReader, writeItems } from '../../coinjoin/wire.js';

export interface DSVinArgs {
  inputs: Uint8Array[];
  collateralTx: Uint8Array;
  outputs: Uint8Array[];
}

export class DSVinMessage extends Message implements DSVinArgs {
  inputs: Uint8Array[] = [];
  collateralTx: Uint8Array = new Uint8Array(0);
  outputs: Uint8Array[] = [];

  constructor(arg: DSVinArgs | undefined, options: MessageOptions) {
    super({ ...options, command: 'dsi' });
    this.inputs = arg?.inputs ?? this.inputs;
    this.collateralTx = arg?.collateralTx ?? this.collateralTx;
    this.outputs = arg?.outputs ?? this.outputs;
  }

  setPayload(payload: Uint8Array): void {
    const r = new CoinJoinReader(payload);
    this.inputs = r.items(true);
    this.collateralTx = r.transaction();
    this.outputs = r.items(false);
    r.done();
  }

  getPayload(): Uint8Array {
    const w = writeItems(new BufferWriter(), this.inputs).write(this.collateralTx);
    return writeItems(w, this.outputs).concat();
  }
}
