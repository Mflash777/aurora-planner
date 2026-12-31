// Indian vegetarian menu (eggs are fine, no meat or fish). No screen code in this file.

// [name, rough protein in grams, staple, ingredients]
const DISH = {
  eggBhurji: ['Egg bhurji with chapati and fruit', 22, 'chapati', ['eggs', 'onions', 'tomatoes', 'atta', 'fruit']],
  besanChilla: ['Besan chilla with paneer filling and curd', 24, '', ['besan', 'paneer', 'onions', 'curd', 'coriander']],
  poha: ['Vegetable poha with peanuts, plus 2 boiled eggs', 21, '', ['poha', 'peanuts', 'peas', 'onions', 'eggs']],
  idli: ['Idli with sambar and curd', 18, '', ['idli batter', 'toor dal', 'mixed vegetables', 'curd']],
  oats: ['Oats with milk, banana and nuts, plus 2 boiled eggs', 26, '', ['oats', 'milk', 'fruit', 'nuts', 'eggs']],
  paratha: ['Paneer paratha with curd', 22, '', ['atta', 'paneer', 'curd', 'coriander']],
  masalaOmelette: ['Masala omelette with whole wheat toast and fruit', 23, '', ['eggs', 'onions', 'tomatoes', 'whole wheat bread', 'fruit']],

  rajma: ['Rajma chawal with cucumber salad and curd', 24, 'rice', ['rajma', 'rice', 'tomatoes', 'onions', 'cucumber', 'curd']],
  chole: ['Chole with chapati, salad and curd', 24, 'chapati', ['chickpeas', 'atta', 'tomatoes', 'onions', 'cucumber', 'curd']],
  dalPalak: ['Dal palak, rice and carrot-bean sabzi', 22, 'rice', ['toor dal', 'spinach', 'rice', 'carrots', 'green beans']],
  lobia: ['Lobia curry with chapati and bhindi', 23, 'chapati', ['black-eyed peas', 'atta', 'okra', 'onions', 'tomatoes']],
  sambarRice: ['Sambar rice with beans poriyal and curd', 19, 'rice', ['toor dal', 'mixed vegetables', 'rice', 'green beans', 'curd']],
  pulao: ['Soy chunk vegetable pulao with raita', 30, 'rice', ['soy chunks', 'rice', 'peas', 'carrots', 'curd', 'cucumber']],
  eggCurry: ['Egg curry with rice and salad', 24, 'rice', ['eggs', 'rice', 'onions', 'tomatoes', 'cucumber']],

  moongDal: ['Moong dal, chapati and aloo gobi', 21, 'chapati', ['moong dal', 'atta', 'potatoes', 'cauliflower']],
  palakPaneer: ['Palak paneer with chapati', 27, 'chapati', ['paneer', 'spinach', 'atta', 'onions', 'tomatoes']],
  khichdi: ['Moong dal khichdi with vegetables and curd', 20, 'rice', ['moong dal', 'rice', 'mixed vegetables', 'curd']],
  masoor: ['Masoor dal, chapati and cabbage sabzi', 22, 'chapati', ['masoor dal', 'atta', 'cabbage', 'carrots']],
  matarPaneer: ['Matar paneer with chapati and salad', 27, 'chapati', ['paneer', 'peas', 'atta', 'tomatoes', 'cucumber']],
  chanaDal: ['Chana dal with lauki, chapati and curd', 23, 'chapati', ['chana dal', 'bottle gourd', 'atta', 'curd']],
  baingan: ['Baingan bharta, dal tadka and chapati', 20, 'chapati', ['eggplant', 'toor dal', 'atta', 'onions', 'tomatoes']],

  // week 2
  upma: ['Vegetable upma with peanuts, plus 2 boiled eggs', 20, '', ['rava', 'peanuts', 'mixed vegetables', 'eggs']],
  moongChilla: ['Moong dal chilla with mint chutney and curd', 21, '', ['moong dal', 'mint', 'curd', 'onions']],
  frenchToast: ['Savory egg toast with a glass of milk', 25, '', ['eggs', 'whole wheat bread', 'onions', 'milk']],
  dosa: ['Dosa with sambar and peanut chutney', 17, '', ['idli batter', 'toor dal', 'mixed vegetables', 'peanuts']],
  methiParatha: ['Methi paratha with curd and a boiled egg', 20, '', ['atta', 'fenugreek leaves', 'curd', 'eggs']],
  sprouts: ['Sprouted moong chaat with toast and milk', 22, '', ['whole moong', 'tomatoes', 'onions', 'whole wheat bread', 'milk']],
  yogurtBowl: ['Curd bowl with fruit, oats and nuts', 22, '', ['greek yogurt', 'fruit', 'oats', 'nuts']],
  kadhi: ['Kadhi pakora with rice and salad', 19, 'rice', ['curd', 'besan', 'rice', 'onions', 'cucumber']],
  kalaChana: ['Kala chana curry with chapati', 24, 'chapati', ['kala chana', 'atta', 'onions', 'tomatoes']],
  lemonRice: ['Lemon rice with chana sundal and curd', 20, 'rice', ['rice', 'chickpeas', 'peanuts', 'lemons', 'curd']],
  paneerWrap: ['Paneer tikka chapati wraps', 28, 'chapati', ['paneer', 'atta', 'bell peppers', 'onions', 'curd']],
  dalFry: ['Dal fry, jeera rice and gobi matar', 22, 'rice', ['toor dal', 'rice', 'cauliflower', 'peas']],
  burritoBowl: ['Rajma burrito bowl with corn and curd', 24, 'rice', ['rajma', 'rice', 'corn', 'tomatoes', 'curd']],
  eggRice: ['Egg fried rice with vegetables', 24, 'rice', ['eggs', 'rice', 'mixed vegetables', 'green beans']],
  bhindiDal: ['Panchmel dal, bhindi and chapati', 23, 'chapati', ['moong dal', 'masoor dal', 'okra', 'atta']],
  paneerBhurji: ['Paneer bhurji with chapati and salad', 28, 'chapati', ['paneer', 'atta', 'onions', 'tomatoes', 'cucumber']],
  vegSoup: ['Lentil vegetable soup with toast', 19, '', ['masoor dal', 'carrots', 'spinach', 'whole wheat bread']],
  aluMethi: ['Aloo methi, moong dal and chapati', 21, 'chapati', ['potatoes', 'fenugreek leaves', 'moong dal', 'atta']],
  soyCurry: ['Soy chunk curry with chapati', 30, 'chapati', ['soy chunks', 'atta', 'onions', 'tomatoes']],
  tofuStirFry: ['Tofu vegetable stir-fry with rice', 24, 'rice', ['tofu', 'bell peppers', 'mixed vegetables', 'rice']],
  tindaChana: ['Lauki chana dal with rice', 20, 'rice', ['bottle gourd', 'chana dal', 'rice']],
  // week 3
  uttapam: ['Vegetable uttapam with sambar and a boiled egg', 20, '', ['idli batter', 'onions', 'tomatoes', 'toor dal', 'eggs']],
  eggDosa: ['Egg dosa with chutney and milk', 25, '', ['idli batter', 'eggs', 'peanuts', 'milk']],
  thepla: ['Thepla with curd and fruit', 17, '', ['atta', 'fenugreek leaves', 'curd', 'fruit']],
  daliya: ['Vegetable daliya, plus 2 boiled eggs', 22, '', ['daliya', 'mixed vegetables', 'eggs']],
  paneerSandwich: ['Grilled paneer sandwich with fruit', 24, '', ['whole wheat bread', 'paneer', 'bell peppers', 'fruit']],
  dhokla: ['Dhokla with curd, plus 2 boiled eggs', 23, '', ['besan', 'curd', 'eggs', 'lemons']],
  pancakes: ['Oat banana egg pancakes with nuts', 22, '', ['oats', 'eggs', 'fruit', 'milk', 'nuts']],
  whitePeas: ['White peas chaat bowl with chapati', 22, 'chapati', ['white peas', 'atta', 'onions', 'lemons']],
  vegBiryani: ['Vegetable egg biryani with raita', 24, 'rice', ['rice', 'eggs', 'mixed vegetables', 'curd', 'mint']],
  curdRice: ['Curd rice with sundal and beetroot poriyal', 19, 'rice', ['rice', 'curd', 'chickpeas', 'beetroot']],
  amritsari: ['Dal makhani with chapati and salad', 23, 'chapati', ['whole urad', 'rajma', 'atta', 'cucumber']],
  pasta: ['Whole wheat pasta with paneer and vegetables', 27, '', ['whole wheat pasta', 'paneer', 'tomatoes', 'bell peppers']],
  dalDhokli: ['Dal dhokli', 20, '', ['toor dal', 'atta', 'peanuts']],
  cholePulao: ['Chana pulao with raita', 23, 'rice', ['chickpeas', 'rice', 'curd', 'onions']],
  kadaiPaneer: ['Kadai paneer with chapati', 28, 'chapati', ['paneer', 'bell peppers', 'atta', 'tomatoes']],
  sproutCurry: ['Sprout curry with rice and cabbage', 22, 'rice', ['whole moong', 'rice', 'cabbage']],
  eggRoast: ['Egg roast with chapati and beans', 24, 'chapati', ['eggs', 'onions', 'atta', 'green beans']],
  pavBhaji: ['Pav bhaji with soy crumbles', 24, '', ['soy chunks', 'mixed vegetables', 'potatoes', 'pav']],
  mixVeg: ['Mixed veg curry, toor dal and chapati', 21, 'chapati', ['mixed vegetables', 'toor dal', 'atta']],
  tofuBhurji: ['Tofu matar bhurji with chapati', 25, 'chapati', ['tofu', 'peas', 'atta']],
  rasam: ['Rasam rice with egg podimas', 20, 'rice', ['toor dal', 'tomatoes', 'rice', 'eggs']],
};

