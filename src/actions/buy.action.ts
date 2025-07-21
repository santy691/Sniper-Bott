import { CallbackQuery } from 'telegraf/typings/core/types/typegram';
import { MyContext } from '../config/types';
import { getRaydiumTradeSize, raydiumSwap } from '../utils/raydium';
import { Keypair, PublicKey } from '@solana/web3.js';
import { SOL_ADDRESS } from '../config/config';
import { user } from '../models/user.model';
import bs58 from 'bs58';
import { viewTransactionMarkUp } from '../models/markup.model';
import { sendTxMsg } from '../models/text.model';

export async function buyDefaultAction(ctx: MyContext) {
  try {
    const action = (ctx.callbackQuery as CallbackQuery.DataQuery).data;
    if (!user.wallet.publicKey || !user.wallet.privateKey || !ctx.session.mint) {
      return;
    }

    sendTxMsg(ctx, 'Pending', '');

    const amount = Number(action.split(/\s+/)[1]);

    const keyPair = Keypair.fromSecretKey(bs58.decode(user.wallet.privateKey));
    const { signature } = await raydiumSwap(new PublicKey(SOL_ADDRESS), new PublicKey(ctx.session.mint), amount, user.slippage, user.jitoFee, keyPair);

    sendTxMsg(ctx, 'Failed', signature);
  } catch (error) {
    console.error(error);
    sendTxMsg(ctx, 'Failed', '');
  }
}
