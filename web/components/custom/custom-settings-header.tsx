import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPageHeader from '@/components/custom/custom-page-header';

const SETTINGS_TABS = [
  { id: 'reminders', label: 'Renewal reminders', href: '/settings/reminders' },
  { id: 'messenger', label: 'Facebook Messenger', href: '/settings/messenger' },
] as const;

type CustomSettingsHeaderProps = {
  activeTab: (typeof SETTINGS_TABS)[number]['id'];
};

const CustomSettingsHeader = ({ activeTab }: CustomSettingsHeaderProps) => (
  <>
    <CustomPageHeader title="Settings" description="Reminders and connected apps. Only the Admin sees this." />
    <CustomLinkTabs
      label="Settings"
      tabs={SETTINGS_TABS.map(({ id, label, href }) => ({ label, href, isActive: id === activeTab }))}
    />
  </>
);

export default CustomSettingsHeader;
