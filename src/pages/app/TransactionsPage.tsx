import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBankStore } from '@/stores/bank'
import { useUiStore } from '@/stores/ui'
import {
  EMPTY_TX_FILTERS,
  filterTransactions,
  sortByDateDesc,
  paginate,
  type TxFilters,
} from '@/data/query'
import { formatCurrency, formatDateTime, formatSigned } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import FilterBar from '@/components/fin/FilterBar'
import TransactionTable from '@/components/fin/TransactionTable'
import Pagination from '@/components/ui/Pagination'
import Drawer from '@/components/ui/Drawer'
import CategoryIcon from '@/components/fin/CategoryIcon'
import StatusPill from '@/components/fin/StatusPill'
import EmptyState from '@/components/ui/EmptyState'
import type { Transaction } from '@/data/types'

const PAGE_SIZE = 10

export default function TransactionsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('tx.title'))
  const transactions = useBankStore((s) => s.transactions)
  const accounts = useBankStore((s) => s.accounts)
  const notify = useUiStore((s) => s.notifySuccess)

  const [filters, setFilters] = useState<TxFilters>(EMPTY_TX_FILTERS)
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<Transaction | null>(null)

  const filtered = useMemo(() => sortByDateDesc(filterTransactions(transactions, filters)), [transactions, filters])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = paginate(filtered, Math.min(page, pageCount), PAGE_SIZE)

  const onChange = (patch: Partial<TxFilters>) => {
    setFilters((f) => ({ ...f, ...patch }))
    setPage(1)
  }

  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? '—'

  return (
    <>
      <PageHeader
        title={t('tx.title')}
        subtitle={t('tx.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('tx.title') }]}
      />

      <div className="space-y-4">
        <FilterBar
          filters={filters}
          accounts={accounts}
          onChange={onChange}
          onReset={() => {
            setFilters(EMPTY_TX_FILTERS)
            setPage(1)
          }}
          onExport={() => notify(t('tx.exported'))}
        />

        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl border">
            <EmptyState icon="repeat" title={t('tx.emptyTitle')} description={t('tx.emptyDesc')} />
          </div>
        ) : (
          <>
            <TransactionTable data={pageRows} onRowClick={setDetail} />
            <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <Drawer open={detail !== null} onClose={() => setDetail(null)} title={t('tx.detail.title')}>
        {detail && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center">
              <CategoryIcon category={detail.category} size={24} />
              <p className="mt-3 text-lg font-semibold text-heading">{detail.description}</p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${detail.amount > 0 ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'}`}>
                {formatSigned(detail.amount, detail.currency, i18n.language)}
              </p>
              <div className="mt-2"><StatusPill status={detail.status} /></div>
            </div>

            <dl className="space-y-3 rounded-xl border border-themed p-4 text-sm">
              <Row label={t('tx.detail.counterparty')} value={detail.counterparty} />
              <Row label={t('tx.columns.category')} value={t(`tx.categories.${detail.category}`)} />
              <Row label={t('tx.columns.method')} value={t(`tx.methods.${detail.method}`)} />
              <Row label={t('tx.detail.account')} value={accountName(detail.accountId)} />
              <Row label={t('tx.columns.date')} value={formatDateTime(detail.date, i18n.language)} />
              <Row label={t('tx.detail.id')} value={detail.id} />
              <Row label={t('tx.detail.amount')} value={formatCurrency(Math.abs(detail.amount), i18n.language, 'BRL')} />
            </dl>
          </div>
        )}
      </Drawer>
    </>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-body">{value}</dd>
    </div>
  )
}
