import { MyContext } from '../config/types';
import { user } from '../models/user.model';
import { newUserText, settingText, switchText } from '../models/text.model';
import { walletMarkUp, settingMarkUp, buyMarkUp, sellMarkUp } from '../models/markup.model';
import { CallbackQuery } from 'telegraf/typings/core/types/typegram';
import { getBalanceOfWallet } from '../utils/web3';

/**
 * The function to handle 'Wallet' action
 * @param {MyContext} ctx
 */
export const walletAction = async (ctx: MyContext) => {
  try {
    ctx.editMessageText(newUserText(user), { parse_mode: 'HTML', reply_markup: walletMarkUp.reply_markup });
  } catch (error) {
    console.error('Error while walletAction:', error);
  }
};

/**
 * The function to handle 'On Off' action
 * @param {MyContext} ctx
 */
export const onOffAction = async (ctx: MyContext) => {
  try {
    user.botStatus = !user.botStatus;
    ctx.editMessageText(settingText, await settingMarkUp(user));
  } catch (error) {
    console.error('Error while walletAction:', error);
  }
};

/**
 * The function to handle 'Snipe Amount || Jito Fee' action
 * @param {MyContext} ctx
 */
export const snipeAmountAction = async (ctx: MyContext) => {
  try {
    const action = (ctx.callbackQuery as CallbackQuery.DataQuery).data;
    let replyMessage = '';
    if (action === 'Snipe Amount') replyMessage = '✍ Input the *SOL* amount you want to consume for buy';
    else if (action === 'Slippage Bps') replyMessage = '✍ Input the slippage(1 = 0.01%)';
    else if (action === 'Priority Fee') replyMessage = '✍ Input the priority fee to prioritize your transaction in Lamports(Default: 5000, Recommend: 200000).';
    else replyMessage = '✍ Input the Jito fee amount';
    const { message_id } = await ctx.reply(replyMessage, { parse_mode: 'HTML' });
    ctx.session.msgIds.push(message_id);
    ctx.session.state = action;
  } catch (error) {
    console.error('Error while snipeAmountAction:', error);
  }
};

/**
 * The function to handle 'Auto Trade' action
 * Change the status of Auto Trade according to users' action
 * @param {MyContext} ctx
 */
export const autoTradeAction = async (ctx: MyContext) => {
  try {
    if (!user.wallet.privateKey) {
      await ctx.reply('You have no wallet with this bot. Please import the wallet to use this function.');
      return;
    }

    user.autoTrade = !user.autoTrade;
    await ctx.editMessageText(settingText, await settingMarkUp(user));
  } catch (error) {
    console.error('Error while autoTradeAction:', error);
  }
};

export async function switchAction(ctx: MyContext) {
  try {
    const action = (ctx.callbackQuery as CallbackQuery.DataQuery).data;

    if (action === 'Switch to Buy') {
      ctx.editMessageText(switchText(ctx.session.mint || '', user.wallet.amount, action.split(' ')[2]), buyMarkUp(user));
    } else {
      ctx.editMessageText(switchText(ctx.session.mint || '', user.wallet.amount, action.split(' ')[2]), sellMarkUp(user));
    }
  } catch (error) {
    console.error('Error while swtichAction:', error);
  }
}
