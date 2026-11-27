import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const PLANS = [
  { key: 'free', features: ['f1', 'f2', 'f3'], popular: false },
  { key: 'plus', features: ['f1', 'f2', 'f3', 'f4', 'f5'], popular: true },
  { key: 'black', features: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'], popular: false },
]

const FAQS = ['q1', 'q2', 'q3', 'q4']

export default function PricingPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.pricing'))
  const [open, setOpen] = useState<string | null>('q1')

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-md font-bold text-heading">{t('pricing.title')}</h1>
        <p className="mt-4 text-muted">{t('pricing.subtitle')}</p>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.key}
            className={`relative rounded-2xl border p-7 ${
              p.popular ? 'border-brand-500 shadow-theme-lg' : 'border-themed surface-card'
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-7 rounded-full bg-brand-500 px-3 py-0.5 text-xs font-medium text-white">
                {t('pricing.popular')}
              </span>
            )}
            <h3 className="text-lg font-bold text-heading">{t(`pricing.plans.${p.key}.name`)}</h3>
            <p className="mt-1 text-sm text-muted">{t(`pricing.plans.${p.key}.tagline`)}</p>
            <p className="mt-5 text-4xl font-bold text-heading">{t(`pricing.plans.${p.key}.price`)}</p>
            <p className="mt-1 text-sm text-muted">{t(`pricing.plans.${p.key}.period`)}</p>
            <ul className="mt-6 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-body">
                  <IconBase name="check-circle" size={16} className="text-success-500" />
                  {t(`pricing.plans.${p.key}.${f}`)}
                </li>
              ))}
            </ul>
            <Link
              to="/registro"
              className={`mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-medium transition ${
                p.popular ? 'bg-brand-500 text-white hover:bg-brand-600' : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t('pricing.choose')}
            </Link>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="mx-auto mt-20 max-w-3xl">
        <h2 className="text-center text-title-sm font-bold text-heading">{t('pricing.faqTitle')}</h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((q) => {
            const isOpen = open === q
            return (
              <div key={q} className="surface-card overflow-hidden rounded-xl border">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : q)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-medium text-heading">{t(`pricing.faq.${q}.q`)}</span>
                  <IconBase name="chevron-down" size={18} className={`text-muted transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <p className="border-t border-themed px-5 py-4 text-sm text-muted">{t(`pricing.faq.${q}.a`)}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
