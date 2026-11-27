import { useTranslation } from 'react-i18next'
import ApexChart from '@/components/ui/ApexChart'
import { formatCurrency } from '@/lib/format'
import type { AllocationSlice } from '@/data/query'

interface Props {
  allocation: AllocationSlice[]
  total: number
  height?: number
}

const PALETTE = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#6ce9a6', '#fdb022']

/** Portfolio allocation donut (Apex). */
export default function PortfolioDonut({ allocation, total, height = 280 }: Props) {
  const { t, i18n } = useTranslation()

  return (
    <ApexChart
      type="donut"
      height={height}
      series={allocation.map((a) => a.value)}
      options={{
        labels: allocation.map((a) => a.label),
        colors: PALETTE,
        legend: { position: 'bottom' },
        stroke: { width: 0 },
        dataLabels: { enabled: false },
        plotOptions: {
          pie: {
            donut: {
              size: '70%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: t('invest.portfolio.total'),
                  formatter: () => formatCurrency(total, i18n.language, 'BRL'),
                },
              },
            },
          },
        },
        tooltip: { y: { formatter: (v: number) => formatCurrency(v, i18n.language, 'BRL') } },
      }}
    />
  )
}
