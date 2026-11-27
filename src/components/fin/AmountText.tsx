import { useTranslation } from 'react-i18next'
import { formatSigned } from '@/lib/format'
import type { Currency } from '@/data/types'

interface Props {
  value: number
  currency: Currency
  /** render a +/- sign and green/red color */
  signed?: boolean
  className?: string
}

/** Money amount: green for inflow, red for outflow when `signed`. */
export default function AmountText({ value, currency, signed = true, className = '' }: Props) {
  const { i18n } = useTranslation()
  const color = !signed
    ? 'text-heading'
    : value > 0
      ? 'text-success-600 dark:text-success-500'
      : value < 0
        ? 'text-error-600 dark:text-error-500'
        : 'text-body'
  return <span className={`font-semibold tabular-nums ${color} ${className}`}>{formatSigned(value, currency, i18n.language)}</span>
}
