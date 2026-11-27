import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBankStore } from '@/stores/bank'
import { useInvestStore } from '@/stores/invest'
import { useUiStore } from '@/stores/ui'
import { portfolioValue, sortByDateDesc } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import AccountCard from '@/components/fin/AccountCard'
import TransactionRow from '@/components/fin/TransactionRow'
import IconBase from '@/components/ui/IconBase'
import type { Account } from '@/data/types'

type Op = 'deposit' | 'withdraw'

export default function AccountsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('accounts.title'))
  const accounts = useBankStore((s) => s.accounts)
  const transactions = useBankStore((s) => s.transactions)
  const deposit = useBankStore((s) => s.deposit)
  const withdraw = useBankStore((s) => s.withdraw)
  const holdings = useInvestStore((s) => s.holdings)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const cryptoVal = portfolioValue(holdings)
  const [selected, setSelected] = useState<Account | null>(null)
  const [op, setOp] = useState<Op>('deposit')
  const [amount, setAmount] = useState('')

  const accountTx = useMemo(
    () => (selected ? sortByDateDesc(transactions.filter((tx) => tx.accountId === selected.id)).slice(0, 8) : []),
    [selected, transactions]
  )

  const openModal = (acc: Account, operation: Op) => {
    setSelected(acc)
    setOp(operation)
    setAmount('')
  }

  const submit = () => {
    if (!selected) return
    const value = Number(amount)
    if (value <= 0) {
      notifyError(t('accounts.invalidAmount'))
      return
    }
    if (op === 'deposit') {
      deposit(selected.id, value, t('accounts.depositDesc'))
      notify(t('accounts.deposited'))
    } else {
      const ok = withdraw(selected.id, value, t('accounts.withdrawDesc'))
      if (!ok) {
        notifyError(t('accounts.insufficient'))
        return
      }
      notify(t('accounts.withdrawn'))
    }
    setSelected(null)
  }

  return (
    <>
      <PageHeader
        title={t('accounts.title')}
        subtitle={t('accounts.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('accounts.title') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.map((acc) => {
          const balance = acc.type === 'crypto' ? cryptoVal : acc.balance
          return (
            <div key={acc.id} className="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <AccountCard account={acc} balance={balance} />
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openModal(acc, 'deposit')}
                  className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  <IconBase name="plus" size={15} /> {t('accounts.deposit')}
                </button>
                <button
                  type="button"
                  onClick={() => openModal(acc, 'withdraw')}
                  disabled={acc.type === 'crypto'}
                  className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
                >
                  <IconBase name="minus" size={15} /> {t('accounts.withdraw')}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <ModalBase
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={op === 'deposit' ? t('accounts.depositTitle') : t('accounts.withdrawTitle')}
        subtitle={selected?.name}
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={submit} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('common.confirm')}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('accounts.amount')}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading"
              />
            </div>
            {selected && (
              <p className="mt-1.5 text-xs text-muted">
                {t('accounts.currentBalance')}: {formatCurrency(selected.balance, i18n.language, selected.currency === 'USD' ? 'USD' : 'BRL')}
              </p>
            )}
          </div>

          {accountTx.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted">{t('accounts.statement')}</p>
              <div className="max-h-52 space-y-1 overflow-y-auto">
                {accountTx.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))}
              </div>
            </div>
          )}
        </div>
      </ModalBase>
    </>
  )
}
