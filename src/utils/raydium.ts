import { LAMPORTS_PER_SOL, PublicKey, Transaction } from '@solana/web3.js';
import { RAYDIUM_AUTHORITY_V4, SOL_ADDRESS, connection } from '../config/config';
import { ApiV3PoolInfoStandardItem, liquidityStateV4Layout, MARKET_STATE_LAYOUT_V3, Raydium, PoolAccountInfoV4 } from '@raydium-io/raydium-sdk-v2';
import { Keypair } from '@solana/web3.js';
import BigNumber from 'bignumber.js';
import { SystemProgram } from '@solana/web3.js';
import { JitoBundleService, tipAccounts } from './jito.bundle';
import { VersionedTransaction } from '@solana/web3.js';
import BN from 'bn.js';
import bs58 from 'bs58';

export async function getReserves(pool: PublicKey) {
  try {
    const raydium = await Raydium.load({ connection: connection });

    const poolKeys = await raydium.liquidity.getRpcPoolInfo(pool.toString());
    const baseVault = poolKeys.baseVault;
    const quoteVault = poolKeys.quoteVault;

    // const poolInfo = await raydium.api.fetchPoolById({ ids: pool.toString() });
    // console.log(`poolInfo ${pool.toString()}:`, poolInfo);

    const lpReserve = (await connection.getMultipleParsedAccounts([baseVault, quoteVault], { commitment: 'confirmed' })).value;
    const baseData: any = lpReserve[0]?.data;
    const quoteData: any = lpReserve[1]?.data;
    const baseReserve = baseData['parsed']['info']['tokenAmount']['uiAmount'];
    const quoteReserve = quoteData['parsed']['info']['tokenAmount']['uiAmount'];

    const [solReserve, otherReserve] = poolKeys.baseMint.toString() === SOL_ADDRESS ? [baseReserve, quoteReserve] : [quoteReserve, baseReserve];
    return { solReserve, otherReserve };
  } catch (error: any) {
    throw new Error(error.message || 'Unexpected error while fetching reserves of pool.');
  }
}

export async function getTokenPriceFromReserves(pool: PublicKey) {
  try {
    const { solReserve, otherReserve } = await getReserves(pool);
    return solReserve / otherReserve;
  } catch (error: any) {
    console.error('error in fetching token price', error);
    throw new Error(error.message || 'Unexpedted error while calculating token price.');
  }
}

export async function raydiumSwap(mintInPub: PublicKey, pool: PublicKey, inAmount: number, slippage: number, jitoFee: number, keyPair: Keypair) {
  try {
    const raydium = await Raydium.load({
      connection: connection,
      owner: keyPair,
    });
    const poolKeys = await raydium.liquidity.getAmmPoolKeys(pool.toString());

    const poolInfo = {
      type: 'Standard',
      programId: poolKeys.programId,
      rewardDefaultPoolInfos: 'Raydium',
      id: poolKeys.id,
      mintA: poolKeys.mintA,
      mintB: poolKeys.mintB,
      lpMint: poolKeys.mintLp,
      marketId: poolKeys.marketId,
      rewardDefaultInfos: [],
      price: 0,
      configId: '',
      month: {
        volume: 0,
        volumeQuote: 0,
        volumeFee: 0,
        apr: 0,
        feeApr: 0,
        priceMin: 0,
        priceMax: 0,
        rewardApr: [],
      },
      week: {
        volume: 0,
        volumeQuote: 0,
        volumeFee: 0,
        apr: 0,
        feeApr: 0,
        priceMin: 0,
        priceMax: 0,
        rewardApr: [],
      },
      day: {
        volume: 0,
        volumeQuote: 0,
        volumeFee: 0,
        apr: 0,
        feeApr: 0,
        priceMin: 0,
        priceMax: 0,
        rewardApr: [],
      },
      lpPrice: 0,
      lpAmount: 0,
      burnPercent: 0,
      farmUpcomingCount: 0,
      farmOngoingCount: 0,
      farmFinishedCount: 0,
      feeRate: 0,
      mintAmountA: 0,
      mintAmountB: 0,
      openTime: '',
      pooltype: [],
      tvl: 0,
    } as ApiV3PoolInfoStandardItem;

    const rpcData = await raydium.liquidity.getRpcPoolInfo(pool.toString());
    const [baseReserve, quoteReserve, status] = [rpcData.baseReserve, rpcData.quoteReserve, rpcData.status.toNumber()];
    const baseIn = mintInPub.toString() === poolInfo.mintA.address;
    const [mintIn, mintOut] = baseIn ? [poolInfo.mintA, poolInfo.mintB] : [poolInfo.mintB, poolInfo.mintA];

    const out = raydium.liquidity.computeAmountOut({
      poolInfo: {
        ...poolInfo,
        baseReserve,
        quoteReserve,
        status,
        version: 4,
      },
      amountIn: new BN(inAmount),
      mintIn: mintIn.address,
      mintOut: mintOut.address,
      slippage: slippage / 100,
    });

    const transaction = (
      await raydium.liquidity.swap({
        poolInfo,
        poolKeys,
        amountIn: new BN(inAmount),
        amountOut: out.minAmountOut,
        fixedSide: 'in',
        inputMint: mintIn.address,
      })
    ).transaction as Transaction;

    transaction.add(
      SystemProgram.transfer({
        fromPubkey: keyPair.publicKey,
        toPubkey: new PublicKey(tipAccounts[0]),
        lamports: BigInt((jitoFee * LAMPORTS_PER_SOL).toFixed()),
      })
    );

    const latest = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = latest.blockhash;
    transaction.lastValidBlockHeight = latest.lastValidBlockHeight;

    transaction.sign(keyPair);

    const txId = getSignature(transaction);
    const rawTransaction = transaction.serialize();

    const jitoBundleInstance = new JitoBundleService();
    const bundleId = await jitoBundleInstance.sendBundle(rawTransaction);
    if (!bundleId) {
      throw new Error(`Sending bundle failed. transactio signature: ${txId}`);
    }

    const bundleStatus = await jitoBundleInstance.getBundleStatus(bundleId);
    if (!bundleStatus) {
      throw new Error(`Sending bundled failed. transaction signature: ${txId}`);
    }

    console.log(`✨ BundleID: ${bundleId} Signature: https://solscan.io/tx/${txId}`);

    return { success: true, signature: txId };
  } catch (error: any) {
    console.log(error);
    throw new Error(error.message || 'Unexpected error while swapping on Raydium');
  }
}

