import { get } from '@/lib/db';
import Results from '@/components/Results';
export const dynamic = 'force-dynamic';
export default async function S({ params }) {
  const s = await get(params.id).catch(() => null);
  if (!s) return <p className="err">Scenario not found.</p>;
  return (<><h2>{s.name}</h2><p>ID: {s.id} · <a href={`/compare?a=${s.id}`}>Compare with another</a></p><Results r={s.result} /></>);
}
