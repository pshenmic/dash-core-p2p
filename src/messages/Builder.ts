import { DSTxMessage } from './commands/DSTxMessage.js';
import { SendDSQueueMessage } from './commands/SendDSQueueMessage.js';
import { DSStatusUpdateMessage } from './commands/DSStatusUpdateMessage.js';
import { DSCompleteMessage } from './commands/DSCompleteMessage.js';
import { DSFinalTxMessage } from './commands/DSFinalTxMessage.js';
import { DSSignFinalTxMessage } from './commands/DSSignFinalTxMessage.js';
import { DSVinMessage } from './commands/DSVinMessage.js';
import { DSAcceptMessage } from './commands/DSAcceptMessage.js';
import { Networks, type Network } from '../Network.js';
import { Inventory } from '../Inventory.js';
import type { MessageOptions } from './Message.js';
import type { Message } from './Message.js';

// Import all command classes
import { VersionMessage } from './commands/VersionMessage.js';
import { VerAckMessage } from './commands/VerAckMessage.js';
import { PingMessage } from './commands/PingMessage.js';
import { PongMessage } from './commands/PongMessage.js';
import { BlockMessage } from './commands/BlockMessage.js';
import { TransactionMessage } from './commands/TransactionMessage.js';
import { GetDataMessage } from './commands/GetDataMessage.js';
import { GetMnListDiffMessage } from './commands/GetMnListDiffMessage.js';
import { HeadersMessage } from './commands/HeadersMessage.js';
import { NotFoundMessage } from './commands/NotFoundMessage.js';
import { InvMessage } from './commands/InvMessage.js';
import { AddrMessage } from './commands/AddrMessage.js';
import { AlertMessage } from './commands/AlertMessage.js';
import { RejectMessage } from './commands/RejectMessage.js';
import { MerkleBlockMessage } from './commands/MerkleBlockMessage.js';
import { MnListDiffMessage } from './commands/MnListDiffMessage.js';
import { FilterLoadMessage } from './commands/FilterLoadMessage.js';
import { FilterAddMessage } from './commands/FilterAddMessage.js';
import { FilterClearMessage } from './commands/FilterClearMessage.js';
import { GetBlocksMessage } from './commands/GetBlocksMessage.js';
import { GetHeadersMessage } from './commands/GetHeadersMessage.js';
import { MemPoolMessage } from './commands/MemPoolMessage.js';
import { GetAddrMessage } from './commands/GetAddrMessage.js';
import { DSQueueMessage } from './commands/DSQueueMessage.js';
import { SyncStatusCountMessage } from './commands/SyncStatusCountMessage.js';
import { TXLockRequestMessage } from './commands/TXLockRequestMessage.js';
import { SendAddrV2Message } from './commands/SendAddrV2Message.js';
import { AddrV2Message } from './commands/AddrV2Message.js';
import { SendHeadersMessage } from './commands/SendHeadersMessage.js';
import { FeeFilterMessage } from './commands/FeeFilterMessage.js';
import { WTxIdRelayMessage } from './commands/WTxIdRelayMessage.js';
import { ISLockMessage } from './commands/ISLockMessage.js';
import { ISDLockMessage } from './commands/ISDLockMessage.js';
import { CLSigMessage } from './commands/CLSigMessage.js';
import { GetCFiltersMessage } from './commands/GetCFiltersMessage.js';
import { CFilterMessage } from './commands/CFilterMessage.js';
import { GetCFHeadersMessage } from './commands/GetCFHeadersMessage.js';
import { CFHeadersMessage } from './commands/CFHeadersMessage.js';
import { GetCFCheckptMessage } from './commands/GetCFCheckptMessage.js';
import { CFCheckptMessage } from './commands/CFCheckptMessage.js';
import { GovSyncMessage } from './commands/GovSyncMessage.js';
import { GovObjMessage } from './commands/GovObjMessage.js';
import { GovObjVoteMessage } from './commands/GovObjVoteMessage.js';

export interface BuilderOptions {
  network?: Network;
  protocolVersion?: number;
  [key: string]: unknown;
}

export type MessageFactory<T = unknown, M extends Message = Message> = {
  (arg?: T): M;
  fromBytes(bytes: Uint8Array): M;
  forTransaction?: (hash: Uint8Array | string) => M;
  forDSTX?: (hash: Uint8Array | string) => M;
  forDSQ?: (hash: Uint8Array | string) => M;
  forBlock?: (hash: Uint8Array | string) => M;
  forFilteredBlock?: (hash: Uint8Array | string) => M;
};

