import { TranslationsDashboard } from '@/components/admin/translations-dashboard';
import { messageCoverage } from '@/lib/message-coverage';

export const metadata = { title: 'Translations' };

export default async function TranslationsPage() {
  return <TranslationsDashboard messages={await messageCoverage()} />;
}
