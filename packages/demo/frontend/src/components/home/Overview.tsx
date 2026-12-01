import { useEffect } from 'react'
import { ScrollyProvider } from 'react-scrolly-telling'
import { colors } from '@/constants/colors'
import ScrollingStack from '@/components/home/ScrollingStack'
import type {
  ScrollingStackProps,
  LayerContentItem,
} from '@/components/home/ScrollingStack'
import PrivyLogo from '@/assets/privy-logo-white.svg'
import DynamicLogo from '@/assets/dynamic-logo-white.svg'
import TurnkeyLogo from '@/assets/turnkey-logo-white.svg'

const content: LayerContentItem[] = [
  {
    title: 'Wallet',
    description:
      'Actions supports embedded wallet providers, creating smart wallets, managing signers, and sponsoring transactions with a gas paymaster.',
    images: [
      { src: PrivyLogo, link: 'https://www.privy.io/' },
      { src: TurnkeyLogo, link: 'https://www.turnkey.com/' },
      { src: DynamicLogo, link: 'https://www.dynamic.xyz/' },
    ],
    imageLabel: 'Supports embedded wallet providers:',
    mobileHeightBuffer: 0,
    code: `// Make onchain Actions from any embedded wallet
const wallet = await actions.wallet.toActionsWallet({
  connectedWallet: embeddedWallet
});

// Create smart contract wallets
const signer = await actions.wallet.createSigner({
  connectedWallet: embeddedWallet
});
const { wallet: smartWallet } = await actions.wallet.createSmartWallet({
  signer
});
`,
  },
  {
    title: 'Lend',
    description:
      'Let users earn yield by lending assets across chains and protocols. Configure preferred markets with allow & block lists',
    images: [
      { src: '/aave-full.svg', link: 'https://aave.com/' },
      { src: '/morpho-full.svg', link: 'https://morpho.org/' },
    ],
    imageLabel: 'Supports lending providers:',
    code: `// Fetch live market data
const markets = await actions.lend.getMarkets({ asset: USDC });

// Lend assets, earn yield
const receipt = await wallet.lend.openPosition({
  amount: 1,
  asset: USDC,
  marketId: ExampleMarket
});`,
  },
  {
    title: 'Borrow',
    description:
      'Let users borrow assets against lent collateral. Configure preferred markets with allow & block lists',
    images: [
      { src: '/aave-full.svg', link: 'https://aave.com/' },
      { src: '/morpho-full.svg', link: 'https://morpho.org/' },
    ],
    imageLabel: 'Supported borrow providers:',
    code: `// Fetch live market data
const markets = await actions.borrow.getMarkets({ borrowAsset: USDC });

// Borrow against collateral
const receipt = await wallet.borrow.openPosition({
  market: ExampleBorrowMarket,
  borrowAmount: { amount: 1 },
  collateralAmount: { amount: 2 }
});`,
  },
  {
    title: 'Swap',
    description:
      'Enable onchain trading between configurable protocols and assets.',
    images: [
      { src: '/uniswap-logo-white.svg', link: 'https://uniswap.org/' },
      { src: '/velodrome-logo-white.svg', link: 'https://velodrome.finance/' },
    ],
    imageLabel: 'Supported swap providers:',
    code: `// Swap between tokens
const receipt = await wallet.swap.execute({
  amountIn: 1,
  assetIn: USDC,
  assetOut: ETH,
  chainId: optimism.id,
});`,
  },
  {
    title: 'Pay',
    description: 'Simple interface for transfers and payments.',
    code: `// Easy, safe asset transfers
const receipt = wallet.send({
  amount: 1,
  asset: USDC,
  to: 'vitalik.eth',
})`,
  },
  {
    title: 'Assets',
    description: 'Configure which assets you want to support.',
    mobileHeightBuffer: 0,
    code: `// Import popular assets
import { USDC } from '@eth-optimism/actions-sdk'

// Define custom assets
export const CustomToken: Asset = {
  address: {
    [mainnet.id]: '0x123...',
    [unichain.id]: '0x456...',
    [baseSepolia.id]: '0x789...',
  },
  metadata: {
    decimals: 6,
    name: 'Custom Token',
    symbol: 'CUSTOM',
  },
  type: 'erc20',
}

// Track balances
const usdcBalance = await wallet.getBalance(CustomToken);`,
  },
  {
    title: 'Chains',
    description:
      'Configure which chains you want to support. Abstract them away from your users.',
    images: [
      { src: '/eth-glyph-colored.svg', link: 'https://ethereum.org/' },
      { src: '/OPMainnet_Circle.svg', link: 'https://optimism.io/' },
      { src: '/base-logo.svg', link: 'https://base.org/' },
      { src: '/unichain-logo.svg', link: 'https://unichain.org/' },
      { src: '/world-logo.svg', link: 'https://world.org/' },
      { src: '/ink-logo-purple-icon.svg', link: 'https://inkonchain.com/' },
      { src: '/soneium-logo.webp', link: 'https://soneium.org/' },
      { src: '/zora-logo.svg', link: 'https://zora.co/' },
    ],
    imageLabel: 'Supports OP Stack chains:',
    mobileHeightBuffer: 0,
    code: `// Define chains once in a global config
const OPTIMISM = {
  chainId: optimism.id,
  rpcUrls: [env.OPTIMISM_RPC_URL],
  bundler: { // Bundle and sponsor txs with a gas paymaster
    type: 'simple' as const,
    url: env.OPTIMISM_BUNDLER_URL,
  },
}
const chains = [OPTIMISM, BASE, UNICHAIN, WORLD, INK...];

// Bring it all together
export const actions = createActions({
  wallet,
  lend,
  borrow,
  swap,
  chains,
  assets,
});`,
  },
]

interface OverviewProps {
  onProgressUpdate: ScrollingStackProps['onProgressUpdate']
}

function Overview({ onProgressUpdate }: OverviewProps) {
  // Preload public-path images so they're cached before sections scroll into view
  useEffect(() => {
    content
      .flatMap((item) => item.images?.map((img) => img.src) ?? [])
      .filter((src) => src.startsWith('/'))
      .forEach((src) => {
        const img = new Image()
        img.src = src
      })
  }, [])

  return (
    <ScrollyProvider>
      <div className="py-16">
        <div className="max-w-4xl mx-auto mb-8">
          <h2
            className="text-3xl font-medium mb-4 font-display"
            style={{ color: colors.text.cream }}
          >
            Overview
          </h2>
          <div className="h-px bg-gradient-to-r from-gray-600 via-gray-500 to-transparent mb-4"></div>
          <p className="mb-16 font-sans" style={{ color: colors.text.cream }}>
            Actions is an open source TypeScript SDK for letting your users
            easily perform onchain actions: <strong>Lend</strong>,{' '}
            <strong>Borrow</strong>, <strong>Swap</strong>, <strong>Pay</strong>
            , without managing complex infrastructure or custody.
          </p>
          <p
            className="mb-16 text-center font-sans"
            style={{ color: colors.text.cream }}
          >
            Integrate DeFi with a single dependency.
          </p>
        </div>

        <ScrollingStack content={content} onProgressUpdate={onProgressUpdate} />
      </div>
    </ScrollyProvider>
  )
}

export default Overview
