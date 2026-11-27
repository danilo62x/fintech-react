import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBankStore } from '@/stores/bank'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import StepIndicator from './StepIndicator'
import type { Transaction, TransferType } from '@/data/types'

const TYPES: { id: TransferType; icon: string }[] = [
  { id: 'pix', icon: 'pix' },
  { id: 'ted', icon: 'bank' },
  { id: 'boleto', icon: 'file-invoice' },
  { id: 'crypto', icon: 'bitcoin' },
]

export default function TransferWizard() {
  const { t, i18n } = useTranslation()
  const draft = useBankStore((s) => s.draft)
  const accounts = useBankStore((s) => s.accounts)
  const beneficiaries = useBankStore((s) => s.beneficiaries)
  const setDraft = useBankStore((s) => s.setDraft)
  const resetDraft = useBankStore((s) => s.resetDraft)
  const confirmTransfer = useBankStore((s) => s.confirmTransfer)
  const transactions = useBankStore((s) => s.transactions)
  const lastReceiptId = useBankStore((s) => s.lastReceiptId)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const [password, setPassword] = useState('')

  const steps = [t('transfer.steps.type'), t('transfer.steps.destination'), t('transfer.steps.amount'), t('transfer.steps.review')]
  const fromAccount = accounts.find((a) => a.id === draft.fromAccountId)
  const beneficiary = beneficiaries.find((b) => b.id === draft.beneficiaryId)
  const receipt: Transaction | undefined = transactions.find((tx) => tx.id === lastReceiptId)

  // ---- receipt view ----
  if (receipt) {
    return (
      <div className="surface-card mx-auto max-w-lg rounded-2xl border p-8 text-center shadow-theme-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="check-circle" size={32} />
        </span>
        <h3 className="mt-5 text-xl font-bold text-heading">{t('transfer.receipt.title')}</h3>
        <p className="mt-1 text-sm text-muted">{t('transfer.receipt.subtitle')}</p>

        <dl className="mt-6 space-y-3 rounded-xl border border-dashed border-themed p-5 text-left text-sm">
          <Row label={t('transfer.receipt.amount')} value={formatCurrency(Math.abs(receipt.amount), i18n.language, 'BRL')} strong />
          <Row label={t('transfer.receipt.to')} value={receipt.counterparty} />
          <Row label={t('transfer.receipt.method')} value={t(`tx.methods.${receipt.method}`)} />
          <Row label={t('transfer.receipt.date')} value={formatDateTime(receipt.date, i18n.language)} />
          <Row label={t('transfer.receipt.id')} value={receipt.id} />
        </dl>

        <button
          type="button"
          onClick={resetDraft}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} /> {t('transfer.receipt.new')}
        </button>
      </div>
    )
  }

  const canNext = () => {
    if (draft.step === 0) return draft.type !== null
    if (draft.step === 1) return Boolean(draft.beneficiaryId || draft.manualKey.trim())
    if (draft.step === 2) return draft.amount > 0 && !!fromAccount && draft.amount <= fromAccount.balance
    return true
  }

  const next = () => setDraft({ step: Math.min(draft.step + 1, 3) })
  const back = () => setDraft({ step: Math.max(draft.step - 1, 0) })

  const handleConfirm = () => {
    if (!password) {
      notifyError(t('transfer.review.passwordRequired'))
      return
    }
    const tx = confirmTransfer()
    if (tx) {
      setPassword('')
      notify(t('transfer.review.success'))
    } else {
      notifyError(t('transfer.review.failed'))
    }
  }

  return (
    <div className="surface-card mx-auto max-w-2xl rounded-2xl border p-6 shadow-theme-sm md:p-8">
      <StepIndicator steps={steps} current={draft.step} />

      <div className="mt-8 min-h-[260px]">
        {/* Step 0 — type */}
        {draft.step === 0 && (
          <div>
            <h3 className="mb-4 text-base font-semibold text-heading">{t('transfer.steps.type')}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TYPES.map((tp) => {
                const active = draft.type === tp.id
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => setDraft({ type: tp.id, beneficiaryId: null, manualKey: '', asset: tp.id === 'crypto' ? 'BTC' : null })}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
                      active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
                    }`}
                  >
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full ${active ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'}`}>
                      <IconBase name={tp.icon} size={20} />
                    </span>
                    <span className={`text-sm font-medium ${active ? 'text-brand-600 dark:text-brand-400' : 'text-body'}`}>
                      {t(`transfer.types.${tp.id}`)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 1 — destination */}
        {draft.step === 1 && (
          <div>
            <h3 className="mb-4 text-base font-semibold text-heading">{t('transfer.steps.destination')}</h3>
            <div className="space-y-2">
              {beneficiaries
                .filter((b) => (draft.type === 'crypto' ? b.kind === 'crypto' : b.kind !== 'crypto'))
                .map((b) => {
                  const active = draft.beneficiaryId === b.id
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setDraft({ beneficiaryId: b.id, manualKey: '' })}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
                      }`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15">
                        <IconBase name={b.kind === 'crypto' ? 'bitcoin' : b.kind === 'pix' ? 'pix' : 'bank'} size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{b.name}</p>
                        <p className="truncate text-xs text-muted">{b.bank} · {b.key}</p>
                      </div>
                      {active && <IconBase name="check" size={18} className="text-brand-500" />}
                    </button>
                  )
                })}
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('transfer.destination.manual')}</label>
              <input
                value={draft.manualKey}
                onChange={(e) => setDraft({ manualKey: e.target.value, beneficiaryId: null })}
                placeholder={draft.type === 'crypto' ? t('transfer.destination.walletPlaceholder') : t('transfer.destination.keyPlaceholder')}
                className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
            </div>
          </div>
        )}

        {/* Step 2 — amount + description */}
        {draft.step === 2 && (
          <div>
            <h3 className="mb-4 text-base font-semibold text-heading">{t('transfer.steps.amount')}</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading">{t('transfer.amount.from')}</label>
                <select
                  value={draft.fromAccountId}
                  onChange={(e) => setDraft({ fromAccountId: e.target.value })}
                  className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
                >
                  {accounts.filter((a) => a.type !== 'crypto').map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} — {formatCurrency(a.balance, i18n.language, a.currency === 'USD' ? 'USD' : 'BRL')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading">{t('transfer.amount.value')}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={draft.amount || ''}
                    onChange={(e) => setDraft({ amount: Number(e.target.value) })}
                    placeholder="0,00"
                    className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading"
                  />
                </div>
                {fromAccount && draft.amount > fromAccount.balance && (
                  <p className="mt-1 text-xs text-error-500">{t('transfer.amount.insufficient')}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading">{t('transfer.amount.description')}</label>
                <input
                  value={draft.description}
                  onChange={(e) => setDraft({ description: e.target.value })}
                  placeholder={t('transfer.amount.descriptionPlaceholder')}
                  className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — review + confirm */}
        {draft.step === 3 && (
          <div>
            <h3 className="mb-4 text-base font-semibold text-heading">{t('transfer.steps.review')}</h3>
            <dl className="space-y-3 rounded-xl border border-themed p-5 text-sm">
              <Row label={t('transfer.review.type')} value={t(`transfer.types.${draft.type}`)} />
              <Row label={t('transfer.review.to')} value={beneficiary?.name || draft.manualKey || '—'} />
              <Row label={t('transfer.review.from')} value={fromAccount?.name || '—'} />
              <Row label={t('transfer.review.amount')} value={formatCurrency(draft.amount, i18n.language, 'BRL')} strong />
              {draft.description && <Row label={t('transfer.review.description')} value={draft.description} />}
            </dl>
            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('transfer.review.password')}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
              <p className="mt-1 text-xs text-muted">{t('transfer.review.passwordHint')}</p>
            </div>
          </div>
        )}
      </div>

      {/* nav */}
      <div className="mt-6 flex items-center justify-between border-t border-themed pt-5">
        <button
          type="button"
          onClick={back}
          disabled={draft.step === 0}
          className="flex h-11 items-center gap-1.5 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
        >
          <IconBase name="chevron-left" size={16} /> {t('common.back')}
        </button>

        {draft.step < 3 ? (
          <button
            type="button"
            onClick={next}
            disabled={!canNext()}
            className="flex h-11 items-center gap-1.5 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
          >
            {t('common.next')} <IconBase name="chevron-right" size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleConfirm}
            className="flex h-11 items-center gap-1.5 rounded-lg bg-success-500 px-5 text-sm font-medium text-white transition hover:bg-success-600"
          >
            <IconBase name="check" size={16} /> {t('transfer.review.confirm')}
          </button>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right ${strong ? 'text-base font-bold text-heading' : 'font-medium text-body'}`}>{value}</dd>
    </div>
  )
}
