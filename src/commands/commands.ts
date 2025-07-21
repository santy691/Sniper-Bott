import { MyContext } from '../config/types';
import { user } from '../models/user.model';
import { bot } from '../config/config';
import { startMarkUp, settingMarkUp, walletMarkUp } from '../models/markup.model';
import { helpText, newUserText, settingText, startText } from '../models/text.model';
import { Chat } from 'telegraf/typings/core/types/typegram';

/**
 * The function to handle 'start' command
 * @param {MyContext} ctx
 */
export const startCommand = async (ctx: MyContext) => {
  ctx.session.state = '';
  try {
    const tgId = ctx.chat?.id;
    const username = (ctx?.chat as Chat.PrivateChat).username || '';

    if (user.tgId !== tgId) {
      user.tgId = tgId;
      user.username = username;
      user.wallet = {
        privateKey: null,
        publicKey: null,
        amount: 0,
      };
    }

    await ctx.reply(startText(user), startMarkUp(user));
  } catch (error) {
    console.error('Error while starting the bot:', error);
    await ctx.reply('An error occured while starting. Please try again later.');
  }
};

/**
 * The function to handle 'help' command
 * @param {MyContext} ctx
 */
export const helpCommand = async (ctx: MyContext) => {
  try {
    ctx.reply(helpText, { parse_mode: 'HTML' });
  } catch (error) {
    console.error('Error while helpCommand:', error);
  }
};

/**
 * The function to handle 'setting' command
 * @param {MyContext} ctx
 */
export const settingCommand = async (ctx: MyContext) => {
  try {
    await ctx.reply(settingText, await settingMarkUp(user));
  } catch (error) {
    console.error('Error while settingCommand:', error);
    await ctx.reply('An error occurred while fetching your settings. Please try again later.');
  }
};

/**
 * The function to handle 'setting' command
 * @param {MyContext} ctx
 */
export const walletCommand = async (ctx: MyContext) => {
  try {
    ctx.reply(newUserText(user), { parse_mode: 'HTML', reply_markup: walletMarkUp.reply_markup });
  } catch (error) {
    console.error('Error while settingCommand:', error);
    await ctx.reply('An error occurred while fetching your settings. Please try again later.');
  }
};

/**
 * The function to set the menu button shows all commands
 */
export const setCommands = async () => {
  try {
    const commands = [
      { command: '/start', description: 'Open welcome screen. Register you into bot' },
      { command: '/help', description: 'Guides and all available commands' },
      { command: '/wallet', description: 'Open wallet screen' },
      { command: '/setting', description: 'Customize bot settings' },
    ];
    const result = await bot.telegram.setMyCommands(commands);
    if (!result) {
      throw new Error('Something went wrong while setting comands.');
    }
  } catch (error) {
    console.error('Error while setCommands:', error);
  }
};
