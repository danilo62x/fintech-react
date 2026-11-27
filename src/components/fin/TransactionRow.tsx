import { useTranslation } from 'react-i18next'
import { formatDate } from '@/lib/format'
import CategoryIcon from './CategoryIcon'
import AmountText from './AmountText'
import StatusPill from './StatusPill'
import type { Transaction } from '@/data/types'

interface Props {
  tx: Transaction
  onClick?: () => void
  showStatus?: boolean
}

export default function TransactionRow({ tx, onClick, showStatus = false }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <CategoryIcon category={tx.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{tx.description}</p>
        <p className="truncate text-xs text-muted">
          {t(`tx.categories.${tx.category}`)} · {formatDate(tx.date, i18n.language)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <AmountText value={tx.amount} currency={tx.currency} />
        {showStatus && tx.status !== 'completed' && <StatusPill status={tx.status} />}
      </div>
    </button>
  )
}