// Three menus that take turns. Each is Monday first: [breakfast, lunch, dinner]
const WEEKS = [[
  ['besanChilla', 'rajma', 'moongDal'],
  ['eggBhurji', 'dalPalak', 'matarPaneer'],
  ['idli', 'chole', 'khichdi'],
  ['oats', 'lobia', 'palakPaneer'],
  ['poha', 'pulao', 'masoor'],
  ['paratha', 'eggCurry', 'baingan'],
  ['masalaOmelette', 'sambarRice', 'chanaDal'],
], [
  ['upma', 'kadhi', 'paneerBhurji'],
  ['moongChilla', 'kalaChana', 'vegSoup'],
  ['frenchToast', 'lemonRice', 'aluMethi'],
  ['dosa', 'paneerWrap', 'tindaChana'],
  ['methiParatha', 'dalFry', 'soyCurry'],
  ['sprouts', 'burritoBowl', 'bhindiDal'],
  ['yogurtBowl', 'eggRice', 'tofuStirFry'],
], [
  ['uttapam', 'whitePeas', 'kadaiPaneer'],
  ['thepla', 'vegBiryani', 'sproutCurry'],
  ['daliya', 'amritsari', 'rasam'],
  ['eggDosa', 'curdRice', 'tofuBhurji'],
  ['paneerSandwich', 'cholePulao', 'dalDhokli'],
  ['dhokla', 'pasta', 'mixVeg'],
  ['pancakes', 'eggRoast', 'pavBhaji'],
]];

