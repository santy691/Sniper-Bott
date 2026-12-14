import 'dotenv/config';
import { CronJob } from 'cron';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

import { user } from './models/user.model';
import { cron } from './utils/token.monitor';
import { checkAction } from './utils/middleware';
import { bot, EVERY_10_SECONDS } from './config/config';
import { deleteMessages, isNumber } from './utils/functions';
import { newUserText, settingText } from './models/text.model';
import { buyMarkUp, sellMarkUp, settingMarkUp, walletMarkUp } from './models/markup.model';
import { generateWalletFromKey, getBalanceOfWallet, isValidToken, monitorNewToken } from './utils/web3';
import { walletAction, onOffAction, snipeAmountAction, autoTradeAction, switchAction } from './actions/setting.action';
import { startCommand, helpCommand, setCommands, settingCommand, walletCommand } from './commands/commands';
import { settingAction, closeAction, returnAction, aboutAction, importWalletAction, helpAction, generateWalletAction } from './actions/general.action';
import { buyDefaultAction } from './actions/buy.action';

const requiredEnvironment = [
  ['BOT_TOKEN', process.env.BOT_TOKEN],
  ['HTTP_URL', process.env.HTTP_URL],
  ['WSS_URL', process.env.WSS_URL],
] as const;

const missingEnvironment = requiredEnvironment
  .filter(([, value]) => !value || value.includes('YOUR_API_KEY'))
  .map(([name]) => name);

