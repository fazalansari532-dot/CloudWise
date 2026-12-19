'use client';
import { useState } from 'react';
import { TEMPLATES } from '@/lib/config';
import Results from '@/components/Results';
export default function Home() {
  const [f, setF] = useState({ name: '', users: 500, storageGb: 100, dataOutGb: 50, osControl: false, onCampus: false, curve: TEMPLATES['College ERP'].join(',') });
  const [res, setRes] = useState(null), [err, setErr] = useState('');
  const set = (k, v) => setF({ ...f, [k]: v });
  const workload = () => ({ users: +f.users, storageGb: +f.storageGb, dataOutGb: +f.dataOutGb, osControl: f.osControl, onCampus: f.onCampus, curve: f.curve.split(',').map((x) => +x.trim()) });
  const post = async (url, body) => { const r = await fetch(url, { method: 'POST', body: JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; };
  const run = async () => { setErr(''); try { setRes(await post('/api/estimate', workload())); } catch (e) { setErr(e.message); setRes(null); } };
  const save = async () => { try { const j = await post('/api/scenarios', { name: f.name, workload: workload() }); location.href = j.url; } catch (e) { setErr('Save failed: ' + e.message); } };
  return (<>
    <div className="card"><h2>Workload</h2>
      <label>Scenario name<input value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
      <label>Users<input type="number" min="0" value={f.users} onChange={(e) => set('users', e.target.value)} /></label>
      <label>Storage (GB)<input type="number" min="0" value={f.storageGb} onChange={(e) => set('storageGb', e.target.value)} /></label>
      <label>Data out (GB/month)<input type="number" min="0" value={f.dataOutGb} onChange={(e) => set('dataOutGb', e.target.value)} /></label>
      <label>Template<select onChange={(e) => e.target.value && set('curve', TEMPLATES[e.target.value].join(','))}><option value="">-- choose --</option>{Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}</select></label>
      <label>24-hour traffic curve (req/s, comma separated)<textarea rows="2" value={f.curve} onChange={(e) => set('curve', e.target.value)} /></label>
      <label><input type="checkbox" style={{ width: 'auto' }} checked={f.osControl} onChange={(e) => set('osControl', e.target.checked)} /> OS-level control needed</label><br />
      <label><input type="checkbox" style={{ width: 'auto' }} checked={f.onCampus} onChange={(e) => set('onCampus', e.target.checked)} /> Data must stay on campus</label><br /><br />
      <button onClick={run}>Analyse</button>{res && <button onClick={save}>Save scenario</button>}
      {err && <p className="err">{err}</p>}</div>
    {res && <Results r={res} />}
  </>);
}
