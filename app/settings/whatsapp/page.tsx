import WhatsAppDashboard from '@/src/modules/whatsapp/components/WhatsAppDashboard';
import DashboardShell from '@/components/DashboardShell';

export const metadata = {
  title: 'WhatsApp Settings | CallingGen',
  description: 'Manage your WhatsApp connection for CallingGen',
};

export default function WhatsAppSettingsPage() {
  return (
    <DashboardShell title="WhatsApp Settings">
      <div className="p-8">
        <WhatsAppDashboard />
      </div>
    </DashboardShell>
  );
}
