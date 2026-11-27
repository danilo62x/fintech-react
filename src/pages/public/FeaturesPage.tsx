import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const FEATURES = [
  { icon: 'bank', key: 'account' },
  { icon: 'credit-card', key: 'card' },
  { icon: 'pix', key: 'pix' },
  { icon: 'bitcoin', key: 'crypto' },
  { icon: 'trending-up', key: 'invest' },
  { icon: 'shield-check', key: 'security' },
  { icon: 'smartphone', key: 'mobile' },
  { icon: 'globe', key: 'global' },
  { icon: 'qr', key: 'pay' },
]

export default function FeaturesPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.features'))

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-md font-bold text-heading">{t('features.title')}</h1>
        <p className="mt-4 text-muted">{t('features.subtitle')}</p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.key} className="surface-card rounded-2xl border p-6 shadow-theme-sm transition hover:shadow-theme-md">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={f.icon} size={24} />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-heading">{t(`landing.features.items.${f.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`landing.features.items.${f.key}.desc`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 flex justify-center">
        <Link to="/registro" className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-7 text-sm font-semibold text-white transition hover:bg-brand-600">
          <IconBase name="wallet" size={18} /> {t('landing.hero.ctaPrimary')}
        </Link>
      </div>
    </section>
  )
}
