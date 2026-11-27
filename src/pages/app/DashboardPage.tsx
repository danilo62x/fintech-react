import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useBankStore } from '@/stores/bank'
import { useInvestStore } from '@/stores/invest'
import { NET_WORTH } from '@/data/mock'
import {
  totalBalance,
  monthFlow,
  spendingByCategory,
  portfolioValue,
  sortByDateDesc,
} from '@/data/query'
import { formatCurrency, formatCompact } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import BalanceCard from '@/components/fin/BalanceCard'
import KpiCard from '@/components/fin/KpiCard'
import AccountCard from '@/components/fin/AccountCard'
import TransactionRow from '@/components/fin/TransactionRow'
import AssetRow from '@/components/fin/AssetRow'

type Period = 'week' | 'month' | 'year'

const QUICK_ACTIONS = [
  { to: '/app/transferir', icon: 'send', key: 'transfer' },
  { to: '/app/transacoes', icon: 'file-invoice', key: 'pay' },
  { to: '/app/contas', icon: 'plus-circle', key: 'deposit' },
  { to: '/app/investimentos', icon: 'trending-up', key: 'invest' },
]

const CAT_COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#6ce9a6', '#fdb022']

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const accounts = useBankStore((s) => s.accounts)
  const transactions = useBankStore((s) => s.transactions)
  const holdings = useInvestStore((s) => s.holdings)
  const market = useInvestStore((s) => s.market)

  const [period, setPeriod] = useState<Period>('month')

  const total = totalBalance(accounts, holdings)
  const flow = monthFlow(transactions)
  const spending = spendingByCategory(transactions)
  const cryptoVal = portfolioValue(holdings)
  const recent = useMemo(() => sortByDateDesc(transactions).slice(0, 6), [transactions])
  const movers = useMemo(() => market.slice(0, 4), [market])

  const series = NET_WORTH[period]
  const changePercent = series.length > 1 ? ((series[series.length - 1].value - series[0].value) / series[0].value) * 100 : 0

  const areaOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: {
      categories: series.map((p) => p.date),
      type: 'datetime',
      labels: { format: period === 'year' ? 'MMM' : 'dd/MM' },
    },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang, 'BRL') } },
  }

  const donutOptions: ApexOptions = {
    labels: spending.map((s) => t(`tx.categories.${s.category}`)),
    colors: CAT_COLORS,
    legend: { position: 'bottom' },
    stroke: { width: 0 },
    plotOptions: { pie: { donut: { size: '68%' } } },
    tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang, 'BRL') } },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name?.split(' ')[0] || '' })} />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <BalanceCard value={total} changePercent={changePercent} />

          <div className="grid gap-4 sm:grid-cols-2">
            <KpiCard title={t('dashboard.kpis.income')} value={formatCurrency(flow.income, lang, 'BRL')} icon="arrow-down-left" accent="success" trend="up" trendValue="8.2%" />
            <KpiCard title={t('dashboard.kpis.expense')} value={formatCurrency(flow.expense, lang, 'BRL')} icon="arrow-up-right" accent="error" trend="down" trendValue="3.1%" />
          </div>
        </div>

        {/* Quick actions */}
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="text-sm font-semibold text-heading">{t('dashboard.quickActions')}</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {QUICK_ACTIONS.map((a) => (
              <Link
                key={a.key}
                to={a.to}
                className="flex flex-col items-center gap-2 rounded-xl border border-themed p-4 text-center transition hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={a.icon} size={20} />
                </span>
                <span className="text-xs font-medium text-body">{t(`dashboard.actions.${a.key}`)}</span>
              </Link>
            ))}
          </div>

          <h3 className="mt-6 text-sm font-semibold text-heading">{t('dashboard.accounts')}</h3>
          <div className="mt-3 space-y-2">
            {accounts.slice(0, 3).map((a) => (
              <AccountCard key={a.id} account={a} balance={a.type === 'crypto' ? cryptoVal : undefined} />
            ))}
          </div>
        </div>
      </div>

      {/* Net worth + spending */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-heading">{t('dashboard.netWorth')}</h3>
              <p className="text-xs text-muted">{formatCurrency(total, lang, 'BRL')}</p>
            </div>
            <div className="flex rounded-lg border border-themed p-0.5">
              {(['week', 'month', 'year'] as Period[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    period === p ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'
                  }`}
                >
                  {t(`dashboard.periods.${p}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <ApexChart type="area" height={280} series={[{ name: t('dashboard.netWorth'), data: series.map((p) => p.value) }]} options={areaOptions} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="text-sm font-semibold text-heading">{t('dashboard.spending')}</h3>
          {spending.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">{t('common.noResults')}</p>
          ) : (
            <ApexChart type="donut" height={280} series={spending.map((s) => s.amount)} options={donutOptions} />
          )}
        </div>
      </div>

      {/* Recent transactions + crypto market */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-heading">{t('dashboard.recent')}</h3>
            <Link to="/app/transacoes" className="text-xs font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-3 space-y-1">
            {recent.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} showStatus />
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-heading">{t('dashboard.market')}</h3>
            <Link to="/app/investimentos" className="text-xs font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-3 space-y-1">
            {movers.map((a) => (
              <AssetRow key={a.id} asset={a} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
