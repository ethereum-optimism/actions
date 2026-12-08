import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTurnkeyWallet } from '../useTurnkeyWallet'

const turnkey = vi.hoisted(() => ({ state: {} as Record<string, unknown> }))

vi.mock('@turnkey/react-wallet-kit', () => ({
  AuthState: {
    Authenticated: 'authenticated',
    Unauthenticated: 'unauthenticated',
  },
  ClientState: { Ready: 'ready' },
  WalletSource: { Embedded: 'embedded' },
  useTurnkey: () => turnkey.state,
}))

vi.mock('../useActions', () => ({
  useActions: () => ({
    actions: {
      wallet: {
        createSigner: async ({ signWith }: { signWith: string }) => ({
          signWith,
        }),
        createSmartWallet: async ({
          signer,
        }: {
          signer: { signWith: string }
        }) => ({
          wallet: { address: `smart-${signer.signWith}` },
        }),
      },
    },
  }),
}))

function login(userId: string, address: string) {
  turnkey.state = {
    clientState: 'ready',
    authState: 'authenticated',
    user: { userId },
    wallets: [
      {
        source: 'embedded',
        accounts: [{ addressFormat: 'ADDRESS_FORMAT_ETHEREUM', address }],
      },
    ],
    createWallet: vi.fn(),
    refreshWallets: vi.fn(),
    httpClient: {},
    session: { organizationId: 'org' },
  }
}

describe('useTurnkeyWallet', () => {
  beforeEach(() => login('user-a', '0xA'))

  it('replaces the smart wallet when a different user logs in', async () => {
    const { result, rerender } = renderHook(() => useTurnkeyWallet())
    await waitFor(() =>
      expect(result.current.smartWallet?.address).toBe('smart-0xA'),
    )

    login('user-b', '0xB')
    rerender()

    await waitFor(() =>
      expect(result.current.smartWallet?.address).toBe('smart-0xB'),
    )
  })

  it('drops the smart wallet on logout', async () => {
    const { result, rerender } = renderHook(() => useTurnkeyWallet())
    await waitFor(() => expect(result.current.smartWallet).not.toBeNull())

    turnkey.state = {
      ...turnkey.state,
      authState: 'unauthenticated',
      user: undefined,
      wallets: [],
    }
    rerender()

    await waitFor(() => expect(result.current.smartWallet).toBeNull())
  })
})
