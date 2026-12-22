'use client';

import { notFound, useParams } from 'next/navigation';
import { EntityEditor } from '@/components/admin/entity-editor';
import { SPECS } from '@/components/admin/specs';

export default function EntityEditPage() {
  const { entity, id } = useParams<{ entity: string; id: string }>();
  const spec = SPECS[entity];
  if (!spec) notFound();
  return <EntityEditor key={id} spec={spec} id={id} />;
}
