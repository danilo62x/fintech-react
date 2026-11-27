import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { EMPTY_TX_FILTERS, type TxFilters } from '@/data/query'
import type { Account } from '@/data/types'

interface Props {
  filters: TxFilters
  accounts: Account[]
  onChange: (patch: Partial<TxFilters>) => void
  onReset: () => void
  onExport?: () => void
}

const CATEGORIES = ['income', 'transfer', 'food', 'shopping', 'transport', 'housing', 'health', 'leisure', 'investment', 'crypto', 'bills']
const METHODS = ['pix', 'ted', 'boleto', 'card', 'crypto']
const STATUSES = ['completed', 'pending', 'failed']

const selectClass =
  'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

export default function FilterBar({ filters, accounts, onChange, onReset, onExport }: Props) {
  const { t } = useTranslation()
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(EMPTY_TX_FILTERS)

  return (
    <div className="surface-card rounded-2xl border p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={t('tx.searchPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select className={selectClass} value={filters.period} onChange={(e) => onChange({ period: e.target.value as TxFilters['period'] })}>
            <option value="all">{t('tx.filters.allPeriods')}</option>
            <option value="7d">{t('tx.filters.last7')}</option>
            <option value="30d">{t('tx.filters.last30')}</option>
            <option value="90d">{t('tx.filters.last90')}</option>
          </select>

          <select className={selectClass} value={filters.accountId} onChange={(e) => onChange({ accountId: e.target.value })}>
            <option value="">{t('tx.filters.allAccounts')}</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <select className={selectClass} value={filters.category} onChange={(e) => onChange({ category: e.target.value as TxFilters['category'] })}>
            <option value="">{t('tx.filters.allCategories')}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{t(`tx.categories.${c}`)}</option>
            ))}
          </select>

          <select className={selectClass} value={filters.method} onChange={(e) => onChange({ method: e.target.value as TxFilters['method'] })}>
            <option value="">{t('tx.filters.allMethods')}</option>
            {METHODS.map((m) => (
              <option key={m} value={m}>{t(`tx.methods.${m}`)}</option>
            ))}
          </select>

          <select className={selectClass} value={filters.status} onChange={(e) => onChange({ status: e.target.value as TxFilters['status'] })}>
            <option value="">{t('tx.filters.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`tx.statuses.${s}`)}</option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="x" size={15} /> {t('tx.filters.clear')}
            </button>
          )}

          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="download" size={15} /> {t('tx.export')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
