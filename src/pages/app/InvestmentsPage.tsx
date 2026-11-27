import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInvestStore } from '@/stores/invest'
import { useUiStore } from '@/stores/ui'
import {
  portfolioStats,
  portfolioAllocation,
  holdingValue,
  holdingPnlPercent,
} from '@/data/query'
import { formatCurrency, formatPercent, formatCrypto, deltaColor } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/fin/KpiCard'
import PortfolioDonut from '@/components/fin/PortfolioDonut'
import MarketTable from '@/components/fin/MarketTable'
import Tabs from '@/components/ui/Tabs'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import type { Currency, Holding, MarketAsset } from '@/data/types'

type Trade = { kind: 'buy'; asset: MarketAsset } | { kind: 'sell'; holding: Holding }

export default function InvestmentsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('invest.title'))
  const lang = i18n.language
  const holdings = useInvestStore((s) => s.holdings)
  const market = useInvestStore((s) => s.market)
  const buy = useInvestStore((s) => s.buy)
  const sell = useInvestStore((s) => s.sell)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const stats = portfolioStats(holdings)
  const allocation = useMemo(() => portfolioAllocation(holdings), [holdings])

  const [trade, setTrade] = useState<Trade | null>(null)
  const [input, setInput] = useState('')
  const [tab, setTab] = useState(0)

  const submitTrade = () => {
    const val = Number(input)
    if (val <= 0) {
      notifyError(t('invest.invalidAmount'))
      return
    }
    if (trade?.kind === 'buy') {
      buy(trade.asset.id, val)
      notify(t('invest.bought', { symbol: trade.asset.symbol }))
    } else if (trade?.kind === 'sell') {
      const ok = sell(trade.holding.id, val)
      if (!ok) {
        notifyError(t('invest.invalidQty'))
        return
      }
      notify(t('invest.sold', { symbol: trade.holding.symbol }))
    }
    setTrade(null)
    setInput('')
  }

  const portfolioTab = (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="text-sm font-semibold text-heading">{t('invest.portfolio.allocation')}</h3>
          <div className="mt-3">
            <PortfolioDonut allocation={allocation} total={stats.value} />
          </div>
        </div>

        <div className="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="px-5 py-3 font-medium">{t('invest.holdings.asset')}</th>
                  <th className="px-5 py-3 font-medium">{t('invest.holdings.qty')}</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">{t('invest.holdings.price')}</th>
                  <th className="px-5 py-3 font-medium">{t('invest.holdings.value')}</th>
                  <th className="px-5 py-3 font-medium">{t('invest.holdings.pnl')}</th>
                  <th className="px-5 py-3 text-right font-medium">{t('invest.market.action')}</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const pnl = holdingPnlPercent(h)
                  return (
                    <tr key={h.id} className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15">
                            <IconBase name={h.assetClass === 'crypto' ? 'bitcoin' : h.assetClass === 'fund' ? 'pie-chart' : 'bar-chart'} size={16} />
                          </span>
                          <div>
                            <p className="font-semibold text-heading">{h.symbol}</p>
                            <p className="text-xs text-muted">{h.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 tabular-nums text-body">{h.quantity}</td>
                      <td className="hidden px-5 py-3 tabular-nums text-body sm:table-cell">{formatCurrency(h.price, lang, 'BRL')}</td>
                      <td className="px-5 py-3 font-medium tabular-nums text-heading">{formatCurrency(holdingValue(h), lang, 'BRL')}</td>
                      <td className={`px-5 py-3 font-medium tabular-nums ${deltaColor(pnl)}`}>{formatPercent(pnl, lang)}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => { setTrade({ kind: 'sell', holding: h }); setInput('') }}
                          className="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                          {t('invest.sell')}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )

  const marketTab = (
    <MarketTable assets={market} onBuy={(asset) => { setTrade({ kind: 'buy', asset }); setInput('') }} />
  )

  return (
    <>
      <PageHeader
        title={t('invest.title')}
        subtitle={t('invest.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('invest.title') }]}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <KpiCard title={t('invest.kpis.value')} value={formatCurrency(stats.value, lang, 'BRL')} icon="wallet" accent="brand" />
        <KpiCard title={t('invest.kpis.invested')} value={formatCurrency(stats.cost, lang, 'BRL')} icon="coins" accent="info" />
        <KpiCard
          title={t('invest.kpis.pnl')}
          value={formatCurrency(stats.pnl, lang, 'BRL')}
          icon={stats.pnl >= 0 ? 'trending-up' : 'trending-down'}
          accent={stats.pnl >= 0 ? 'success' : 'error'}
          trend={stats.pnl >= 0 ? 'up' : 'down'}
          trendValue={formatPercent(stats.pnlPercent, lang)}
        />
      </div>

      <Tabs
        tabs={[
          { label: t('invest.tabs.portfolio'), icon: 'pie-chart', content: portfolioTab },
          { label: t('invest.tabs.market'), icon: 'bitcoin', content: marketTab },
        ]}
        value={tab}
        onChange={setTab}
      />

      <ModalBase
        open={trade !== null}
        onClose={() => setTrade(null)}
        title={trade?.kind === 'buy' ? t('invest.buyTitle', { symbol: trade.asset.symbol }) : trade ? t('invest.sellTitle', { symbol: trade.holding.symbol }) : ''}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm text-body">{t('common.cancel')}</button>
            <button type="button" onClick={submitTrade} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{t('common.confirm')}</button>
          </>
        )}
      >
        {trade?.kind === 'buy' && (
          <div className="space-y-3">
            <p className="text-sm text-muted">{t('invest.price')}: {formatCurrency(trade.asset.price, lang, 'BRL')}</p>
            <label className="block text-sm font-medium text-heading">{t('invest.buyAmount')}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
              <input type="number" min={0} value={input} onChange={(e) => setInput(e.target.value)} placeholder="0,00" className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading" />
            </div>
            {Number(input) > 0 && (
              <p className="text-xs text-muted">≈ {formatCrypto(Number(input) / trade.asset.price, trade.asset.symbol as Currency, lang)}</p>
            )}
          </div>
        )}
        {trade?.kind === 'sell' && (
          <div className="space-y-3">
            <p className="text-sm text-muted">{t('invest.available')}: {trade.holding.quantity} {trade.holding.symbol}</p>
            <label className="block text-sm font-medium text-heading">{t('invest.sellQty')}</label>
            <input type="number" min={0} step="any" value={input} onChange={(e) => setInput(e.target.value)} placeholder="0" className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-lg font-semibold tabular-nums text-heading" />
            {Number(input) > 0 && (
              <p className="text-xs text-muted">≈ {formatCurrency(Number(input) * trade.holding.price, lang, 'BRL')}</p>
            )}
          </div>
        )}
      </ModalBase>
    </>
  )
}
