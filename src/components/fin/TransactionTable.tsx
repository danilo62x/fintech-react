import { useMemo } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import CategoryIcon from './CategoryIcon'
import AmountText from './AmountText'
import StatusPill from './StatusPill'
import type { Transaction } from '@/data/types'

interface Props {
  data: Transaction[]
  onRowClick?: (tx: Transaction) => void
}

/** Transactions table built on TanStack Table v8 (sortable, themed). */
export default function TransactionTable({ data, onRowClick }: Props) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<Transaction, any>[]>(
    () => [
      {
        accessorKey: 'description',
        header: t('tx.columns.description'),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <CategoryIcon category={row.original.category} size={16} />
            <div>
              <p className="font-medium text-heading">{row.original.description}</p>
              <p className="text-xs text-muted">{row.original.counterparty}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: t('tx.columns.category'),
        cell: ({ getValue }) => <span className="text-muted">{t(`tx.categories.${getValue() as string}`)}</span>,
      },
      {
        accessorKey: 'method',
        header: t('tx.columns.method'),
        cell: ({ getValue }) => (
          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium uppercase text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {t(`tx.methods.${getValue() as string}`)}
          </span>
        ),
      },
      {
        accessorKey: 'date',
        header: t('tx.columns.date'),
        cell: ({ getValue }) => <span className="text-muted">{formatDate(getValue() as string, i18n.language)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('tx.columns.status'),
        cell: ({ getValue }) => <StatusPill status={getValue() as Transaction['status']} />,
      },
      {
        accessorKey: 'amount',
        header: t('tx.columns.amount'),
        cell: ({ row }) => <AmountText value={row.original.amount} currency={row.original.currency} />,
      },
    ],
    [t, i18n.language]
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="surface-card overflow-hidden rounded-2xl border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-themed">
                {hg.headers.map((header) => (
                  <th key={header.id} className="px-5 py-3 font-medium text-muted">
                    <button
                      type="button"
                      className="flex items-center gap-1 select-none"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{ asc: <IconBase name="arrow-up" size={14} />, desc: <IconBase name="arrow-down" size={14} /> }[
                        header.column.getIsSorted() as string
                      ] ?? null}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-10 text-center text-muted">
                  {t('common.noResults')}
                </td>
              </tr>
            )}
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-5 py-3 text-body">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
