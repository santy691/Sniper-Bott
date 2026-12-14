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
  tgId: undefined,
  username: '',
  wallet: {
    publicKey: null,
    privateKey: null,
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
