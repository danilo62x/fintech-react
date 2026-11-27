import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { HOLDINGS, MARKET } from '@/data/mock'
import type { Holding, MarketAsset } from '@/data/types'

interface InvestState {
  holdings: Holding[]
  market: MarketAsset[]

  /** Buy `amountBrl` worth of a market asset (creates/updates a holding). */
  buy: (marketId: string, amountBrl: number) => boolean
  /** Sell `quantity` units of a holding. */
  sell: (holdingId: string, quantity: number) => boolean

  reset: () => void
}

let seq = 0

export const useInvestStore = create<InvestState>()(
  persist(
    (set, get) => ({
      holdings: HOLDINGS,
      market: MARKET,

      buy(marketId, amountBrl) {
        const asset = get().market.find((m) => m.id === marketId)
        if (!asset || amountBrl <= 0) return false
        const qty = amountBrl / asset.price
        const existing = get().holdings.find((h) => h.symbol === asset.symbol)
        if (existing) {
          const totalCost = existing.quantity * existing.avgPrice + amountBrl
          const totalQty = existing.quantity + qty
          set({
            holdings: get().holdings.map((h) =>
              h.id === existing.id
                ? { ...h, quantity: totalQty, avgPrice: totalCost / totalQty, price: asset.price }
                : h
            ),
          })
        } else {
          set({
            holdings: [
              ...get().holdings,
              {
                id: `h-${asset.symbol.toLowerCase()}-${++seq}`,
                symbol: asset.symbol,
                name: asset.name,
                assetClass: 'crypto',
                quantity: qty,
                avgPrice: asset.price,
                price: asset.price,
                change24h: asset.change24h,
              },
            ],
          })
        }
        return true
      },

      sell(holdingId, quantity) {
        const h = get().holdings.find((x) => x.id === holdingId)
        if (!h || quantity <= 0 || quantity > h.quantity) return false
        const remaining = h.quantity - quantity
        if (remaining <= 0.0000001) {
          set({ holdings: get().holdings.filter((x) => x.id !== holdingId) })
        } else {
          set({ holdings: get().holdings.map((x) => (x.id === holdingId ? { ...x, quantity: remaining } : x)) })
        }
        return true
      },

      reset() {
        set({ holdings: HOLDINGS, market: MARKET })
      },
    }),
    { name: 'fin-invest', partialize: (s) => ({ holdings: s.holdings }) }
  )
)
