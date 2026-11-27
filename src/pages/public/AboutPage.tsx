import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'shield-check', key: 'trust' },
  { icon: 'zap', key: 'speed' },
  { icon: 'heart', key: 'care' },
]

const STATS = ['founded', 'clients', 'volume', 'team']

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-md font-bold text-heading">{t('about.title')}</h1>
        <p className="mt-4 text-muted">{t('about.subtitle')}</p>
      </div>

      <div className="mt-12 surface-card rounded-2xl border p-8 text-body leading-relaxed">
        <p>{t('about.body1')}</p>
        <p className="mt-4">{t('about.body2')}</p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s} className="surface-card rounded-2xl border p-5 text-center">
            <p className="text-2xl font-bold text-brand-500">{t(`about.stats.${s}.value`)}</p>
            <p className="mt-1 text-xs text-muted">{t(`about.stats.${s}.label`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {VALUES.map((v) => (
          <div key={v.key} className="surface-card rounded-2xl border p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={v.icon} size={24} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
