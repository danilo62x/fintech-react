import { useTranslation } from 'react-i18next'
import { formatCurrency, formatPercent, deltaColor } from '@/lib/format'
import Sparkline from './Sparkline'
import IconBase from '@/components/ui/IconBase'
import type { MarketAsset } from '@/data/types'

interface Props {
  asset: MarketAsset
  onClick?: () => void
}

/** Compact market asset row with price, sparkline and 24h change. */
export default function AssetRow({ asset, onClick }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
        <IconBase name="coins" size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-heading">{asset.symbol}</p>
        <p className="truncate text-xs text-muted">{asset.name}</p>
      </div>
      <Sparkline data={asset.sparkline} change={asset.change24h} />
      <div className="w-24 text-right">
        <p className="text-sm font-semibold tabular-nums text-heading">{formatCurrency(asset.price, i18n.language, 'BRL')}</p>
        <p className={`text-xs font-medium tabular-nums ${deltaColor(asset.change24h)}`}>
          {formatPercent(asset.change24h, i18n.language)}
        </p>
      </div>
      {onClick && <IconBase name="chevron-right" size={16} className="text-gray-400" aria-label={t('common.viewAll')} />}
    </button>
  )
}
