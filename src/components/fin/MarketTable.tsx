import { useTranslation } from 'react-i18next'
import { formatCurrency, formatPercent, formatCompact, deltaColor } from '@/lib/format'
import Sparkline from './Sparkline'
import IconBase from '@/components/ui/IconBase'
import type { MarketAsset } from '@/data/types'

interface Props {
  assets: MarketAsset[]
  onBuy?: (asset: MarketAsset) => void
}

/** Crypto market table with price, 24h change, market cap and sparkline. */
export default function MarketTable({ assets, onBuy }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <div className="surface-card overflow-hidden rounded-2xl border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('invest.market.asset')}</th>
              <th className="px-5 py-3 font-medium">{t('invest.market.price')}</th>
              <th className="px-5 py-3 font-medium">{t('invest.market.change')}</th>
              <th className="hidden px-5 py-3 font-medium md:table-cell">{t('invest.market.cap')}</th>
              <th className="hidden px-5 py-3 font-medium sm:table-cell">{t('invest.market.last24h')}</th>
              {onBuy && <th className="px-5 py-3 font-medium text-right">{t('invest.market.action')}</th>}
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id} className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                      <IconBase name="coins" size={16} />
                    </span>
                    <div>
                      <p className="font-semibold text-heading">{a.symbol}</p>
                      <p className="text-xs text-muted">{a.name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 font-medium tabular-nums text-heading">
                  {formatCurrency(a.price, i18n.language, 'BRL')}
                </td>
                <td className={`px-5 py-3 font-medium tabular-nums ${deltaColor(a.change24h)}`}>
                  {formatPercent(a.change24h, i18n.language)}
                </td>
                <td className="hidden px-5 py-3 tabular-nums text-muted md:table-cell">
                  {formatCompact(a.marketCap, i18n.language)}
                </td>
                <td className="hidden px-5 py-3 sm:table-cell">
                  <Sparkline data={a.sparkline} change={a.change24h} />
                </td>
                {onBuy && (
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onBuy(a)}
                      className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
                    >
                      {t('invest.buy')}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
