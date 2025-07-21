import { getReserves } from './raydium';
import { CENTRALIZED_RATE, MIN_LIQUIDITY_IN_SOL, connection } from '../config/config';
import { PublicKey } from '@solana/web3.js';
import { RiskType, TokenDetails } from '../config/types';

// Raydium SDK API Request: 3, Jupiter API: 1, Web3 API: 1
export async function analyzeRisk(tokenMetadata: TokenDetails, pool: PublicKey) {
  try {
    const { solReserve } = await getReserves(pool);
    let reason = '';
    let risk: RiskType = { freezeDisabled: true, liquidityPassed: true, mintDisabled: true, socialPassed: true, topTenPassed: true, totalPassed: true };

    // Check freeze authority
    if (tokenMetadata.freeze_authority) {
      risk.freezeDisabled = false;
      risk.totalPassed = false;
      reason = 'This token is freezeable token.';
    }

    // Check mint authority
    if (tokenMetadata.mint_authority) {
      risk.mintDisabled = false;
      risk.totalPassed = false;
      reason = 'This token is mintable token.';
    }

    // Check total liquidity
    if (solReserve < MIN_LIQUIDITY_IN_SOL) {
      risk.liquidityPassed = false;
      risk.totalPassed = false;
      reason = 'Liquidity is low';
    }
    tokenMetadata.liquidity = solReserve;

    // Check if it has at least one social link
    if (tokenMetadata.metadata && !checkAtLeast1Social(tokenMetadata)) {
      risk.socialPassed = false;
      risk.totalPassed = false;
      risk.totalPassed = false;
      reason = 'Token has no social link.';
    }

    // Check top ten holders percentage
    const topTen = await checkTopTenHolders(tokenMetadata.address.toString(), tokenMetadata.supply || 1e18);
    tokenMetadata.top10Holders = topTen.ratio;
    if (!topTen.ok) {
      risk.topTenPassed = false;
      risk.totalPassed = false;
      reason = topTen.reason;
    }

    return { risk: risk, reason: reason };
  } catch (error: any) {
    throw new Error(error.message || 'Unexpected error while analyzing the risk of token.');
  }
}

// Web3 API Request: 1, For: 1
async function checkTopTenHolders(mint: string, supply: number) {
  try {
    const accounts = await connection.getTokenLargestAccounts(new PublicKey(mint));

    let sum = 0;
    let count = 0;

    for (const account of accounts.value) {
      if (!account.amount) continue;
      if (count >= 10) break;
      count++;
      sum += Number(account.amount);
    }

    const ratio = (sum / supply) * 100;
    if (ratio >= CENTRALIZED_RATE) {
      return { ok: false, reason: 'Token distribution is centralized.', ratio };
    }

    return { ok: true, reason: '', ratio };
  } catch (error: any) {
    console.error('Error while checking top ten holders', error);
    throw new Error(error.message || 'Unexpected error while checking top ten holders');
  }
}

function checkAtLeast1Social(tokenMetadata: TokenDetails) {
  try {
    if (tokenMetadata?.metadata?.twitter || tokenMetadata?.metadata?.telegram || tokenMetadata?.metadata?.discord || tokenMetadata?.metadata?.website) {
      return true;
    }

    return false;
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message || 'Unexpected error while checking at least one social link.');
  }
}
