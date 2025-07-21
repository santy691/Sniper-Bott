import { PublicKey } from '@solana/web3.js';
import { connection, SOL_SCAN_API_KEY, SOL_SCAN_URL } from '../config/config';
import { TokenDetails } from '../config/types';
import { analyzeRisk } from './detect-rug-token';
import { Metaplex } from '@metaplex-foundation/js';
import BigNumber from 'bignumber.js';

// Using Solscan API
export async function getTokenDetails(mint: string, pool: string) {
  try {
    const response = await fetch(`${SOL_SCAN_URL}/token/meta?address=${mint}`, {
      method: 'GET',
      headers: {
        token: SOL_SCAN_API_KEY,
      },
    });

    const data = await response.json();
    if (!data || data.error_message) {
      throw new Error(data.error_message || 'Data is null.');
    }

    const tokenDetails = {
      address: data.data.address,
      name: data.data.name,
      symbol: data.data.symbol,
      decimals: data.data.decimals,
      holder: data.data.holder,
      creators: data.data.creator,
      create_tx: data.data.create_tx,
      created_time: data.data.created_time,
      mint_authority: data.data.mint_authority,
      freeze_authority: data.data.freeze_authority,
      supply: data.data.supply,
      price: data.data.price,
      market_cap: data.data.market_cap,
      metadata: data.data.metadata,
      price_change_24h: data.data.price_change_24h,
      volume_24h: data.data.volume_24h,
      risk: { freezeDisabled: true, liquidityPassed: true, mintDisabled: true, socialPassed: true, topTenPassed: true, totalPassed: true },
      reason: '',
    } as TokenDetails;

    const { risk, reason } = await analyzeRisk(tokenDetails, new PublicKey(pool));

    return {
      address: data.data.address,
      name: data.data.name,
      symbol: data.data.symbol,
      decimals: data.data.decimals,
      holder: data.data.holder,
      creators: data.data.creator,
      create_tx: data.data.create_tx,
      created_time: data.data.created_time,
      mint_authority: data.data.mint_authority,
      freeze_authority: data.data.freeze_authority,
      supply: data.data.supply,
      price: data.data.price,
      market_cap: data.data.market_cap,
      metadata: data.data.metadata,
      price_change_24h: data.data.price_change_24h,
      volume_24h: data.data.volume_24h,
      risk,
      reason,
    } as TokenDetails;
  } catch (error: any) {
    throw new Error(error.message || 'Unexpected error while fetching the detailed token information.');
  }
}

// Using Metaplex
export async function getTokenDetailsFromMetaplex(mint: string, pool: string) {
  const metaplex = Metaplex.make(connection);

  try {
    const tokenMetadata = await metaplex.nfts().findByMint({ mintAddress: new PublicKey(mint) });

    const tokenDetails = {
      address: tokenMetadata.address.toString(),
      name: tokenMetadata.name,
      symbol: tokenMetadata.symbol,
      decimals: tokenMetadata.mint.decimals,
      pool,
      creators: tokenMetadata.creators,
      mint_authority: tokenMetadata.mint.mintAuthorityAddress?.toString(),
      freeze_authority: tokenMetadata.mint.freezeAuthorityAddress?.toString(),
      supply: new BigNumber(tokenMetadata.mint.supply.basisPoints as any).toNumber(),
      metadata: tokenMetadata.json,
    } as TokenDetails;

    const { risk, reason } = await analyzeRisk(tokenDetails, new PublicKey(pool));
    return {
      ...tokenDetails,
      // address: tokenMetadata.address.toString(),
      // name: tokenMetadata.name,
      // symbol: tokenMetadata.symbol,
      // decimals: tokenMetadata.mint.decimals,
      // pool,
      // creators: tokenMetadata.creators,
      // mint_authority: tokenMetadata.mint.mintAuthorityAddress?.toString(),
      // freeze_authority: tokenMetadata.mint.freezeAuthorityAddress?.toString(),
      // supply: new BigNumber(tokenMetadata.mint.supply.basisPoints).toNumber(),
      // metadata: tokenMetadata.json,
      // holder: data.data.holder,
      // create_tx: data.data.create_tx,
      // created_time: data.data.created_time,
      // price: data.data.price,
      // market_cap: data.data.market_cap,
      // price_change_24h: data.data.price_change_24h,
      // volume_24h: data.data.volume_24h,
      risk,
      reason,
    } as TokenDetails;
  } catch (error: any) {
    console.error('From metaplex', error);
    throw new Error(error.message || 'Unexpected error while fetching token information');
  }
}
// getTokenDetailsFromMetaplex('Hzg7FWnXaynVhFcnpbd6SW4dFnskWuxpLBfqEyXHvAQd', 'A5emLMUv4yJGXp6wnkUymFNQJEUw3fufgVyZkoA72Js4', '');
