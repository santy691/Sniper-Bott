import { BigNumber } from '@metaplex-foundation/js';
import { Context } from 'telegraf';

export interface SessionData {
  state: string;
  msgId?: number | undefined;
  msgIds: number[];
  mint: string | null;
}

export interface MyContext extends Context {
  ctx: {};
  session: SessionData;
}

export interface TokenInfoType {
  name: string;
  symbol: string;
  address: string;
  decimals: number;
  risk: boolean;
  price: any;
  poolAddress: string;
  reason?: string;
}

export interface RiskType {
  mintDisabled: boolean;
  freezeDisabled: boolean;
  topTenPassed: boolean;
  socialPassed: boolean;
  liquidityPassed: boolean;
  totalPassed: boolean;
}

export interface TokenDetails {
  address: string;
  name: string;
  symbol: string;
  pool: string;
  decimals: number;
  holder: number;
  creators: any[];
  create_tx: string;
  created_time: number;
  mint_authority: string;
  freeze_authority: string;
  supply: number;
  price: number;
  market_cap: number;
  price_change_24h: number;
  volume_24h: number;
  metadata: any;
  liquidity: number;
  top10Holders: number;
  risk: RiskType;
  reason: string;
}
