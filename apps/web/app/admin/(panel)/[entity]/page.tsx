'use client';

import { notFound, useParams } from 'next/navigation';
import { EntityList } from '@/components/admin/entity-list';
import { SPECS } from '@/components/admin/specs';

export default function EntityListPage() {
  const { entity } = useParams<{ entity: string }>();
  const spec = SPECS[entity];
  if (!spec) notFound();
  return <EntityList spec={spec} />;
}
