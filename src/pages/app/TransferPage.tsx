import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import PageHeader from '@/components/app/PageHeader'
import TransferWizard from '@/components/fin/TransferWizard'

export default function TransferPage() {
  const { t } = useTranslation()
  usePageTitle(t('transfer.title'))

  return (
    <>
      <PageHeader
        title={t('transfer.title')}
        subtitle={t('transfer.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('transfer.title') }]}
      />
      <TransferWizard />
    </>
  )
}
