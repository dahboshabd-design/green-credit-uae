export const categories = ['plastic', 'aluminium', 'paper', 'general'];
export const fundingSources = ['csr', 'sponsorship', 'recovery', 'environmental', 'institutional'];
export const locations = [
  ['DUB-01', 'Al Qudra Recreation Area', 'منطقة القدرة الترفيهية', 'Dubai', 'دبي', 68, 49],
  ['ADH-02', 'Al Wathba Dunes', 'كثبان الوثبة', 'Abu Dhabi', 'أبوظبي', 34, 78],
  ['SHJ-03', 'Al Badayer Dunes', 'كثبان البداير', 'Sharjah', 'الشارقة', 77, 54],
  ['AJM-04', 'Al Helio Recreation Area', 'منطقة الحليو الترفيهية', 'Ajman', 'عجمان', 76, 38],
  ['UAQ-05', 'Falaj Al Mualla Outskirts', 'أطراف فلج المعلا', 'Umm Al Quwain', 'أم القيوين', 81, 31],
  ['RAK-06', 'Al Wadi Dunes', 'كثبان الوادي', 'Ras Al Khaimah', 'رأس الخيمة', 86, 21],
  ['FUJ-07', 'Al Hayl Foothills', 'سفوح الحيل', 'Fujairah', 'الفجيرة', 93, 41],
].map(([id, en, ar, emirate, emirateAr, x, y]) => ({ id, en, ar, emirate, emirateAr, x, y }));

export const providers = [
  ['dubai', 'Dubai electricity and water', 'كهرباء ومياه دبي', [45000, 27500]],
  ['abudhabi', 'Abu Dhabi electricity and water', 'كهرباء ومياه أبوظبي', [39000, 20500]],
  ['sharjah', 'Sharjah electricity, water and gas', 'كهرباء ومياه وغاز الشارقة', [36000, 23500]],
  ['north', 'Northern Emirates electricity and water', 'كهرباء ومياه الإمارات الشمالية', [33000, 19000]],
  ['telecom', 'Telecommunications', 'الاتصالات', [24900, 14900]],
  ['other', 'Other approved service categories', 'فئات الخدمات الأخرى المعتمدة', [15500, 9500]],
].map(([id, en, ar, amounts]) => ({ id, en, ar, bills: amounts.map((amount, index) => ({ id: `${id}-${index + 1}`, amount })) }));
export const bills = providers.flatMap(provider => provider.bills);

export const scenarios = {
  conservative: { households: 500, months: 3, kg: 2, plastic: 45, aluminium: 15, other: 40, acceptance: 65, plasticRate: 1, aluminiumRate: 1.5, cap: 20, plasticRevenue: 0.30, aluminiumRevenue: 1.7, otherRevenue: 0, operating: 10000, transport: 4500, sponsors: 8000 },
  base: { households: 1000, months: 4, kg: 3, plastic: 50, aluminium: 20, other: 30, acceptance: 80, plasticRate: 1, aluminiumRate: 1.5, cap: 20, plasticRevenue: 0.45, aluminiumRevenue: 2.2, otherRevenue: 0, operating: 12000, transport: 6500, sponsors: 18000 },
  optimistic: { households: 2500, months: 5, kg: 4, plastic: 50, aluminium: 25, other: 25, acceptance: 90, plasticRate: 1, aluminiumRate: 1.5, cap: 20, plasticRevenue: 0.60, aluminiumRevenue: 2.6, otherRevenue: 0, operating: 20000, transport: 12000, sponsors: 40000 },
};
