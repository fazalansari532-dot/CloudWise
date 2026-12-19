import { neon } from '@neondatabase/serverless';
const sql = () => neon(process.env.DATABASE_URL);
export async function init() {
  await sql()`CREATE TABLE IF NOT EXISTS scenarios (id TEXT PRIMARY KEY, name TEXT, workload JSONB, result JSONB, created TIMESTAMPTZ DEFAULT now())`;
}
export async function save(name, workload, result) {
  await init();
  const id = Math.random().toString(36).slice(2, 10);
  await sql()`INSERT INTO scenarios (id,name,workload,result) VALUES (${id},${name},${JSON.stringify(workload)},${JSON.stringify(result)})`;
  return id;
}
export async function get(id) {
  await init();
  const r = await sql()`SELECT id,name,workload,result FROM scenarios WHERE id=${id}`;
  return r[0] || null;
}
export async function list() {
  await init();
  return sql()`SELECT id,name,created FROM scenarios ORDER BY created DESC LIMIT 50`;
}