/** Factory for an inventory command (getdata, inv, notfound). */
export type InventoryMessageFactory<T = unknown, M extends Message = Message> = MessageFactory<T, M> & {
  forTransaction(hash: Uint8Array | string): M;
  forDSTX(hash: Uint8Array | string): M;
  forDSQ(hash: Uint8Array | string): M;
  forBlock(hash: Uint8Array | string): M;
  forFilteredBlock(hash: Uint8Array | string): M;
};

export interface Builder {
  defaults: {
    protocolVersion: number;
    network: unknown;
  };
  inventoryCommands: string[];
  commandsMap: Record<string, string>;
  unsupportedCommands: string[];
  commands: CommandFactories & Record<string, MessageFactory>;
  add(key: string, Command: new (arg: unknown, options: MessageOptions) => Message): void;
}

const COMMAND_MAP = {
  version: VersionMessage,
  verack: VerAckMessage,
  ping: PingMessage,
  pong: PongMessage,
  block: BlockMessage,
  tx: TransactionMessage,
  getdata: GetDataMessage,
  getmnlistd: GetMnListDiffMessage,
  headers: HeadersMessage,
  notfound: NotFoundMessage,
  inv: InvMessage,
  addr: AddrMessage,
  alert: AlertMessage,
  reject: RejectMessage,
  merkleblock: MerkleBlockMessage,
  mnlistdiff: MnListDiffMessage,
  filterload: FilterLoadMessage,
  filteradd: FilterAddMessage,
  filterclear: FilterClearMessage,
  getblocks: GetBlocksMessage,
  getheaders: GetHeadersMessage,
  mempool: MemPoolMessage,
  getaddr: GetAddrMessage,
  dsa: DSAcceptMessage,
  dsi: DSVinMessage,
  dss: DSSignFinalTxMessage,
  dsf: DSFinalTxMessage,
  dsc: DSCompleteMessage,
  dssu: DSStatusUpdateMessage,
  senddsq: SendDSQueueMessage,
  dstx: DSTxMessage,
  dsq: DSQueueMessage,
  ssc: SyncStatusCountMessage,
  ix: TXLockRequestMessage,
  sendaddrv2: SendAddrV2Message,
  addrv2: AddrV2Message,
  sendheaders: SendHeadersMessage,
  feefilter: FeeFilterMessage,
  wtxidrelay: WTxIdRelayMessage,
  islock: ISLockMessage,
  isdlock: ISDLockMessage,
  clsig: CLSigMessage,
  getcfilters: GetCFiltersMessage,
  cfilter: CFilterMessage,
  getcfheaders: GetCFHeadersMessage,
  cfheaders: CFHeadersMessage,
  getcfcheckpt: GetCFCheckptMessage,
  cfcheckpt: CFCheckptMessage,
  govsync: GovSyncMessage,
  govobj: GovObjMessage,
  govobjvote: GovObjVoteMessage,
} satisfies Record<string, new (arg: any, options: any) => Message>;

const COMMAND_NAMES = {
  version: 'Version',
  verack: 'VerAck',
  ping: 'Ping',
  pong: 'Pong',
  block: 'Block',
  tx: 'Transaction',
  getdata: 'GetData',
  getmnlistd: 'GetMnListDiff',
  headers: 'Headers',
  notfound: 'NotFound',
  inv: 'Inventory',
  addr: 'Addresses',
  alert: 'Alert',
  reject: 'Reject',
  merkleblock: 'MerkleBlock',
  mnlistdiff: 'MnListDiff',
  filterload: 'FilterLoad',
  filteradd: 'FilterAdd',
  filterclear: 'FilterClear',
  getblocks: 'GetBlocks',
  getheaders: 'GetHeaders',
  mempool: 'MemPool',
  getaddr: 'GetAddr',
  dsa: 'DSAccept',
  dsi: 'DSVin',
  dss: 'DSSignFinalTx',
  dsf: 'DSFinalTx',
  dsc: 'DSComplete',
  dssu: 'DSStatusUpdate',
  senddsq: 'SendDSQueue',
  dstx: 'DSTx',
  dsq: 'DSQueue',
  ssc: 'SyncStatusCount',
  ix: 'TXLockRequest',
  sendaddrv2: 'SendAddrV2',
  addrv2: 'AddrV2',
  sendheaders: 'SendHeaders',
  feefilter: 'FeeFilter',
  wtxidrelay: 'WTxIdRelay',
  islock: 'ISLock',
  isdlock: 'ISDLock',
  clsig: 'CLSig',
  getcfilters: 'GetCFilters',
  cfilter: 'CFilter',
  getcfheaders: 'GetCFHeaders',
  cfheaders: 'CFHeaders',
  getcfcheckpt: 'GetCFCheckpt',
  cfcheckpt: 'CFCheckpt',
  govsync: 'GovSync',
  govobj: 'GovObj',
  govobjvote: 'GovObjVote',
} as const satisfies Record<keyof typeof COMMAND_MAP, string>;

