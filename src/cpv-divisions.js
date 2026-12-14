// CPV 2008 divisions (first two digits), English labels shortened.
export const CPV_DIVISIONS = {
  '03': 'Agriculture, farming, fishing and forestry products', '09': 'Petroleum, fuel, electricity and energy',
  14: 'Mining and basic metals', 15: 'Food, beverages and tobacco', 16: 'Agricultural machinery',
  18: 'Clothing, footwear and accessories', 19: 'Leather, textiles, plastic and rubber', 22: 'Printed matter',
  24: 'Chemical products', 30: 'Office and computing machinery', 31: 'Electrical machinery and lighting',
  32: 'Radio, TV, communication equipment', 33: 'Medical equipment and pharmaceuticals', 34: 'Transport equipment',
  35: 'Security, fire-fighting, police and defence equipment', 37: 'Musical instruments, sport goods, games',
  38: 'Laboratory, optical and precision equipment', 39: 'Furniture and furnishings, cleaning products',
  41: 'Collected and purified water', 42: 'Industrial machinery', 43: 'Mining and construction machinery',
  44: 'Construction structures and materials', 45: 'Construction work', 48: 'Software packages and information systems',
  50: 'Repair and maintenance services', 51: 'Installation services', 55: 'Hotel, restaurant and catering services',
  60: 'Transport services', 63: 'Supporting transport services, travel agencies', 64: 'Postal and telecommunications services',
  65: 'Public utilities', 66: 'Financial and insurance services', 70: 'Real estate services',
  71: 'Architectural, engineering, construction and inspection services', 72: 'IT services', 73: 'Research and development services',
  75: 'Administration, defence and social security services', 76: 'Oil and gas industry services',
  77: 'Agricultural, forestry, horticultural services', 79: 'Business services: law, marketing, consulting, recruitment, printing, security',
  80: 'Education and training services', 85: 'Health and social work services',
  90: 'Sewage, refuse, cleaning and environmental services', 92: 'Recreational, cultural and sporting services',
  98: 'Other community, social and personal services',
};
export const divisionLabel = (d) => CPV_DIVISIONS[d] || `CPV ${d}`;
