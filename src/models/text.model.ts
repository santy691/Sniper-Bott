import { SOL_DECIMAL } from '../config/config';
import { user, UserType } from './user.model';
import { roundToSpecificDecimal } from '../utils/functions';
import { MyContext, TokenDetails } from '../config/types';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { getBalanceOfWallet } from '../utils/web3';
import { viewTransactionMarkUp } from './markup.model';

/**
 * The text when start command is inputed
 */
export const startText = (user: UserType) => {
  return (
    `<b>🌠 Welcome to 🦊 Fox Bot!</b>\n\n` +
    `🚀 <i>The Fastest All-In-One Trading Bot.</i>\n\n` +
    `💳 <b>Your Wallet:</b>\n` +
    `${user.wallet.publicKey ? `<code>${user.wallet.publicKey}</code>` : '<i>You have no wallet</i>'}\n\n` +
    `💨 Snipe asap, 💨 Trade as reasonable as possible\n\n` +
    `💡 <i><b>Ready to start trading? Send a token address to get started.</b></i>`
  );
};

/**
 * The text to be sent when new user login
 * @param {} user
 */
export const newUserText = (user: UserType) => {
  try {
    return (
      `👋 Hello, <b>@${user?.username}</b>\n\n` +
      `⚠ Keep your <i>private keys</i> <b>safe</b>\n` +
      `💳 Public Key: <code>${user.wallet.publicKey}</code>\n` +
      `🔑 Private Key: <code>${user.wallet.privateKey}</code>\n`
    );
  } catch (error) {
    console.error('Error while getting newUserText:', error);
    throw new Error('Failed to create newUser text.');
  }
};

/**
 * The text when help command is inputed
 */
export const aboutText =
  `🚀 <b>🦊 Fox Bot</b> 🚀 \n\n` +
  `Supercharge your trading with our cutting-edge bot that tracks and capitalizes on Raydium migrations from Pump.fun! 💎\n\n` +
  `Key Features:\n` +
  `✅ Lightning-fast transaction tracking\n` +
  `✅ Instant buy execution\n` +
  `✅ Smart auto-buy/sell based on MC\n` +
  `✅ Real-time Telegram alerts\n\n` +
  `How it works:\n\n` +
  `🔍 Monitors Pump.fun migrations to Serum\n` +
  `💨 Executes rapid buy orders upon detection\n` +
  `📊 Tracks market cap in real-time\n` +
  `💰 Triggers auto-sell when your conditions are met\n\n` +
  `<i><b>Join the trading revolution today!</b></i> 🌟`;

export const swapSuccessText = (tokenInfo: any, signature: string, solAmount: number, tokenAmount: number) => {
  return (
    `🟢 <b>Buying <b>${tokenInfo.symbol || tokenInfo.name}</b> is success</b>.\n` +
    `You bought <b>${roundToSpecificDecimal(tokenAmount / 10 ** tokenInfo.decimals, 4)}</b> ` +
    `${tokenInfo.symbol || tokenInfo.name} using <b>${solAmount / SOL_DECIMAL}</b> SOL.\n` +
    `📝<a href='https://solscan.io/tx/${signature}'>Transaction</a>`
  );
};

export const settingText =
  `🛠️ <b>🦊 Fox Bot Settings</b>\n\n` +
  `⭐️ <b>Notification</b>: \n` +
  `Set the Notification on or off to receive alarm of migration of new token.\n\n` +
  `⭐️ <b>Auto Trade</b>: \n` +
  `Set the Auto Trade on or off to execute trade automatically for the amount you set.\n\n` +
  `⭐️ <b>Amount</b>: \n` +
  `Set the amount of SOL you wish to trade.\n\n` +
  `⭐️ <b>Jito Fee</b>: \n` +
  `Set the Jito Fee from 0.005 - 0.02 SOL to ensure your transactions are processed quickly.\n\n` +
  `⭐️ <b>Tx Fee</b>: \n` +
  `Set the Tx Fee from 0.001 - 0.01 SOL to ensure your transactions are processed quickly.\n\n` +
  `⭐️ <b>Slippage</b>: \n` +
  `Set slippage from 1 - 100% (recommended: 50) to define the acceptable price movement for your trade\n\n` +
  `🔧 <b>Please adjust these settings according to your sniper strategy and preferences.</b>`;

export const buySuccessText = (tokenInfo: TokenDetails, signature: string, solAmount: number, tokenAmount: number) => {
  return (
    `🟢 <b>Buying <b>${tokenInfo.symbol || tokenInfo.name}</b> is success</b>.\n\n` +
    `You bought <b>${roundToSpecificDecimal(tokenAmount, 4)}</b>` +
    ` ${tokenInfo.symbol || tokenInfo.name} using <b>${solAmount}</b> SOL.\n` +
    `📝<a href='https://solscan.io/tx/${signature}'>Transaction</a>`
  );
};

export const sellSuccessText = (token: any, earn: number, pl: number, signature: string) => {
  return (
    `🔴 <b>Selling ${token.symbol || token.name} was success! 🟢</b>\n\n` +
    `💵 You got <b>${roundToSpecificDecimal(earn, 4)}</b> SOL\n` +
    `${pl > 0 ? '🟢 Profit' : '🔴 Loss'}: <b>${pl}</b> SOL\n` +
    `📝 <a href='https://solscan.io/tx/${signature}'>Transaction</a>`
  );
};

export const helpText =
  `📖 <b>Help</b>\n\n` +
  `To get notification of the creation of a new token you have turn on new migration alarm option.\n` +
  `To auto buy and sell of token you have to turn on auto trade option.\n` +
  `Before trading you should import or create wallet.\n\n` +
  `All available commands:\n` +
  `/start: Opens the welcome screen, register to bot\n` +
  `/wallet: Opens wallet management screen\n` +
  `/setting: Customize your settings`;

export function switchText(mint: string, bal: number, action: string) {
  return (
    `📈 ${action} Token\n` + `<code>${mint}</code>\n\n` + `💳 Wallet - ${bal} SOL\n` + `<code>${user.wallet.publicKey}</code>\n\n` + `💡 <i><b>Select an action below.</b></i>`
  );
}

export function sendTxMsg(ctx: MyContext, status: string, signature: string) {
  if (status === 'Pending') {
    ctx.reply(`<b>Buy Token</b>\n` + `<code>${ctx.session.mint}</code>\n\n` + `🟡 <i>Transaction is pending...</i>`, { parse_mode: 'HTML' });
    return;
  }
  if (status === 'Failed') {
    ctx.reply(`<b>Buy Token</b>\n` + `<code>${ctx.session.mint}</code>\n\n` + `🔴 <i>Transaction failed</i>`, { parse_mode: 'HTML' });
    return;
  }
  ctx.reply(`<b>Buy Token</b>\n` + `<code>${ctx.session.mint}</code>\n\n` + `🟢 <i>Transaction succeed</i>`, viewTransactionMarkUp(signature));
}

export function sendFailedTxMsg(ctx: MyContext) {}
