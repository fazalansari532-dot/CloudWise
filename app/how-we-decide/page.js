import { PARAMS, RATES } from '@/lib/config';
export default function H() {
  return (<div className="card"><h2>How we decide</h2>
    <h3>Service model</h3><ol>
      <li>OS-level control needed → <b>IaaS</b>.</li>
      <li>Otherwise, if SaaS monthly total &lt; PaaS monthly total → <b>SaaS</b>.</li>
      <li>Otherwise → <b>PaaS</b>.</li></ol>
    <h3>Deployment model</h3><ol>
      <li>Data must stay on campus and peak &gt; 3 × average traffic → <b>Hybrid</b> (private data, public burst).</li>
      <li>Data must stay on campus, steady traffic → <b>Private</b>.</li>
      <li>No residency limit → <b>Public</b>. (Community cloud suits several institutions sharing one setup; not auto-picked because the form has no such input.)</li></ol>
    <h3>Cost rules</h3><ul>
      <li>Instances/hour = ceil(req/s ÷ (capacity × {PARAMS.util})), minimum {PARAMS.minInstances}.</li>
      <li>On-demand IaaS: cheapest VM size, billed per instance-hour × 30 days.</li>
      <li>Reserved IaaS: fleet sized for peak, {RATES.reservedDiscount * 100}% off, billed all {PARAMS.hoursPerMonth} hours.</li>
      <li>On-premise: ₹{RATES.onprem.capex.toLocaleString('en-IN')}/{RATES.onprem.months} months + ₹{RATES.onprem.monthly}/month per server, sized for peak.</li>
      <li>SaaS: ₹{RATES.saasPerUser}/user, storage and transfer bundled.</li>
      <li>Storage ₹{RATES.storagePerGb}/GB-month, transfer ₹{RATES.transferPerGb}/GB.</li>
      <li>Scale-up delay {PARAMS.scaleDelayHours} h: capacity at hour h equals demand of hour h-1; shortfalls are SLA breaches.</li></ul></div>);
}