export async function getRaydiumTradeSize(signature: string, baseMint: PublicKey, quoteMint: PublicKey) {
  try {
    const transaction = await connection.getParsedTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    });
    if (!transaction) {
      throw new Error(`No transaction with this signautre ${signature}`);
    }

    const postTokenBalances = transaction.meta?.postTokenBalances?.filter((p) => p.owner === RAYDIUM_AUTHORITY_V4.toString());
    const preTokenBalances = transaction.meta?.preTokenBalances?.filter((p) => p.owner === RAYDIUM_AUTHORITY_V4.toString());

    const basePostTokenBal = postTokenBalances?.find((p) => p.mint === baseMint?.toString())?.uiTokenAmount.amount || 0;
    const basePreTokenBal = preTokenBalances?.find((p) => p.mint === baseMint?.toString())?.uiTokenAmount.amount || 0;
    const baseDecimals = preTokenBalances?.find((p) => p.mint === baseMint?.toString())?.uiTokenAmount.decimals || 9;

    const quotePostTB = postTokenBalances?.find((p) => p.mint === quoteMint?.toString())?.uiTokenAmount.amount || 0;
    const quotePreTokenBal = preTokenBalances?.find((p) => p.mint === quoteMint?.toString())?.uiTokenAmount.amount || 0;
    const quoteDecimals = preTokenBalances?.find((p) => p.mint === quoteMint?.toString())?.uiTokenAmount.decimals || 9;

    const baseDiff = Math.abs(
      new BigNumber(basePostTokenBal)
        .minus(new BigNumber(basePreTokenBal))
        .div(new BigNumber(10 ** baseDecimals))
        .toNumber()
    );
    const quoteDiff = Math.abs(
      new BigNumber(quotePostTB)
        .minus(new BigNumber(quotePreTokenBal))
        .div(new BigNumber(10 ** quoteDecimals))
        .toNumber()
    );

    const [diffSol, diffOther] = baseMint.toString() === SOL_ADDRESS ? [baseDiff, quoteDiff] : [quoteDiff, baseDiff];

    return { diffSol, diffOther };
  } catch (error: any) {
    throw new Error(error.message || '');
  }
}

function getSignature(transaction: Transaction | VersionedTransaction): string {
  const signature = 'signature' in transaction ? transaction.signature : transaction.signatures[0];
  if (!signature) {
    throw new Error('Missing transaction signature, the transaction was not signed by the fee payer');
  }
  return bs58.encode(signature);
}