if (missingEnvironment.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvironment.join(', ')}`);
  console.error('Add the values to .env, then run npm run dev.');
  process.exit(1);
}

//-------------------------------------------------------------------------------------------------------------+
//                                             Set the commands                                                |
//-------------------------------------------------------------------------------------------------------------+

bot.command('start', startCommand);

bot.command('help', helpCommand);

bot.command('setting', settingCommand);

bot.command('wallet', walletCommand);

//-------------------------------------------------------------------------------------------------------------+
//                                   The part to listen the messages from bot                                  |
//-------------------------------------------------------------------------------------------------------------+

bot.on('text', async (ctx) => {
  const botState = ctx.session.state;
  const text = ctx.message.text;
  const tgId = ctx.chat.id;

  ctx.session.msgIds.push(ctx.message.message_id);
  try {
    if (!user || !tgId) {
      throw new Error('User not found');
    }

    if (botState === 'Snipe Amount' || botState === 'Jito Fee' || botState === 'Priority Fee' || botState === 'Slippage Bps') {
      // Check the text is number or not
      if (!isNumber(text)) {
        await ctx.reply(`${botState} must be number.`);
        return;
      }

      // Update the setting of user
      if (botState === 'Snipe Amount') user.snipeAmount = Number(text);
      else if (botState === 'Priority Fee') user.priorityFee = Number(text);
      else if (botState === 'Slippage Bps') user.slippage = Number(text);
      else user.jitoFee = Number(text);

      await deleteMessages(ctx);
      ctx.reply(settingText, await settingMarkUp(user));
      ctx.session.state = '';
    } else if (botState === 'Import Wallet') {
      const wallet = await generateWalletFromKey(text);
      if (wallet.privateKey) {
        user.wallet.publicKey = wallet?.publicKey || '';
        user.wallet.privateKey = wallet?.privateKey || '';
        user.wallet.amount = 0;

        await deleteMessages(ctx);

        ctx.reply(newUserText(user), { parse_mode: 'HTML', reply_markup: walletMarkUp.reply_markup });
      } else {
        console.log('Error', wallet.message);
        const { message_id } = await ctx.reply(wallet.message);
        ctx.session.msgIds.push(message_id);
      }
    } else {
      if (text.startsWith('/')) {
        ctx.reply('⚠️ Unrecognizable commands. Input /help to see the help.');
        return;
      }
      // Check whether it is valid token or not
      const isValid = await isValidToken(text);

      // If it is invalid
      if (!isValid) {
        await ctx.reply('Invalid token address. Confirm again and enter the valid one.');
        return;
      }

      ctx.session.mint = text;

      if (!user.wallet.publicKey || !user.wallet.privateKey) {
        ctx.reply('Please generate or import wallet at first. Enter /wallet or /start command.');
        return;
      }

      const bal = await getBalanceOfWallet(user.wallet.publicKey);
      user.wallet.amount = bal / LAMPORTS_PER_SOL;
      ctx.reply(
        '📈 Buy Token\n' +
          `<code>${text}</code>\n\n` +
          `💳 Wallet - ${user.wallet.amount} SOL\n` +
          `<code>${user.wallet.publicKey}</code>\n\n` +
          `💡 <i><b>Select an action below.</b></i>`,
        buyMarkUp(user)
      );
    }
  } catch (error) {
    console.error('Error while on text:', error);
  }
});

//-------------------------------------------------------------------------------------------------------------+
//                                             Set the actions                                                 |
//-------------------------------------------------------------------------------------------------------------+

//---------------------------------------------------------------------+
//                      Actions on Start page                          |
//---------------------------------------------------------------------+

/**
 * Catch the action when user clicks the 'Close' callback button
 */
bot.action('Close', (ctx, next) => checkAction(ctx, next, 'Close'), closeAction);

/**
 * Catch the action when user clicks the 'Start' callback button
 */
bot.action('About', (ctx, next) => checkAction(ctx, next, 'About'), aboutAction);

bot.action('Help', (ctx, next) => checkAction(ctx, next, 'Help'), helpAction);

/**
 * Catch the action when user clicks the 'Setting' callback button
 */
bot.action('Setting', (ctx, next) => checkAction(ctx, next, 'Setting'), settingAction);

//---------------------------------------------------------------------+
//                       Actions on Setting page                       |
//---------------------------------------------------------------------+

/**
 * Catch the action when user clicks the '💳 Wallet' callback button
 */
bot.action('Wallet', (ctx, next) => checkAction(ctx, next, 'Wallet'), walletAction);

/**
 * Catch the action when user clicks the 'Bot On 🟢 || Bot Off 🔴' callback button
 */
bot.action('On Off', onOffAction);

/**
 * Catch the action when user clicks the '💵 Snipe Amount: * SOL' callback button
 */
bot.action(['Snipe Amount', 'Slippage Bps', 'Priority Fee', 'Jito Fee'], snipeAmountAction);

bot.action(['Switch to Sell', 'Switch to Buy'], switchAction);

bot.action(/Buy ((0\.\d)|\d) SOL/, buyDefaultAction);

/**
 * Catch the action when user clicks the 'Start' callback button
 */
bot.action('Return', (ctx, next) => checkAction(ctx, next, 'Return'), returnAction);

/**
 * Catch the action when user clicks the 'Auto Trade On 🟢 || Auto Trade Off 🔴' callback button
 */
bot.action('Auto Trade', autoTradeAction);

//---------------------------------------------------------------------+
//                        Actions on Wallet page                       |
//---------------------------------------------------------------------+

bot.action('Import Wallet', (ctx, next) => checkAction(ctx, next, 'Import Wallet'), importWalletAction);

bot.action('Generate Wallet', (ctx, next) => checkAction(ctx, next, 'Generate Wallet'), generateWalletAction);

//-------------------------------------------------------------------------------------------------------------+
//                                    Set menu button to see all commands                                      |
//-------------------------------------------------------------------------------------------------------------+

/**
 * Set menu button representing all available commands
 */
setCommands();

/**
 * Launch the bot
 */
bot
  .launch(() => {
    console.log('Bot is running...');
  })
  .catch(console.error);

/**
 * Monitor and buy automatically newly added liquidity token
 */
monitorNewToken().catch(console.error);

/**
 * Monitor the token price which users ever bought
 * Sell automatically if the price is over than 1.3 times or less than 0.99 times of bought price
 */
const cronJob = new CronJob(EVERY_10_SECONDS, cron);
// cronJob.start();

process.on('SIGINT', () => {
  bot.stop();
  cronJob.stop();
  console.log('Bot stopped successfully.');
  process.exit(0);
});

process.on('SIGTERM', () => {
  bot.stop();
  cronJob.stop();
  console.log('Bot stopped successfully.');
  process.exit(0);
});
