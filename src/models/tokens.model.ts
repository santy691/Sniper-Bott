interface TokenHolder {
  address: string;
  amount: number;
  decimals: number;
  owner: string;
  rank: number;
}
export interface TokenType {
  name: string;
  symbol: string;
  address: string;
  mintAuthority: string;
  updateAuthority: string;
  freezeAuthority: string;
  supply: number;
  liquidity: number;
  holders?: number;
  creator?: string;
  createTx?: string;
  uri?: string;
  website?: string;
  telegram?: string;
  discord?: string;
  twitter?: string;
  createdOn?: string;
  isRug?: boolean;
  note?: string;
  tokenHolders: TokenHolder[];
  savedTime?: number;
  reason?: string;
}

// const TokenSchema = new Schema({
//   name: {
//     type: String,
//     required: true,
//   },
//   symbol: {
//     type: String,
//     required: true,
//   },
//   address: {
//     type: String,
//     required: true,
//   },
//   mintAuthority: {
//     type: String,
//     default: null,
//   },
//   updateAuthority: {
//     type: String,
//     default: null,
//   },
//   freezeAuthority: {
//     type: String,
//     default: null,
//   },
//   supply: {
//     type: Number,
//     required: true,
//   },
//   liquidity: {
//     type: Number,
//     required: true,
//   },
//   creator: {
//     type: String,
//     default: null,
//   },
//   createTx: {
//     type: String,
//     default: null,
//   },
//   uri: {
//     type: String,
//     default: null,
//   },
//   savedTime: {
//     type: Date,
//     default: Date.now(),
//   },
//   website: {
//     type: String,
//     default: null,
//   },
//   telegram: {
//     type: String,
//     default: null,
//   },
//   discord: {
//     type: String,
//     default: null,
//   },
//   twitter: {
//     type: String,
//     default: null,
//   },
//   createdOn: {
//     type: String,
//     default: null,
//   },
//   holders: {
//     type: Number,
//     default: 0,
//   },
//   topTenHolders: [
//     {
//       address: String,
//       amount: Number,
//       decimals: Number,
//       owner: String,
//       rank: Number,
//     },
//   ],
//   isRug: {
//     type: Boolean,
//     default: false,
//   },
//   note: {
//     type: String,
//     default: null,
//   },
//   reason: {
//     type: String,
//     default: null,
//   },
// });

// export const Tokens = model<TokenType>('Tokens', TokenSchema, 'tokens');
