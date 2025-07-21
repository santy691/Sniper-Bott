import { SOL_DECIMAL } from '../config/config';
import { Markup } from 'telegraf';
import { UserType } from './user.model';
import { getBalanceOfWallet } from '../utils/web3';
import { ParseMode } from 'telegraf/typings/core/types/typegram';

export const startMarkUp = (user: UserType) => {
  try {
    if (user.wallet.privateKey && user.wallet.publicKey) {
      return {
        reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback('🛠 Setting', 'Setting'), Markup.button.callback('📜 Help', 'Help')],
          [Markup.button.callback('🤖 About', 'About'), Markup.button.callback('✖ Close', 'Close')],
        ]).reply_markup,
        parse_mode: 'HTML' as ParseMode,
      };
    } else {
      return {
        reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback('📥 Import Wallet', 'Import Wallet'), Markup.button.callback('🆕 Generate Wallet', 'Generate Wallet')],
          [Markup.button.callback('🛠 Setting', 'Setting'), Markup.button.callback('📜 Help', 'Help')],
          [Markup.button.callback('🤖 About', 'About'), Markup.button.callback('✖ Close', 'Close')],
        ]).reply_markup,
        parse_mode: 'HTML' as ParseMode,
      };
    }
  } catch (error) {
    console.error('Error while startMarkUp:', error);
    throw new Error('Failed to create markup for start command');
  }
};

export const settingMarkUp = async (user: UserType) => {
  const balance = user.wallet.publicKey ? await getBalanceOfWallet(user.wallet.publicKey) : 0;
  try {
    return {
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback(`💳 Wallet (${balance / SOL_DECIMAL})`, 'Wallet')],
        [
          Markup.button.callback(`${user.botStatus ? '🟢 Notification' : '🔴 Notification'}`, 'On Off'),
          Markup.button.callback(`${user.autoTrade ? '🟢 Auto Trade On' : '🔴 Auto Trade Off'}`, 'Auto Trade'),
        ],
        [Markup.button.callback(`💵 Amount: ${user.snipeAmount} SOL`, 'Snipe Amount'), Markup.button.callback(`💦 Slippage: ${user.slippage} %`, 'Slippage Bps')],
        [Markup.button.callback(`${user.mevProtect ? '🟢 MEV Protect' : '🔴 MEV Protect'}`, 'MEV Protect')],
        [Markup.button.callback(`⛽ Tx Fee: ${user.priorityFee} SOL`, 'Priority Fee'), Markup.button.callback(`⛽ Jito Fee: ${user.jitoFee} SOL`, 'Jito Fee')],
        [Markup.button.callback('🔙 Back', 'Return'), Markup.button.callback('✖ Close', 'Close')],
      ]).reply_markup,
      parse_mode: 'HTML' as ParseMode,
    };
  } catch (error) {
    console.error('Error while settingMarkUp:', error);
    throw new Error('Failed to create markup for user settings.');
  }
};

export const notificationSettingMarkup = (user: UserType) => {
  try {
    return {
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback(`${user.botStatus ? 'All Tokens 🟢' : 'All Tokens 🔴'}`, 'All Tokens'),
          Markup.button.callback(`${user.autoTrade ? 'Only Verified Token 🟢' : 'Only Verified Token 🔴'}`, 'Only Verified Token'),
        ],
        [Markup.button.callback('🔙 Back', 'Return'), Markup.button.callback('✖ Close', 'Close')],
      ]).reply_markup,
      parse_mode: 'HTML' as ParseMode,
    };
  } catch (error) {
    console.error('Error while settingMarkUp:', error);
    throw new Error('Failed to create markup for user settings.');
  }
};

export const closeMarkUp = Markup.inlineKeyboard([[Markup.button.callback('✖ Close', 'Close')]]);

export const walletMarkUp = {
  reply_markup: Markup.inlineKeyboard([
    [Markup.button.callback('📥 Import Wallet', 'Import Wallet'), Markup.button.callback('🆕 Generate Wallet', 'Generate Wallet')],
    [Markup.button.callback('🔙 Back', 'Setting'), Markup.button.callback('✖ Close', 'Close')],
  ]).reply_markup,
  parse_mode: 'HTML' as ParseMode,
};

export function buyMarkUp(user: UserType) {
  return {
    reply_markup: Markup.inlineKeyboard([
      [Markup.button.callback('🔖 Limit Order', 'Limit Order'), Markup.button.callback('🎯 Sniper', 'Sniper')],
      [Markup.button.callback('💰 0.1 SOL', 'Buy 0.1 SOL'), Markup.button.callback('💰 0.5 SOL', 'Buy 0.5 SOL'), Markup.button.callback('💰 1 SOL', 'Buy 1 SOL')],
      [Markup.button.callback('💰 2 SOL', 'Buy 2 SOL'), Markup.button.callback('💰 5 SOL', 'Buy 5 SOL'), Markup.button.callback('💰 X SOL', 'Buy X SOL')],
      [Markup.button.callback(`${user.mevProtect ? '🟢 MEV Protect' : '🔴 MEV Protect'}`, 'MEV Protect'), Markup.button.callback(`⛽ Jito Fee ${user.jitoFee} SOL`, 'Jito Fee')],
      [Markup.button.callback('💦 Slippage', 'Slippage'), Markup.button.callback('🔄 Switch to Sell', 'Switch to Sell')],
      [Markup.button.callback('🔙 Back', 'Setting'), Markup.button.callback('✖ Close', 'Close')],
    ]).reply_markup,
    parse_mode: 'HTML' as ParseMode,
  };
}

export function sellMarkUp(user: UserType) {
  return {
    reply_markup: Markup.inlineKeyboard([
      // [Markup.button.callback('🔖 Limit Order', 'Limit Order'), Markup.button.callback('🎯 Sniper', 'Sniper')],
      [Markup.button.callback('💰 Sell 10 %', '10 %'), Markup.button.callback('💰 Sell 20 %', '20 %'), Markup.button.callback('💰 Sell 50 %', '50 %')],
      [Markup.button.callback('💰 Sell 75 %', '75 %'), Markup.button.callback('💰 Sell 100 %', '100 %'), Markup.button.callback('💰 Sell X %', 'X %')],
      [Markup.button.callback(`${user.mevProtect ? '🟢 MEV Protect' : '🔴 MEV Protect'}`, 'MEV Protect'), Markup.button.callback(`⛽ Jito Fee ${user.jitoFee} SOL`, 'Jito Fee')],
      [Markup.button.callback('💦 Slippage', 'Slippage'), Markup.button.callback('🔄 Switch to Buy', 'Switch to Buy')],
      [Markup.button.callback('🔙 Back', 'Setting'), Markup.button.callback('✖ Close', 'Close')],
    ]).reply_markup,
    parse_mode: 'HTML' as ParseMode,
  };
}

export const returnMarkUp = {
  reply_markup: Markup.inlineKeyboard([[Markup.button.callback('🔙 Back', 'Return'), Markup.button.callback('✖ Close', 'Close')]]).reply_markup,
  parse_mode: 'HTML' as ParseMode,
};

export function viewTransactionMarkUp(signature: string) {
  return {
    reply_markup: Markup.inlineKeyboard([[Markup.button.url('View Transaction', `https://solscan.io/tx/${signature}`)]]).reply_markup,
    parse_mode: 'HTML' as ParseMode,
  };
}
