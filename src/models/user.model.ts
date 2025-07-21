interface Token {
  name: string;
  symbol: string;
  address: string;
  usedSolAmount: number;
  decimals: number;
  amount: number;
  price: number;
  status?: string;
  risk: boolean;
  pool: string;
}

// Define the Wallet interface
interface Wallet {
  publicKey: string | null;
  privateKey: string | null | undefined;
  amount: number;
}

// Define the User interface
export interface UserType {
  tgId: number | undefined;
  username: string;
  wallet: Wallet;
  snipeAmount: number;
  jitoFee: number;
  priorityFee: number;
  slippage: number;
  botStatus: boolean;
  autoTrade: boolean;
  tokens: Token[];
  mevProtect: boolean;
}

export const user: UserType = {
  tgId: 7543270323,
  username: 'Smart_Sol_Guru',
  wallet: {
    publicKey: '5q1aRrMK71RmmFPPMwVaiwELnsfpM1Zf8utHZxgnpy93',
    privateKey: process.env.PRIVATE_KEY,
    amount: 0,
  },
  snipeAmount: 1,
  jitoFee: 0.005,
  priorityFee: 0.001,
  slippage: 5,
  botStatus: true,
  autoTrade: false,
  tokens: [],
  mevProtect: false,
};
