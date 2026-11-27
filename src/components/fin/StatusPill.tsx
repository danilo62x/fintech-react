import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { TxStatus } from '@/data/types'

const MAP: Record<TxStatus, { color: 'success' | 'warning' | 'error'; icon: string }> = {
  completed: { color: 'success', icon: 'check' },
  pending: { color: 'warning', icon: 'clock' },
  failed: { color: 'error', icon: 'x' },
}

export default function StatusPill({ status }: { status: TxStatus }) {
  const { t } = useTranslation()
  const cfg = MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`tx.statuses.${status}`)}
    </Badge>
  )
}
