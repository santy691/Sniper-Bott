import { Telegraf, session } from 'telegraf';
import { Connection, PublicKey } from '@solana/web3.js';
import { MyContext } from './types';

//-------------------------------------------------------------------------------------------------------------+
//                                                Constants                                                    |
//-------------------------------------------------------------------------------------------------------------+

const BOT_TOKEN = process.env.BOT_TOKEN || '';

const HTTP_URL = process.env.HTTP_URL || '';
const WSS_URL = process.env.WSS_URL || '';
export const SOL_SCAN_URL = process.env.SOL_SCAN_URL || '';

export const SOL_SCAN_API_KEY = process.env.SOL_SCAN_API_KEY || '';

/** For monitoring newly added liquidity token */
export const INSTRUCTION_NAME = 'initialize2';
export const Raydium_Liquidity_Pool_V4 = new PublicKey('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8');
export const RAYDIUM_AUTHORITY_V4 = new PublicKey('5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1');
export const JUPITER_FEE_ACCOUNT = new PublicKey('45ruCyfdRkWpRNGEqWzjCiXRHkZs8WXCLQ67Pnpye7Hp');

/** Token address */
export const SOL_ADDRESS = 'So11111111111111111111111111111111111111112';
export const SOL_DECIMAL = 1e9;
export const TEST_TOKEN = '22azJpgE17xso1Y22HEeEykzK6rWQ3QmFZPsmogbidpu';
export const sigHistory: string[] = [];

/** The rate to sell bought tokens */
export const MAX_RATE = 1.1;
export const MIN_RATE = 0.99;
export const UP_DOWN_RATE = 0.99;
export const MIN_LIQUIDITY_IN_SOL = 250;
export const CENTRALIZED_RATE = 15;
export const MAX_CHECK_JITO = 10;
export const EVERY_10_SECONDS = '*/10 * * * * *';

/** web3 RPC connection */
export const connection = new Connection(HTTP_URL, {
  wsEndpoint: WSS_URL,
});

export const TEMP_HISTORY: { tgId: number; messageId: number }[] = [];

export const BITQUERY_APIKEY = process.env.BITQUERY_APIKEY || '';
export const BITQUERY_TOKEN = process.env.BITQUERY_TOKEN || '';

//-------------------------------------------------------------------------------------------------------------+
//                                             Configure Bot                                                   |
//-------------------------------------------------------------------------------------------------------------+

export const bot = new Telegraf<MyContext>(BOT_TOKEN);

/**
 * Set the session to use
 */
bot.use(session());
bot.use((ctx, next) => {
  try {
    if (!ctx.session) {
      ctx.session = {
        state: '',
        msgIds: [],
        mint: null,
      };
    }
    return next();
  } catch (error) {
    console.error('Error while setting the session:', error);
  }
});
