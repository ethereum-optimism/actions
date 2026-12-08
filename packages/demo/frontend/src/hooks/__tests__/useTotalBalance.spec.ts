import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Asset } from '@eth-optimism/actions-sdk'
import { useTotalBalance } from '../useTotalBalance'
import type { SwapAsset } from '../useSwapAssets'

const CHAIN_ID = 11155420

function swapAsset(
  symbol: string,
  balance: string,
  address: string,
): SwapAsset {
  const asset = {
    address: { [CHAIN_ID]: address },
    metadata: { decimals: 18, name: symbol, symbol },
    type: 'erc20',
  } as unknown as Asset
  return { asset, logo: '', balance, chainId: CHAIN_ID as never }
}

describe('useTotalBalance', () => {
  it('lists ETH priced by the stub when no swap quote exists', async () => {
    const assets = [
      swapAsset('USDC_DEMO', '90', '0xusdc'),
      swapAsset('ETH', '0.01', 'native'),
    ]
    const getPrice = vi.fn().mockResolvedValue(null)

    const { result } = renderHook(() => useTotalBalance({ assets, getPrice }))

    await waitFor(() => expect(getPrice).toHaveBeenCalled())
    const eth = result.current.tokenBalances.find((t) => t.symbol === 'ETH')
    expect(eth?.usdValue).toBeCloseTo(17.7)
    expect(result.current.totalUsd).toBeCloseTo(107.7)
  })

  it('drops assets with a zero balance', () => {
    const assets = [swapAsset('ETH', '0', 'native')]
    const getPrice = vi.fn().mockResolvedValue(null)

    const { result } = renderHook(() => useTotalBalance({ assets, getPrice }))

    expect(result.current.tokenBalances).toEqual([])
  })
})
