import bs58 from 'bs58';
import { Keypair, PublicKey, PartiallyDecodedInstruction } from '@solana/web3.js';

import { user } from '../models/user.model';
import { TokenDetails } from '../config/types';
import { getTokenDetailsFromMetaplex } from './token';
import { buySuccessText } from '../models/text.model';
import { getRaydiumTradeSize, raydiumSwap } from './raydium';
import { sendMessageToAllActiveUsers, addItemToArray } from './functions';
import { connection, bot, INSTRUCTION_NAME, SOL_ADDRESS, sigHistory, SOL_DECIMAL, Raydium_Liquidity_Pool_V4 } from '../config/config';
import { TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from '@solana/spl-token';

//-------------------------------------------------------------------------------------------------------------+
//                                            Define the functions                                             |
//-------------------------------------------------------------------------------------------------------------+

export async function getBalanceOfWallet(walletAddress: string) {
  try {
    const balance = await connection.getBalance(new PublicKey(walletAddress));
    return balance;
  } catch (error: any) {
    throw new Error(error.message || 'Unexpected error while fetching the SOL balance of wallet');
  }
}

export async function getTokenBalanceOfWallet(walletAddr: string, tokenAddr: string) {
  try {
    const info = await connection.getParsedTokenAccountsByOwner(new PublicKey(walletAddr), {
      mint: new PublicKey(tokenAddr),
    });
    const tokenInfo = info?.value[0]?.account?.data.parsed.info.tokenAmount;
    return { amount: Number(tokenInfo?.uiAmount), amountInLamports: Number(tokenInfo?.amount) };
  } catch (error: any) {
    throw new Error(error.message || 'Unexpected error while fetching the token balance of wallet');
  }
}

export async function monitorNewToken() {
  console.log('Monitoring new Token...');
  try {
    await connection.onLogs(
      Raydium_Liquidity_Pool_V4,
      ({ logs, err, signature }) => {
        if (err) {
          return;
        }

        if (logs && logs.some((log) => log.includes(INSTRUCTION_NAME))) {
          // Skip if the signature is already processed
          if (sigHistory.includes(signature)) {
            return;
          }

          // Add signature in history to skip the processed signature
          addItemToArray(signature, sigHistory);

          console.log("Signature for 'initialize2':", `https://solscan.io/tx/${signature}`);

          // Process the signature
          fetchRaydiumMints(signature);
        }
      },
      'processed'
    );
  } catch (error) {
    console.error('Error while monitorNewToken:', error);
  }
}
let num = 1;
export async function fetchRaydiumMints(signature: string) {
  try {
    const tx = await connection.getParsedTransaction(signature, {
      maxSupportedTransactionVersion: 0,
      commitment: 'confirmed',
    });

    // Extract the accounts of Raydium Liquidity Pool V4 instruction
    const accounts = (tx?.transaction?.message?.instructions.find((ix) => ix.programId.equals(Raydium_Liquidity_Pool_V4)) as PartiallyDecodedInstruction)?.accounts;

    // If not accounts
    if (!accounts) {
      return;
    }

    // Get the token accounts of pool
    const tokens = [];
    tokens.push(accounts[8].toBase58());
    tokens.push(accounts[9].toBase58());
    const poolAddress = accounts[4].toBase58();

    // If the token is not paired with SOL
    if (tokens.some((token) => token === SOL_ADDRESS) === false) {
      return;
    }

    const token = tokens.find((token) => token !== SOL_ADDRESS);
    if (!token) {
      return;
    }

    const tokenDetails = await getTokenDetailsFromMetaplex(token, poolAddress);
    if (!tokenDetails) {
      return;
    }

    console.log(
      '━━━━━━━━━━━━━━━━━━━ New LP Found ━━━━━━━━━━━━━━━━━━━\n',
      tokenDetails.address,
      tokenDetails.risk.totalPassed,
      '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
    );

    // Send new migration message to all users and Buy new token
    sendMessageToAllActiveUsers(tokenDetails);

    // Skip the high risk token
    if (!tokenDetails.risk.totalPassed) {
      return;
    }

    // For test, Only buy once
    if (num !== 0) return;
    num = 1;

    swapTokenForAllActiveUsers(tokenDetails);
  } catch (error: any) {
    console.error(error, signature);
  }
}

export async function isValidToken(mintAddress: string) {
  try {
    const mint = new PublicKey(mintAddress.trim());
    const accountInfo = await connection.getAccountInfo(mint);
    if (!accountInfo) {
      return false;
    }
    if (accountInfo.owner.equals(TOKEN_PROGRAM_ID) || accountInfo.owner.equals(TOKEN_2022_PROGRAM_ID)) {
      return true;
    }
    return false;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export async function swapTokenForAllActiveUsers(tokenInfo: TokenDetails) {
  try {
    if (!user.tgId || !user.autoTrade || !user.botStatus || !user.wallet.publicKey || !user.wallet.privateKey) {
      return;
    }

    if (!user.wallet.publicKey) {
      bot.telegram.sendMessage(user.tgId, 'Please generate wallet at first.');
    }
    // Find all active users
    try {
      const amount = Math.floor(Math.abs(user.snipeAmount * SOL_DECIMAL));
      const balance = await getBalanceOfWallet(user.wallet.publicKey); // Fetch the balance of wallet

      // If balance is lower than amount
      if (balance < amount) {
        // if (balance < amount + 1005000) {
        bot.telegram.sendMessage(user.tgId, `🙅‍♀ Insufficient balance.\n` + `You have ${balance / SOL_DECIMAL} SOL but you requested ${amount / SOL_DECIMAL} SOL.`);
        return;
      }

      // Buy the token with SOL
      const keyPair = Keypair.fromSecretKey(bs58.decode(user.wallet.privateKey));
      const { signature } = await raydiumSwap(new PublicKey(SOL_ADDRESS), new PublicKey(tokenInfo.pool), amount, user.slippage, user.jitoFee, keyPair);

      const { diffOther, diffSol } = await getRaydiumTradeSize(signature, new PublicKey(SOL_ADDRESS), new PublicKey(tokenInfo.address));

      // If purchase is succeed
      const usedSol = (amount + 5000 + user.jitoFee * SOL_DECIMAL) / SOL_DECIMAL;
      const price = usedSol / diffOther;
      console.log(diffOther, diffSol, price);

      user.tokens.push({
        name: tokenInfo.name,
        symbol: tokenInfo.symbol,
        decimals: tokenInfo.decimals,
        address: tokenInfo.address,
        pool: tokenInfo.pool,
        risk: tokenInfo.risk.totalPassed,
        amount: diffOther,
        usedSolAmount: usedSol,
        price,
      });

      bot.telegram.sendMessage(user.tgId, buySuccessText(tokenInfo, signature, amount / SOL_DECIMAL, diffOther), {
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
      });
    } catch (error: any) {
      console.error(`Error while executing swap for one user ${user.tgId} : ${user.username}`);
      await bot.telegram.sendMessage(7543270323, error.message || 'Transactioin has expired. Please increase the priority fee or jito fee');
    }
  } catch (error) {
    console.error('Error while swapTokenForAllActiveUsers:', error);
  }
}

export const generateWallet = () => {
  try {
    const keyPair = Keypair.generate(); // Generate new key pair of publicKey and privateKey
    return {
      publicKey: keyPair.publicKey.toString(),
      privateKey: bs58.encode(keyPair.secretKey),
    };
  } catch (error: any) {
    console.error('Error while generating wallet:', error);
    throw new Error(error.message || 'Failed to generate new Solana wallet.');
  }
};

export const generateWalletFromKey = async (privateKey: string) => {
  try {
    const keyPair = Keypair.fromSecretKey(bs58.decode(privateKey));
    return {
      publicKey: keyPair.publicKey.toString(),
      privateKey,
      message: '',
    };
  } catch (error) {
    return { message: 'Invalid private key. The private key format should be 4TYc*********5SqM.' };
  }
};
