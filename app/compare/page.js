'use client';
import { useState, useEffect } from 'react';
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
export default function Compare() {
  const [ids, setIds] = useState(['', '']), [d, setD] = useState([null, null]), [err, setErr] = useState('');
  useEffect(() => { const a = new URLSearchParams(location.search).get('a'); if (a) setIds([a, '']); }, []);
  const load = async () => {
    setErr('');
    try { setD(await Promise.all(ids.map(async (id) => { const r = await fetch('/api/scenarios?id=' + id.trim()); const j = await r.json(); if (!r.ok) throw new Error(`${id}: ${j.error}`); return j; }))); }
    catch (e) { setErr(e.message); setD([null, null]); }
  };
  return (<div className="card"><h2>Compare two scenarios</h2>
    {[0, 1].map((i) => <input key={i} placeholder={`Scenario ID ${i + 1}`} value={ids[i]} onChange={(e) => setIds(ids.map((x, j) => (j === i ? e.target.value : x)))} />)}
    <button onClick={load}>Compare</button>{err && <p className="err">{err}</p>}
    {d[0] && d[1] && <table><thead><tr><th>Item</th><th>{d[0].name}</th><th>{d[1].name}</th></tr></thead><tbody>
      <tr><td>Recommendation</td>{d.map((s, i) => <td key={i}>{s.result.recommendation.service} / {s.result.recommendation.deployment}</td>)}</tr>
      {d[0].result.options.map((o, k) => <tr key={o.key}><td>{o.label}</td>{d.map((s, i) => <td key={i}>{inr(s.result.options[k].total)}</td>)}</tr>)}
      <tr><td>Waste %</td>{d.map((s, i) => <td key={i}>{s.result.sim.wastePct}%</td>)}</tr>
      <tr><td>Saved by scaling</td>{d.map((s, i) => <td key={i}>{inr(s.result.sim.savedPerMonth)}</td>)}</tr>
      <tr><td>SLA breach hours</td>{d.map((s, i) => <td key={i}>{s.result.sim.breachHours.length}</td>)}</tr>
    </tbody></table>}</div>);
}