const INVENTORY_COMMANDS = ['getdata', 'inv', 'notfound'] as const;

type CommandMap = typeof COMMAND_MAP;
export type CommandKey = keyof CommandMap;
type InventoryCommandKey = (typeof INVENTORY_COMMANDS)[number];

type FactoryFor<K extends CommandKey> =
  K extends InventoryCommandKey
    ? InventoryMessageFactory<NonNullable<ConstructorParameters<CommandMap[K]>[0]>, InstanceType<CommandMap[K]>>
    : MessageFactory<NonNullable<ConstructorParameters<CommandMap[K]>[0]>, InstanceType<CommandMap[K]>>;

/** Built-in factories keyed by wire command (`commands.getmnlistd`). */
export type CommandFactories = { [K in CommandKey]: FactoryFor<K> };

/** Built-in factories keyed by name (`messages.GetMnListDiff`). */
export type NamedMessageFactories = { [K in CommandKey as (typeof COMMAND_NAMES)[K]]: FactoryFor<K> };

export function builder(options?: BuilderOptions): Builder {
  const opts: BuilderOptions = options ?? {};

  if (!opts.network) {
    opts.network = Networks.defaultNetwork;
  } else if (typeof opts.network === 'string') {
    opts.network = Networks.get(opts.network) ?? Networks.defaultNetwork;
  }

  opts.protocolVersion = opts.protocolVersion ?? 70238;

  const exported: Builder = {
    defaults: {
      protocolVersion: opts.protocolVersion,
      network: opts.network,
    },
    inventoryCommands: [...INVENTORY_COMMANDS],
    commandsMap: { ...COMMAND_NAMES },
    unsupportedCommands: [
      'qsendrecsigs',
      'sendcmpct',
      'txlvote',
      'spork',
      'getsporks',
      'mnw',
      'mnget',
      'mn scan error',
      'mnvs',
      'mvote',
      'mprop',
      'fbs',
      'fbvote',
      'mn quorum',
      'mnb',
      'mnp',
      'dseg',
      // Masternode/quorum DKG and auth commands — safe to ignore in an SPV
      // client that only cares about txs, blocks, and filter matches.
      'mnauth',
      'qfcommit',
      'qcontrib',
      'qcomplaint',
      'qjustify',
      'qpcommit',
      'qwatch',
      'qsigshare',
      'qsigrec',
      'qsigsinv',
      'qgetsigs',
      'qbsigs',
      'qgetdata',
      'qdata',
    ],
    commands: {} as Builder['commands'],
    add(key: string, Command: new (arg: unknown, options: MessageOptions) => Message) {
      const factory: MessageFactory = function (arg?: unknown) {
        return new Command(arg, opts as MessageOptions);
      };
      factory.fromBytes = function (bytes: Uint8Array) {
        const message = factory();
        message.setPayload(bytes);
        return message;
      };
      exported.commands[key] = factory;
    },
  };

  for (const key of Object.keys(COMMAND_MAP) as CommandKey[]) {
    exported.add(key, COMMAND_MAP[key] as new (arg: unknown, options: MessageOptions) => Message);
  }

  for (const command of INVENTORY_COMMANDS) {
    const cmd = (exported.commands as Record<string, MessageFactory>)[command]!;

    cmd.forTransaction = function forTransaction(hash) {
      return new (COMMAND_MAP[command]!)([Inventory.forTransaction(hash)], opts as MessageOptions);
    };

    cmd.forDSTX = (hash) => new COMMAND_MAP[command]([Inventory.forDSTX(hash)], opts as MessageOptions);

    cmd.forDSQ = (hash) => new COMMAND_MAP[command]([Inventory.forDSQ(hash)], opts as MessageOptions);

    cmd.forBlock = function forBlock(hash) {
      return new (COMMAND_MAP[command]!)([Inventory.forBlock(hash)], opts as MessageOptions);
    };

    cmd.forFilteredBlock = function forFilteredBlock(hash) {
      return new (COMMAND_MAP[command]!)([Inventory.forFilteredBlock(hash)], opts as MessageOptions);
    };
  }

  return exported;
}
