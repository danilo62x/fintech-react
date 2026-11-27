import { useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'

interface Props {
  data: number[]
  /** sign drives the line color (green up / red down) */
  change: number
  width?: number
  height?: number
}

/** Tiny axis-less area sparkline for asset rows. */
export default function Sparkline({ data, change, width = 96, height = 36 }: Props) {
  const color = change >= 0 ? '#12b76a' : '#f04438'

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'area',
        sparkline: { enabled: true },
        animations: { enabled: false },
      },
      stroke: { curve: 'smooth', width: 2 },
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0, stops: [0, 100] },
      },
      colors: [color],
      tooltip: { enabled: false },
    }),
    [color]
  )

  return (
    <ReactApexChart
      type="area"
      series={[{ data }]}
      options={options}
      width={width}
      height={height}
    />
  )
}
