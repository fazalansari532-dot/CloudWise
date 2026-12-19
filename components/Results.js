const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
export default function Results({ r }) {
  const { options, sim, recommendation: rec } = r;
  const W = 720, H = 200, max = Math.max(sim.fixed, ...sim.needed) + 1, bw = W / 24;
  const y = (v) => H - (v / max) * H;
  return (<>
    <div className="card"><h2>Recommendation: {rec.service} + {rec.deployment} cloud</h2>
      <ul>{rec.reasons.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
    <div className="card"><h2>Monthly cost (30 days)</h2>
      <table><thead><tr><th>Option</th><th>Detail</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total</th></tr></thead>
        <tbody>{options.map((o) => <tr key={o.key}><td>{o.label}</td><td>{o.detail}</td><td>{inr(o.compute)}</td><td>{inr(o.storage)}</td><td>{inr(o.transfer)}</td><td><b>{inr(o.total)}</b></td></tr>)}</tbody></table>
      <p>{r.breakEvenMonth ? `Bonus: on-premise becomes cheaper than on-demand IaaS in month ${r.breakEvenMonth}.` : 'Bonus: on-premise never breaks even within 10 years.'}</p></div>
    <div className="card"><h2>Elasticity ({sim.vm})</h2>
      <svg viewBox={`0 0 ${W} ${H + 20}`} width="100%">
        {sim.needed.map((n, h) => <rect key={h} x={h * bw + 2} y={y(n)} width={bw - 4} height={H - y(n)} fill={sim.breachHours.includes(h) ? '#d33' : '#4f8fd6'} />)}
        <line x1="0" x2={W} y1={y(sim.fixed)} y2={y(sim.fixed)} stroke="#e08a00" strokeWidth="2" strokeDasharray="5" />
        <polyline fill="none" stroke="#0a7d3b" strokeWidth="2" points={sim.provisioned.map((p, h) => `${h * bw + bw / 2},${y(p)}`).join(' ')} />
        {sim.needed.map((_, h) => <text key={h} x={h * bw + bw / 2} y={H + 14} fontSize="9" textAnchor="middle">{h}</text>)}
      </svg>
      <small>Bars = instances needed (red = SLA breach). Orange = fixed for peak ({sim.fixed}). Green = actually provisioned (1-hour scale-up delay).</small>
      <p>Over-provisioning waste with fixed peak: <b>{sim.wastePct}%</b> · Saved by scaling: <b>{inr(sim.savedPerMonth)}</b>/month</p>
      <p className={sim.breachHours.length ? 'bad' : 'good'}>SLA breach hours: {sim.breachHours.length ? sim.breachHours.map((h) => `${h}:00`).join(', ') : 'none'}</p></div>
  </>);
}
