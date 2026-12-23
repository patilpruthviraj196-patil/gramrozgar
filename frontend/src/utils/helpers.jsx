export const SKILL_CATEGORIES = [
  { value: 'harvesting', label: 'Harvesting / कापणी' },
  { value: 'sugarcane_cutting', label: 'Sugarcane Cutting / ऊस तोडणी' },
  { value: 'paddy_planting', label: 'Paddy Planting / भात लावणी' },
  { value: 'irrigation', label: 'Irrigation / सिंचन' },
  { value: 'spraying', label: 'Spraying / फवारणी' },
  { value: 'animal_care', label: 'Animal Care / पशू सेवा' },
  { value: 'tractor_helper', label: 'Tractor Helper / ट्रॅक्टर सहाय्यक' },
  { value: 'loading', label: 'Loading / भरणे काम' },
  { value: 'dairy_work', label: 'Dairy Work / दुग्ध व्यवसाय' },
  { value: 'construction_helper', label: 'Construction Helper / बांधकाम सहाय्यक' },
  { value: 'general', label: 'General Labour / सामान्य मजुरी' },
];

export const CROP_TYPES = [
  { value: 'sugarcane', label: 'Sugarcane / ऊस' },
  { value: 'paddy', label: 'Paddy / भात' },
  { value: 'wheat', label: 'Wheat / गहू' },
  { value: 'cotton', label: 'Cotton / कापूस' },
  { value: 'vegetable', label: 'Vegetable / भाजीपाला' },
  { value: 'fruit', label: 'Fruit / फळे' },
  { value: 'other', label: 'Other / इतर' },
];

export const SEASONS = [
  { value: 'kharif', label: 'Kharif / खरीप' },
  { value: 'rabi', label: 'Rabi / रब्बी' },
  { value: 'zaid', label: 'Zaid / उन्हाळी' },
  { value: 'year_round', label: 'Year Round / वर्षभर' },
];

export const AVAILABILITY_STATUSES = [
  { value: 'available_today', label: 'Available Today / आज उपलब्ध', color: 'green' },
  { value: 'available_tomorrow', label: 'Available Tomorrow / उद्या उपलब्ध', color: 'yellow' },
  { value: 'busy', label: 'Busy / व्यस्त', color: 'red' },
  { value: 'out_of_village', label: 'Out of Village / गावाबाहेर', color: 'gray' },
];

export const BOOKING_STATUSES = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];

export const ROLES = [
  { value: 'farmer', label: 'Farmer / शेतकरी' },
  { value: 'worker', label: 'Worker / मजूर' },
  { value: 'team_leader', label: 'Team Leader / टीम लीडर' },
];

export const LANGUAGES = [
  { value: 'mr', label: 'मराठी (Marathi)' },
  { value: 'hi', label: 'हिंदी (Hindi)' },
  { value: 'en', label: 'English' },
];

export const getAvailabilityColor = (status) => {
  const map = {
    available_today: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300', dot: 'bg-green-500' },
    available_tomorrow: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300', dot: 'bg-yellow-500' },
    busy: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300', dot: 'bg-red-500' },
    out_of_village: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300', dot: 'bg-gray-500' },
  };
  return map[status] || map.busy;
};

export const getAvailabilityLabel = (status, lang = 'mr') => {
  const labels = {
    available_today:    { mr: 'आज उपलब्ध', hi: 'आज उपलब्ध', en: 'Available Today' },
    available_tomorrow: { mr: 'उद्या उपलब्ध', hi: 'कल उपलब्ध', en: 'Available Tomorrow' },
    busy:               { mr: 'व्यस्त', hi: 'व्यस्त', en: 'Busy' },
    out_of_village:     { mr: 'गावाबाहेर', hi: 'गाँव से बाहर', en: 'Out of Village' },
  };
  return labels[status]?.[lang] || status;
};

export const getSkillLabel = (skill) => {
  const found = SKILL_CATEGORIES.find(s => s.value === skill);
  return found?.label || skill;
};

export const getSkillText = (skill, t) => {
  if (!skill) return '';
  const key = skill === 'loading' ? 'loading_work' : skill;
  if (t) {
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return getSkillLabel(skill);
};

export const getDistrictText = (district, t) => {
  if (!district) return '';
  const key = district.toLowerCase().trim();
  if (t) {
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return district;
};

export const formatCurrency = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getStatusColor = (status) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-gray-100 text-gray-700',
    open: 'bg-green-100 text-green-700',
    in_progress: 'bg-blue-100 text-blue-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
};

export const StarRating = ({ rating, size = 'sm' }) => {
  const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' };
  return (
    <span className={`text-yellow-400 ${sizes[size]}`}>
      {'★'.repeat(Math.round(rating || 0))}{'☆'.repeat(5 - Math.round(rating || 0))}
    </span>
  );
};

export const MAHARASHTRA_DISTRICTS = [
  'Ahmednagar','Akola','Amravati','Aurangabad','Beed','Bhandara','Buldhana','Chandrapur',
  'Dhule','Gadchiroli','Gondia','Hingoli','Jalgaon','Jalna','Kolhapur','Latur',
  'Mumbai City','Mumbai Suburban','Nagpur','Nanded','Nandurbar','Nashik','Osmanabad',
  'Palghar','Parbhani','Pune','Raigad','Ratnagiri','Sangli','Satara','Sindhudurg',
  'Solapur','Thane','Wardha','Washim','Yavatmal'
];