const FIRST_MONDAY = Date.UTC(2026, 11, 28);
export function weekIndex(date) {
  const weeks = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_MONDAY) / (7 * 864e5));
  return ((weeks % WEEKS.length) + WEEKS.length) % WEEKS.length;
}
const weekOf = (date) => WEEKS[weekIndex(date)];

export const MEALS = [
  { slot: 'Breakfast', at: 8 * 60 }, { slot: 'Lunch', at: 13 * 60 }, { slot: 'Dinner', at: 19 * 60 + 30 },
];

// Portions change with the goal. Vegetables and dal stay generous for everyone.
const PORTION = {
  general: { chapati: 2, rice: '1 cup' }, muscle: { chapati: 3, rice: '1½ cups' }, lean: { chapati: 2, rice: '¾ cup' },
  run: { chapati: 3, rice: '1½ cups' }, strength: { chapati: 3, rice: '1½ cups' },
};

export function mealsFor(date, goal) {
  return weekOf(date)[(date.getDay() + 6) % 7].map((id, i) => {
    const [name, protein, staple] = DISH[id];
    const p = PORTION[goal];
    const portion = staple === 'chapati' ? `${p.chapati} chapatis` : staple === 'rice' ? `${p.rice} cooked rice` : 'eat until comfortably full';
    return { ...MEALS[i], name, protein, portion };
  });
}

export const SNACK = 'Still hungry? Roasted chana, fruit, curd, a glass of milk or a boiled egg.';

const BEANS = ['rajma', 'chickpeas', 'black-eyed peas', 'kala chana', 'white peas', 'whole urad', 'whole moong'];
const DALS = ['toor dal', 'moong dal', 'masoor dal', 'chana dal'];

const itemsIn = (days) => new Set(days.flat().flatMap((id) => DISH[id][3]));

/** Prep steps worked out from the dishes in that week. */
export function prepFor(date) {
  const week = weekOf(date);
  const steps = (days) => {
    const items = itemsIn(days);
    const beans = BEANS.filter((b) => items.has(b));
    const dals = DALS.filter((d) => items.has(d));
    return [
      beans.length && `Soak overnight, then pressure cook: ${beans.join(', ')}`,
      dals.length && `Rinse and portion: ${dals.join(', ')}`,
      'Make an onion-tomato masala base', 'Wash and chop vegetables', 'Knead atta dough for 2 days', 'Boil eggs for the next 3 days',
    ].filter(Boolean);
  };
  return [
    ['Sunday, about 90 min', steps(week.slice(0, 3))],
    ['Wednesday, about 45 min', steps(week.slice(3))],
    ['Each night', ["Soak anything tomorrow needs", "Move tomorrow's paneer, tofu or batter to the front of the fridge", 'Cooked dal and beans keep about 3 days in the fridge. Freeze anything for later']],
  ];
}

export function groceries(date) {
  const uses = {};
  for (const id of weekOf(date).flat()) for (const item of DISH[id][3]) uses[item] = (uses[item] ?? 0) + 1;
  return Object.entries(uses).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
