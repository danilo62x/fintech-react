import IconBase from '@/components/ui/IconBase'

interface Props {
  steps: string[]
  /** zero-based current step */
  current: number
}

/** Horizontal stepper for the transfer wizard. */
export default function StepIndicator({ steps, current }: Props) {
  return (
    <ol className="flex items-center">
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        const isLast = i === steps.length - 1
        return (
          <li key={label} className={`flex items-center ${isLast ? '' : 'flex-1'}`}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition ${
                  done
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : active
                      ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                      : 'border-themed text-muted'
                }`}
              >
                {done ? <IconBase name="check" size={16} /> : i + 1}
              </span>
              <span className={`hidden text-xs font-medium sm:block ${active || done ? 'text-heading' : 'text-muted'}`}>
                {label}
              </span>
            </div>
            {!isLast && <span className={`mx-2 h-0.5 flex-1 ${done ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </li>
        )
      })}
    </ol>
  )
}
