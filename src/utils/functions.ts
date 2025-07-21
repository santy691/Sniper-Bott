import { bot, MIN_LIQUIDITY_IN_SOL } from '../config/config';
import { MyContext, TokenDetails } from '../config/types';
import { user } from '../models/user.model';

export async function sendMessageToAllActiveUsers(tokenInfo: TokenDetails) {
  try {
    if (!user.tgId || !user.botStatus) {
      return;
    }

    await bot.telegram.sendMessage(
      user.tgId,
      `🔔 🆕 (<b>${tokenInfo.name}</b> / <b>${tokenInfo.symbol}</b>) 🔔\n` +
        `💶 CA <code>${tokenInfo.address}</code>\n` +
        `💶 PA <code>${tokenInfo.pool}</code>\n\n` +
        `🌳 Mint Disabled: ${tokenInfo.risk.freezeDisabled ? '🍏' : '🍎'}\n` +
        `❄ Freeze Disabled: ${tokenInfo.risk.mintDisabled ? '🍏' : '🍎'}\n` +
        `💧 Liquidity (>= ${MIN_LIQUIDITY_IN_SOL} SOL): ${tokenInfo.risk.liquidityPassed ? '🍏' : '🍎'} [${roundToSpecificDecimal(tokenInfo.liquidity, 2)} SOL]\n` +
        `⛓ 1 Social Link: ${tokenInfo.risk.socialPassed ? '🍏' : '🍎'}\n` +
        `🫂 Top 10 holders: ${tokenInfo.risk.topTenPassed ? '🍏' : '🍎'} [${roundToSpecificDecimal(tokenInfo.top10Holders, 2)}%]\n\n` +
        `📊 <a href="https://solscan.io/token/${tokenInfo.address}">Contract</a> • ` +
        `<a href="https://birdeye.so/token/${tokenInfo.address}?chain=solana">Birdeye</a> • ` +
        `<a href="https://dexscreener.com/solana/${tokenInfo.address}">Dexscreener</a>`,
      { parse_mode: 'HTML', link_preview_options: { is_disabled: true } }
    );
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message || 'Unexpected error while senting notification.');
  }
}

// Round up the number to specific decimal
export function roundToSpecificDecimal(num: number, decimal = 9) {
  const decimals = 10 ** decimal;
  return Math.floor(num * decimals) / decimals;
}

// Check if the number is valid or not
export function isNumber(str: string) {
  return !isNaN(Number(str)) && str != 'Infinity' && str?.toString()?.trim() !== '';
}

export function addItemToArray(item: string, array: string[]) {
  array.push(item);
  if (array.length > 10) {
    array.splice(0, 1);
  }
}

export async function deleteMessages(ctx: MyContext) {
  try {
    if (!ctx.chat?.id) {
      return;
    }

    while (ctx.session.msgIds.length > 0) {
      const result = await bot.telegram.deleteMessage(ctx.chat?.id, ctx.session.msgIds[0]);
      if (result) {
        ctx.session.msgIds.shift();
      }
    }
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message || 'Unexpected error while deleting messages.');
  }
}

export async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
