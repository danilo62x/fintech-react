import { useTranslation } from 'react-i18next'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import type { Card } from '@/data/types'

interface Props {
  card: Card
  /** smaller variant for lists / dashboard */
  compact?: boolean
}

const BRAND_LABEL: Record<Card['brand'], string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  elo: 'Elo',
}

/** Styled bank-card visual with gradient, brand, masked number and holder. */
export default function CreditCardVisual({ card, compact = false }: Props) {
  const { t } = useTranslation()
  const hidden = useUiStore((s) => s.balanceHidden)
  const locked = card.status === 'locked'

  return (
    <div
      className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-theme-lg ${
        compact ? 'max-w-[280px]' : 'max-w-sm'
      } ${locked ? 'opacity-80 grayscale' : ''}`}
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-4 h-28 w-28 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-2">
          <IconBase name="wallet" size={20} className="text-white/90" />
          <span className="text-xs font-medium uppercase tracking-wide text-white/80">
            {t(`cards.kinds.${card.kind}`)}
          </span>
        </div>
        {locked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium">
            <IconBase name="lock" size={11} /> {t('cards.locked')}
          </span>
        )}
      </div>

      <div className="relative mt-6 h-7 w-10 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-400 opacity-90" />

      <p className="relative mt-4 font-mono text-lg tracking-[0.2em]">
        {hidden ? '•••• •••• •••• ••••' : `•••• •••• •••• ${card.last4}`}
      </p>

      <div className="relative mt-4 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase text-white/60">{t('cards.holder')}</p>
          <p className="text-sm font-semibold tracking-wide">{card.holder}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase text-white/60">{t('cards.expiry')}</p>
          <p className="text-sm font-semibold">{card.expiry}</p>
        </div>
        <span className="text-base font-bold italic">{BRAND_LABEL[card.brand]}</span>
      </div>
    </div>
  )
}
