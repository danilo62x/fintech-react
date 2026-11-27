import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  /** total balance in BRL */
  value: number
  /** optional month net delta % for the trend chip */
  changePercent?: number
}

/** Hero total-balance card with a privacy eye toggle bound to fin-ui. */
export default function BalanceCard({ value, changePercent }: Props) {
  const { t, i18n } = useTranslation()
  const hidden = useUiStore((s) => s.balanceHidden)
  const toggle = useUiStore((s) => s.toggleBalanceHidden)

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 p-6 text-white shadow-theme-lg">
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-12 -left-6 h-36 w-36 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-2 text-sm text-white/80">
          <IconBase name="wallet" size={16} />
          {t('dashboard.totalBalance')}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={t('appNav.toggleBalance')}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          <IconBase name={hidden ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>

      <div className="relative mt-4">
        <p className="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
          {hidden ? '••••••••' : formatCurrency(value, i18n.language, 'BRL')}
        </p>
        {changePercent != null && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">
            <IconBase name={changePercent >= 0 ? 'arrow-up-right' : 'arrow-down-left'} size={12} strokeWidth={2.4} />
            {Math.abs(changePercent).toFixed(1)}% {t('dashboard.thisMonth')}
          </p>
        )}
      </div>

      <div className="relative mt-6 flex flex-wrap gap-2">
        <Link
          to="/app/transferir"
          className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-white/90"
        >
          <IconBase name="send" size={16} /> {t('dashboard.actions.transfer')}
        </Link>
        <Link
          to="/app/contas"
          className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
        >
          <IconBase name="plus" size={16} /> {t('dashboard.actions.deposit')}
        </Link>
      </div>
    </div>
  )
}
