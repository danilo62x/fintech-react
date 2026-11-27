import { useTranslation } from 'react-i18next'
import { useUiStore } from '@/stores/ui'
import { formatAmount, maskTail } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { Account } from '@/data/types'

interface Props {
  account: Account
  /** override balance (e.g. crypto wallet value computed from holdings) */
  balance?: number
  onClick?: () => void
}

const TYPE_ICON: Record<Account['type'], string> = {
  checking: 'bank',
  savings: 'coins',
  crypto: 'bitcoin',
}

export default function AccountCard({ account, balance, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const hidden = useUiStore((s) => s.balanceHidden)
  const value = balance ?? account.balance

  return (
    <button
      type="button"
      onClick={onClick}
      className="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left shadow-theme-sm transition hover:shadow-theme-md"
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ backgroundColor: account.color }}
      >
        <IconBase name={TYPE_ICON[account.type]} size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-heading">{account.name}</p>
        <p className="truncate text-xs text-muted">
          {t(`accounts.types.${account.type}`)} · {maskTail(account.number)}
        </p>
      </div>
      <div className="text-right">
        <p className="font-bold tabular-nums text-heading">
          {hidden ? '••••' : formatAmount(value, account.currency, i18n.language)}
        </p>
      </div>
    </button>
  )
}
