// All system parameters and the ABES Cloud rate card live here.
export const PARAMS = { util: 0.7, minInstances: 1, scaleDelayHours: 1, hoursPerMonth: 720, days: 30 };
export const RATES = {
  vm: [
    { name: 'IaaS VM Small', price: 4, cap: 100 },
    { name: 'IaaS VM Medium', price: 8, cap: 200 },
    { name: 'IaaS VM Large', price: 16, cap: 400 },
  ],
  reservedDiscount: 0.4,
  paas: { price: 6, cap: 150 },
  saasPerUser: 150,
  onprem: { capex: 240000, months: 36, monthly: 3000, cap: 400 },
  storagePerGb: 2,
  transferPerGb: 5,
};
export const TEMPLATES = {
  'College ERP': [5,5,5,5,5,8,20,60,150,260,300,280,220,240,270,250,180,100,50,30,20,10,8,5],
  'Food delivery': [20,10,5,5,5,10,20,40,60,80,150,300,380,250,120,80,100,180,320,420,350,200,90,40],
};
