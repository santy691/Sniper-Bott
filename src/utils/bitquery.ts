import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { Connection, PublicKey } from '@solana/web3.js';
import { splAccountLayout } from '@raydium-io/raydium-sdk-v2';
import { BITQUERY_APIKEY, BITQUERY_TOKEN } from '../config/config';

export const sleepTime = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getWalletTokenAccount(connection: Connection, wallet: PublicKey) {
  const walletTokenAccount = await connection.getTokenAccountsByOwner(wallet, {
    programId: TOKEN_PROGRAM_ID,
  });

  return walletTokenAccount.value.map((i) => ({
    pubkey: i.pubkey,
    programId: i.account.owner,
    accountInfo: splAccountLayout.decode(i.account.data),
  }));
}

export const fetchTokenPrice = async (mint: string) => {
  const query = `{
    Solana {
      DEXTradeByTokens(
        limit: {count: 1}
        orderBy: {descending: Block_Time}
        where: {Trade: {Dex: {ProgramAddress: {is: "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8"}}, Currency: {MintAddress: {is: "${mint}"}}, Side: {Currency: {MintAddress: {is: "So11111111111111111111111111111111111111112"}}}}}
      ) {
        Block {
          Time
        }
        Trade {
          Price
          PriceInUSD
          Currency {
            Name
            MintAddress
          }
        }
      }
    }
  }`;

  
  const data = JSON.stringify({
    query: query,
    variables: {},
  });

  const url = 'https://streaming.bitquery.io/eap';
  const headers = {
    'Content-Type': 'application/json',
    'X-API-KEY': `${BITQUERY_APIKEY}`,
    Authorization: `Bearer ${BITQUERY_TOKEN}`,
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: headers,
    body: data,
  });
  const jsonData = await res.json();
  return jsonData.data.Solana.DEXTradeByTokens[0].Trade.PriceInUSD;
};
