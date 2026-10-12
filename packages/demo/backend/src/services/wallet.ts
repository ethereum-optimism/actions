import type {
  BorrowMarketId,
  EOATransactionReceipt,
  GetPositionsParams,
  LendMarketId,
  SmartWallet,
  TokenBalance,
  UserOperationTransactionReceipt,
  Wallet,
} from '@eth-optimism/actions-sdk'
import {
  getBlockExplorerUrls,
  ProviderNotConfiguredError,
  serializeBigInt,
} from '@eth-optimism/actions-sdk'
import type { User } from '@privy-io/node'
import type { Address } from 'viem'
import { formatUnits, getAddress } from 'viem'
import { baseSepolia } from 'viem/chains'

import { getActions, getPrivyClient } from '@/config/actions.js'
import { mintUsdcDemo } from '@/services/usdcDemo.js'

/**
 * Options for getting all wallets
 * @description Parameters for filtering and paginating wallet results
 */
export interface GetAllWalletsOptions {
  /** Maximum number of wallets to return */
  limit?: number
  /** Cursor for pagination */
  cursor?: string
}

export async function getWallet(idToken: string): Promise<SmartWallet | null> {
  const actions = getActions()
  const privyClient = getPrivyClient()

  const privyUser = await privyClient.users().get({ id_token: idToken })
  if (!privyUser) {
    return null
  }

  // Get the first embedded ethereum wallet from linked accounts
  const walletAccount = privyUser.linked_accounts.find(
    (account): account is User.LinkedAccountEthereumEmbeddedWallet =>
      account.type === 'wallet' &&
      account.wallet_client === 'privy' &&
      account.chain_type === 'ethereum',
  )

  if (!walletAccount) {
    return null
  }

  const privyWallet = {
    id: walletAccount.id,
    address: walletAccount.address,
  }

  const privySigner = await actions.wallet.createSigner({
    walletId: privyWallet.id!,
    address: getAddress(privyWallet.address),
  })
  const wallet = await actions.wallet.getSmartWallet({
    signer: privySigner,
    deploymentSigners: [getAddress(privyWallet.address)],
  })

  if (!wallet.lend) {
    throw new Error('Lend functionality not configured for this wallet')
  }

  return wallet
}

export async function getWalletBalance(
  wallet: SmartWallet,
): Promise<TokenBalance[]> {
  // Get regular token balances
  const tokenBalances = await wallet.getBalance().catch((error) => {
    console.error(error)
    throw error
  })

  return serializeBigInt(tokenBalances)
}

export async function getLendPosition({
  wallet,
  marketId,
}: {
  marketId: LendMarketId
  wallet: Wallet
}) {
  const position = await wallet.lend!.getPosition({ marketId })
  return serializeBigInt(position)
}

export async function getLendPositions({
  wallet,
  params,
}: {
  wallet: Wallet
  params: GetPositionsParams
}) {
  const positions = await wallet.lend!.getPositions(params)
  return serializeBigInt(positions)
}

export async function getBorrowPosition({
  marketId,
  walletAddress,
}: {
  marketId: BorrowMarketId
  walletAddress: Address
}) {
  const actions = getActions()
  if (!actions.borrow) {
    throw new ProviderNotConfiguredError({ provider: 'borrow' })
  }
  const position = await actions.borrow.getPosition({
    marketId,
    walletAddress,
  })
  return serializeBigInt(position)
}

/** Server-fixed demo mint: 100 USDC_DEMO at 6 decimals. */
const DEMO_USDC_MINT_AMOUNT = 100_000_000n

export async function mintDemoUsdcToWallet(wallet: SmartWallet): Promise<{
  success: boolean
  to: string
  amount: string
  transactionHashes?: Address[]
  userOpHash?: Address
  blockExplorerUrls?: string[]
}> {
  const walletAddress = wallet.address

  const amountInDecimals = DEMO_USDC_MINT_AMOUNT

  const result = await mintUsdcDemo(wallet, walletAddress, amountInDecimals)

  let transactionHashes: Address[] | undefined
  let userOpHash: Address | undefined

  if (Array.isArray(result)) {
    transactionHashes = result.map(
      (r: EOATransactionReceipt) => r.transactionHash,
    )
  } else if ('userOpHash' in result) {
    userOpHash = (result as UserOperationTransactionReceipt).userOpHash
  } else {
    transactionHashes = [(result as EOATransactionReceipt).transactionHash]
  }

  const blockExplorerUrls = getBlockExplorerUrls(result, baseSepolia.id)

  return {
    success: true,
    to: walletAddress,
    amount: formatUnits(amountInDecimals, 6),
    transactionHashes,
    userOpHash,
    blockExplorerUrls,
  }
}
