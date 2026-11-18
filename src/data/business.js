export const BUSINESS = {
  name: 'Jay Bhairav Bhajipav & Chinese Corner',
  shortName: 'Jay Bhairav',
  gu: 'જય ભૈરવ ભાજીપાંઉ એન્ડ ચાઈનીઝ કોર્નર',
  proprietor: 'A. S. Rajput',
  phoneDisplay: '+91 94290 63554',
  phoneTel: 'tel:+919429063554',
  whatsappNumber: '919429063554',
  address:
    'AMC Ward Office, &, opp. AKSHAR PRATHAM, near Silverstar Cross Road, Gayatri Nagar, Chandlodiya, Ahmedabad, Gujarat 382481',
  hours: { open: { h: 16, m: 30 }, close: { h: 23, m: 30 }, label: 'Every day, 4:30 PM to 11:30 PM' },
  specialities: ['Live Bhajipav', 'South Indian', 'Indo-Chinese', 'Sandwiches', 'Pulav', 'Pizza', 'Catering'],
};

const q = encodeURIComponent(
  'AMC Ward Office, &, opp. AKSHAR PRATHAM, near Silverstar Cross Road, Gayatri Nagar, Chandlodiya, Ahmedabad 382481'
);

export const MAP_EMBED = `https://maps.google.com/maps?q=23.083354,72.547392&hl=en&z=17&output=embed`;
export const MAP_DIRECTIONS = `https://maps.google.com/maps?q=23.083354,72.547392&hl=en&z=17&output=embed`;
export const MAP_SEARCH = `https://www.google.com/maps/search/?api=1&query=${q}`;
