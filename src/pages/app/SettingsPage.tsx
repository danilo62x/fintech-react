import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'

const inputClass = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [twoFA, setTwoFA] = useState(true)
  const [notif, setNotif] = useState({ email: true, push: true, transactions: true, marketing: false })
  const [limits, setLimits] = useState({ pixDay: 5000, cardDay: 3000, withdrawDay: 2000 })

  const profileTab = (
    <form
      className="max-w-lg space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        updateProfile({ name, email })
        notify(t('settings.profile.saved'))
      }}
    >
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-xl font-bold text-white">
          {name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')}
        </span>
        <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm text-body">{t('settings.profile.changePhoto')}</button>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.name')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.email')}</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.document')}</label>
        <input value={user?.document || ''} disabled className={`${inputClass} opacity-60`} />
      </div>
      <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{t('settings.profile.save')}</button>
    </form>
  )

  const securityTab = (
    <div className="max-w-lg space-y-6">
      <div className="surface-card flex items-center justify-between rounded-xl border p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"><IconBase name="shield-check" size={20} /></span>
          <div>
            <p className="text-sm font-medium text-heading">{t('settings.security.twoFA')}</p>
            <p className="text-xs text-muted">{t('settings.security.twoFADesc')}</p>
          </div>
        </div>
        <SwitchToggle checked={twoFA} onChange={(v) => { setTwoFA(v); notify(t('settings.saved')) }} />
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => { e.preventDefault(); notify(t('settings.security.passwordUpdated')) }}
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.security.current')}</label>
          <input type="password" className={inputClass} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.security.new')}</label>
          <input type="password" className={inputClass} />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{t('settings.security.update')}</button>
      </form>
    </div>
  )

  const notifTab = (
    <div className="max-w-lg space-y-3">
      {(['email', 'push', 'transactions', 'marketing'] as const).map((k) => (
        <div key={k} className="surface-card flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
            <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
          </div>
          <SwitchToggle checked={notif[k]} onChange={(v) => { setNotif((n) => ({ ...n, [k]: v })); notify(t('settings.saved')) }} />
        </div>
      ))}
    </div>
  )

  const limitsTab = (
    <div className="max-w-lg space-y-5">
      {(['pixDay', 'cardDay', 'withdrawDay'] as const).map((k) => (
        <div key={k}>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium text-heading">{t(`settings.limits.${k}`)}</label>
            <span className="text-sm font-semibold tabular-nums text-brand-600">R$ {limits[k].toLocaleString('pt-BR')}</span>
          </div>
          <input
            type="range"
            min={0}
            max={10000}
            step={500}
            value={limits[k]}
            onChange={(e) => setLimits((l) => ({ ...l, [k]: Number(e.target.value) }))}
            className="w-full"
          />
        </div>
      ))}
      <button type="button" onClick={() => notify(t('settings.saved'))} className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{t('common.save')}</button>
    </div>
  )

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]}
      />
      <div className="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <Tabs
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profileTab },
            { label: t('settings.tabs.security'), icon: 'shield', content: securityTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifTab },
            { label: t('settings.tabs.limits'), icon: 'sliders', content: limitsTab },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
    </>
  )
}
