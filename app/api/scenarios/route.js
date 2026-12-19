import { estimate } from '@/lib/engine';
import * as db from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  try {
    const { name, workload } = await req.json();
    const id = await db.save(name || 'Untitled', workload, estimate(workload));
    return Response.json({ id, url: `/scenario/${id}` }, { status: 201 });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id');
  try {
    if (!id) return Response.json(await db.list());
    const s = await db.get(id);
    return s ? Response.json(s) : Response.json({ error: 'not found' }, { status: 404 });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
