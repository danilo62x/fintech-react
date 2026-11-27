import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBankStore } from '@/stores/bank'
import { useUiStore } from '@/stores/ui'
import { sortByDateDesc } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import CreditCardVisual from '@/components/fin/CreditCardVisual'
import TransactionRow from '@/components/fin/TransactionRow'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'

export default function CardsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('cards.title'))
  const cards = useBankStore((s) => s.cards)
  const accounts = useBankStore((s) => s.accounts)
  const transactions = useBankStore((s) => s.transactions)
  const toggleCardLock = useBankStore((s) => s.toggleCardLock)
  const createVirtualCard = useBankStore((s) => s.createVirtualCard)
  const notify = useUiStore((s) => s.notifySuccess)

  const [activeId, setActiveId] = useState(cards[0]?.id ?? '')
  const [createOpen, setCreateOpen] = useState(false)
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')

  const active = cards.find((c) => c.id === activeId) ?? cards[0]
  const cardTx = useMemo(
    () =>
      active
        ? sortByDateDesc(transactions.filter((tx) => tx.method === 'card' && tx.accountId === active.accountId)).slice(0, 8)
        : [],
    [active, transactions]
  )

  const handleCreate = () => {
    createVirtualCard(accountId)
    setCreateOpen(false)
    notify(t('cards.created'))
  }

  if (!active) return null

  return (
    <>
      <PageHeader
        title={t('cards.title')}
        subtitle={t('cards.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('cards.title') }]}
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('cards.createVirtual')}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Card list */}
        <div className="space-y-3">
          {cards.map((card) => (
            <button key={card.id} type="button" onClick={() => setActiveId(card.id)} className={`block w-full rounded-2xl transition ${card.id === activeId ? 'ring-2 ring-brand-500' : 'opacity-90 hover:opacity-100'}`}>
              <CreditCardVisual card={card} compact />
            </button>
          ))}
        </div>

        {/* Active card detail */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <p className="text-sm text-muted">{t('cards.invoice')}</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-heading">{formatCurrency(active.invoice, i18n.language, 'BRL')}</p>
            </div>
            <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <p className="text-sm text-muted">{t('cards.limit')}</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-heading">{formatCurrency(active.limit, i18n.language, 'BRL')}</p>
            </div>
            <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <p className="text-sm text-muted">{t('cards.available')}</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-heading">{formatCurrency(active.limit - active.invoice, i18n.language, 'BRL')}</p>
            </div>
          </div>

          <div className="surface-card flex items-center justify-between rounded-2xl border p-5 shadow-theme-sm">
            <div>
              <p className="text-sm font-medium text-heading">{t('cards.status')}</p>
              <p className="text-xs text-muted">{active.status === 'active' ? t('cards.statusActive') : t('cards.statusLocked')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleCardLock(active.id)
                notify(active.status === 'active' ? t('cards.lockedToast') : t('cards.unlockedToast'))
              }}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
                active.status === 'active'
                  ? 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                  : 'bg-success-500 text-white hover:bg-success-600'
              }`}
            >
              <IconBase name={active.status === 'active' ? 'lock' : 'check'} size={16} />
              {active.status === 'active' ? t('cards.lock') : t('cards.unlock')}
            </button>
          </div>

          <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 className="text-sm font-semibold text-heading">{t('cards.transactions')}</h3>
            <div className="mt-3 space-y-1">
              {cardTx.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">{t('common.noResults')}</p>
              ) : (
                cardTx.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
              )}
            </div>
          </div>
        </div>
      </div>

      <ModalBase
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('cards.createVirtual')}
        subtitle={t('cards.createSubtitle')}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm text-body">{t('common.cancel')}</button>
            <button type="button" onClick={handleCreate} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{t('common.confirm')}</button>
          </>
        )}
      >
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('cards.linkedAccount')}</label>
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body">
          {accounts.filter((a) => a.type !== 'crypto').map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </ModalBase>
    </>
  )
}
