import IconBase from '@/components/ui/IconBase'
import type { TxCategory } from '@/data/types'

interface Props {
  category: TxCategory
  size?: number
}

const ICON: Record<TxCategory, string> = {
  income: 'arrow-down-left',
  transfer: 'send',
  food: 'coffee',
  shopping: 'shopping-bag',
  transport: 'car',
  housing: 'home',
  health: 'heart',
  leisure: 'bolt',
  investment: 'trending-up',
  crypto: 'bitcoin',
  bills: 'file-invoice',
}

const TONE: Record<TxCategory, string> = {
  income: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  transfer: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
  food: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  shopping: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
  transport: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  housing: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
  health: 'bg-error-50 text-error-600 dark:bg-error-500/15',
  leisure: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  investment: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  crypto: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  bills: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
}

export function categoryIcon(category: TxCategory): string {
  return ICON[category]
}

export default function CategoryIcon({ category, size = 18 }: Props) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONE[category]}`}>
      <IconBase name={ICON[category]} size={size} />
    </span>
  )
}
