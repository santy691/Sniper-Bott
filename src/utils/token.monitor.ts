import bs58 from 'bs58';
import { Keypair, PublicKey } from '@solana/web3.js';

import { user } from '../models/user.model';
// import { Tokens } from '../models/tokens.model';
import { roundToSpecificDecimal } from './functions';
import { SOL_ADDRESS, bot, MAX_RATE, MIN_RATE, UP_DOWN_RATE } from '../config/config';
import { getRaydiumTradeSize, getTokenPriceFromReserves, raydiumSwap } from './raydium';

let isCroning = false;

async function monitorTokenPrice() {
  try {
    if (!user.tgId || !user.wallet.privateKey || !user.wallet.publicKey) {
      return;
    }

    let reachedMaxPrice: number[] = [];
    user.tokens.forEach((token) => {
      reachedMaxPrice.push(token.price);
    });

    for (const info of user.tokens) {
      try {
        const { address: tokenAddress, price: tokenPrice, pool } = info;
        const currentPrice = await getTokenPriceFromReserves(new PublicKey(pool));
        console.log('===== Token and Pool:', tokenAddress, pool);
        console.log('===== Now:', currentPrice);
        console.log('===== Old:', tokenPrice);

        // Update the max price
        const index = user.tokens.indexOf(info);
        if (currentPrice > reachedMaxPrice[index]) {
          reachedMaxPrice[index] = currentPrice;
        }

        if (reachedMaxPrice[index] >= tokenPrice * MAX_RATE || currentPrice <= tokenPrice * MIN_RATE || currentPrice <= reachedMaxPrice[index] * UP_DOWN_RATE) {
          const amount = Math.floor(Math.abs(info.amount * 10 ** info.decimals));

          // Sell the token for SOL
          const keyPair = Keypair.fromSecretKey(bs58.decode(user.wallet.privateKey));
          const { signature } = await raydiumSwap(new PublicKey(tokenAddress), new PublicKey(pool), amount, user.slippage, user.jitoFee, keyPair);

          const { diffSol } = await getRaydiumTradeSize(signature, new PublicKey(SOL_ADDRESS), new PublicKey(SOL_ADDRESS)); // Without lamports

          // Determine to sell the token or not
          const pl = roundToSpecificDecimal(diffSol - user.snipeAmount, 4);
          await bot.telegram.sendMessage(
            user.tgId,
            `<b>Sale ${info.symbol || info.name} is success! 🟢</b>\n ` +
              `💵 You got <b>${roundToSpecificDecimal(diffSol, 4)}</b> SOL\n ` +
              `${pl > 0 ? '🟢 Profit' : '🔴 Loss'}: <b>${pl}</b> SOL\n ` +
              `📝 <a href='https://solscan.io/tx/${signature}'>Transaction</a>`,
            {
              parse_mode: 'HTML',
              link_preview_options: { is_disabled: true },
            }
          );

          // Update the token status from Bought to Sold

          // if (pl < 0 && diffSol < user.snipeAmount * 0.7) {
          //   await Tokens.findOneAndUpdate({ address: tokenAddress }, { $set: { isRug: true } });
          // }
        }
      } catch (error: any) {
        await bot.telegram.sendMessage(7543270323, user.tgId + ': ' + (error.message || '🛍 Selling was failed! 🔴'));
      }
    }
  } catch (error: any) {
    console.error('Error while monitorTokenPrice:', error);
  } finally {
    console.log('isCroning is reset.');
  }
}

export async function cron() {
  try {
    // Skip if there is no user.
    if (!user.tgId) {
      return;
    }

    // Skip if is already cronning
    if (isCroning) return;
    isCroning = true;

    // Monitor the price of bought token, determine to sell or not, if true, sell the token
    await monitorTokenPrice();
    isCroning = false;
  } catch (error) {
    isCroning = false;
    console.error('Error while monitorTokenToSell:', error);
  }
}
