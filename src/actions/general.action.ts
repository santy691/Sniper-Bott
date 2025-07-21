import { user } from '../models/user.model';
import { startText, settingText, aboutText, helpText, newUserText } from '../models/text.model';
import { settingMarkUp, startMarkUp, returnMarkUp, walletMarkUp } from '../models/markup.model';
import { MyContext } from '../config/types';
import { generateWallet } from '../utils/web3';

/**
 * The function to handle 'Setting' action
 * @param {MyContext} ctx
 */
export const settingAction = async (ctx: MyContext) => {
  try {
    const tgId = ctx.chat?.id;
    if (user.tgId === undefined || user.tgId !== tgId) {
      throw new Error('User not found!');
    }
    await ctx.editMessageText(settingText, await settingMarkUp(user));
  } catch (error) {
    // ctx.session.state = '';
    console.error('Error while settingActioin:', error);
  }
};

/**
 * The function to handle 'Close' action
 * @param {MyContext} ctx
 */
export const closeAction = (ctx: MyContext) => {
  try {
    ctx.deleteMessage();
  } catch (error) {
    console.error('Error while closeAction:', error);
  }
};

/**
 * The function to handle 'Return' action
 * @param {MyContext} ctx
 */
export const returnAction = async (ctx: MyContext) => {
  try {
    const tgId = ctx.chat?.id;
    if (user.tgId === undefined || user.tgId !== tgId) {
      await ctx.reply("I can't find you. Please enter /start command and then try again.");
      return;
    }

    await ctx.editMessageText(startText(user), startMarkUp(user));
  } catch (error) {
    console.error('Error while returnAction:', error);
  }
};

/**
 * The function to handle 'Help' action
 * @param {MyContext} ctx
 */
export const aboutAction = async (ctx: MyContext) => {
  try {
    await ctx.editMessageText(aboutText, returnMarkUp);
  } catch (error) {
    console.error('Error while helpAction:', error);
  }
};

/**
 * The function to handle 'Help' action
 * @param {MyContext} ctx
 */
export const helpAction = async (ctx: MyContext) => {
  try {
    await ctx.editMessageText(helpText, returnMarkUp);
  } catch (error) {
    console.error('Error while helpAction:', error);
  }
};

/**
 * The function to handle 'Help' action
 * @param {MyContext} ctx
 */
export const importWalletAction = async (ctx: MyContext) => {
  const tgId = ctx.chat?.id;
  try {
    if (user.tgId === undefined || user.tgId !== tgId) {
      await ctx.reply("I can't find you. Please enter /start command and then try again.");
      return;
    }

    if (user?.wallet.privateKey) {
      await ctx.reply('One wallet already exists. If you import new wallet, you may lose the old wallet. Please keep the wallet safe.');
      return;
    }
    const messageId = await ctx.reply('✍ Please enter the private key of new wallet.');

    ctx.session.msgIds.push(messageId.message_id);
  } catch (error) {
    console.error('Error while helpAction:', error);
  }
};

export const generateWalletAction = async (ctx: MyContext) => {
  const tgId = ctx.chat?.id;
  try {
    if (user.tgId === undefined || user.tgId !== tgId) {
      await ctx.reply("I can't find you. Please enter /start command and then try again.");
      return;
    }
    if (user?.wallet.privateKey) {
      await ctx.reply(
        'One wallet already exists. If you generate new wallet, you will lose the old wallet. Please keep the wallet safe.' + `Private key: <code>${user.wallet.privateKey}</code>`,
        { parse_mode: 'HTML' }
      );
    }

    const wallet = generateWallet();

    user.wallet.publicKey = wallet.publicKey;
    user.wallet.privateKey = wallet.privateKey;

    ctx.reply(newUserText(user), { parse_mode: 'HTML', reply_markup: walletMarkUp.reply_markup });
  } catch (error) {
    console.error('Error while helpAction:', error);
  }
};
