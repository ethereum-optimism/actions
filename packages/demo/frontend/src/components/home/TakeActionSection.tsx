import { colors } from '@/constants/colors'
import CodeBlock from './CodeBlock'

interface TakeActionSectionProps {
  stepNumber: number
  isOpen: boolean
  onToggle: () => void
}

function TakeActionSection({
  stepNumber,
  isOpen,
  onToggle,
}: TakeActionSectionProps) {
  const codeExample = `import { USDC, ETH } from '@eth-optimism/actions-sdk'

// Fetch your preferred market for any asset
const [market] = await actions.lend.getMarkets({ asset: USDC })

// Enable asset lending in DeFi
const receipt1 = await wallet.lend.openPosition({
  amount: 1,
  asset: USDC,
  marketId: market.marketId
})

// Manage user market positions
const position = await wallet.lend.getPosition({ marketId: market.marketId })

// Borrow against collateral
const receipt2 = await wallet.borrow.openPosition({
  market: ExampleBorrowMarket,
  borrowAmount: { amount: 1 },
  collateralAmount: { amount: 2 }
})

// Swap between tokens onchain
const receipt3 = await wallet.swap.execute({
  amountIn: 1,
  assetIn: USDC,
  assetOut: ETH,
  chainId: optimism.id,
})

// Easy, safe asset transfers
const receipt4 = wallet.send({
  amount: 1,
  asset: USDC,
  to: 'vitalik.eth',
})`

  return (
    <div className="mb-4">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-4 px-6 rounded-lg transition-colors"
        style={{
          backgroundColor: isOpen
            ? 'rgba(60, 60, 60, 0.5)'
            : 'rgba(40, 40, 40, 0.5)',
        }}
      >
        <div className="flex items-center gap-4">
          <span
            className="text-2xl font-medium"
            style={{ color: colors.actionsRed }}
          >
            {stepNumber}
          </span>
          <h3
            className="text-lg font-medium"
            style={{ color: colors.text.cream }}
          >
            Take Action
          </h3>
        </div>
        <svg
          className="w-5 h-5 text-gray-400 transition-transform duration-300"
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{
          maxHeight: isOpen ? '3000px' : '0',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="pt-6 pb-4">
          <p className="text-base mb-4" style={{ color: colors.text.cream }}>
            Bring it all together and let users take action.
          </p>
          <CodeBlock code={codeExample} filename="wallet.ts" />
        </div>
      </div>
    </div>
  )
}

export default TakeActionSection
