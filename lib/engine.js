import { PARAMS as P, RATES as R } from './config';

// instances = ceil(rps / (capacity * target utilisation)), never below minimum
export const need = (rps, cap) => Math.max(P.minInstances, Math.ceil(rps / (cap * P.util)));
const minBy = (a, f) => a.reduce((b, x) => (f(x) < f(b) ? x : b));

export function validate(w) {
  const num = (v) => typeof v === 'number' && isFinite(v) && v >= 0;
  if (!Array.isArray(w.curve) || w.curve.length !== 24 || !w.curve.every(num))
    throw new Error('curve must be 24 non-negative numbers (requests per second)');
  for (const k of ['users', 'storageGb', 'dataOutGb'])
    if (!num(w[k])) throw new Error(`${k} must be a non-negative number`);
}

export function estimate(w) {
  validate(w);
  const { curve } = w;
  const peak = Math.max(...curve);
  const storage = w.storageGb * R.storagePerGb;
  const transfer = w.dataOutGb * R.transferPerGb;
  const row = (key, label, detail, compute, bundled = false) => ({
    key, label, detail, compute: round(compute),
    storage: bundled ? 0 : storage, transfer: bundled ? 0 : transfer,
    total: round(compute + (bundled ? 0 : storage + transfer)),
  });

  // On-demand IaaS: pay per instance-hour, cheapest VM size
  const od = R.vm.map((v) => ({ v, c: curve.reduce((s, r) => s + need(r, v.cap) * v.price, 0) * P.days }));
  const bestOd = minBy(od, (x) => x.c);
  // Reserved IaaS: fixed peak-sized fleet, 40% off, billed all 720 hours
  const rs = R.vm.map((v) => ({ v, n: need(peak, v.cap), c: need(peak, v.cap) * v.price * (1 - R.reservedDiscount) * P.hoursPerMonth }));
  const bestRs = minBy(rs, (x) => x.c);
  const paas = curve.reduce((s, r) => s + need(r, R.paas.cap) * R.paas.price, 0) * P.days;
  const saas = w.users * R.saasPerUser;
  const o = R.onprem, servers = need(peak, o.cap);
  const onpremMonthly = servers * (o.capex / o.months + o.monthly);

  const options = [
    row('iaas', 'On-demand IaaS', `${bestOd.v.name}, scaled hourly`, bestOd.c),
    row('reserved', 'Reserved IaaS', `${bestRs.n} x ${bestRs.v.name}, 720 h`, bestRs.c),
    row('paas', 'PaaS', 'app instances of 150 req/s', paas),
    row('saas', 'SaaS', `${w.users} users x ₹150 (storage/transfer bundled)`, saas, true),
    row('onprem', 'On-premise', `${servers} server(s), 36-month amortised + upkeep`, onpremMonthly),
  ];

  // Elasticity simulation: new instance serves traffic only from the NEXT hour
  const vm = bestOd.v;
  const needed = curve.map((r) => need(r, vm.cap));
  const provisioned = needed.map((n, h) => (h === 0 ? n : Math.max(P.minInstances, needed[h - 1])));
  const breachHours = needed.map((n, h) => (provisioned[h] < n ? h : -1)).filter((h) => h >= 0);
  const fixedN = Math.max(...needed), fixedHrs = fixedN * 24, neededHrs = needed.reduce((a, b) => a + b, 0);
  const sim = {
    vm: vm.name, needed, provisioned, fixed: fixedN, breachHours,
    wastePct: round(((fixedHrs - neededHrs) / fixedHrs) * 100),
    savedPerMonth: round((fixedHrs - neededHrs) * vm.price * P.days),
  };

  // Bonus: break-even month of on-premise vs on-demand cloud
  const cloud = options[0].total;
  const onpremMo = servers * o.monthly + storage + transfer;
  let breakEven = null;
  for (let m = 1; m <= 120; m++) if (servers * o.capex + m * onpremMo < m * cloud) { breakEven = m; break; }

  return { options, sim, recommendation: recommend(w, options, peak), breakEvenMonth: breakEven, peakRps: peak };
}

export function recommend(w, options, peak) {
  const t = Object.fromEntries(options.map((o) => [o.key, o.total]));
  const reasons = [];
  let service;
  if (w.osControl) { service = 'IaaS'; reasons.push('OS-level control is needed, so you must rent VMs (IaaS).'); }
  else if (t.saas < t.paas) { service = 'SaaS'; reasons.push(`SaaS (₹${t.saas}) is cheaper than PaaS (₹${t.paas}) and no OS control is needed.`); }
  else { service = 'PaaS'; reasons.push(`No OS control needed and PaaS (₹${t.paas}) beats SaaS (₹${t.saas}), so let the platform manage the runtime.`); }
  const avg = w.curve.reduce((a, b) => a + b, 0) / 24;
  let deployment;
  if (w.onCampus) {
    if (peak > 3 * avg) { deployment = 'Hybrid'; reasons.push('Data must stay on campus, but traffic is bursty (peak > 3x average): keep data private, burst to public cloud.'); }
    else { deployment = 'Private'; reasons.push('Data must stay on campus and traffic is steady, so a private cloud fits.'); }
  } else { deployment = 'Public'; reasons.push('No data-residency limit, so the public cloud gives pay-as-you-go and elasticity.'); }
  return { service, deployment, reasons };
}
const round = (x) => Math.round(x * 100) / 100;
