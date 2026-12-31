// Nearby gyms from OpenStreetMap. Your location is sent to that service only when you press the button.
const GUESS = {
  full: ['barbell', 'dumbbell', 'machine', 'cable', 'pullup', 'cardio'],
  small: ['dumbbell', 'machine', 'cardio'],
  pool: ['pool', 'cardio', 'dumbbell', 'machine'],
};

export function guessEquipment(name) {
  if (/ymca|aquatic|recreation|swim/i.test(name)) return [...GUESS.pool];
  if (/planet|anytime|snap|studio|apartment/i.test(name)) return [...GUESS.small];
  return [...GUESS.full];
}

const position = () => new Promise((resolve, reject) =>
  navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error('Location was blocked. Add your gym by name instead.')), { timeout: 15000 }));

function miles(a, b, c, d) {
  const r = Math.PI / 180;
  const h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 7917.5 * Math.asin(Math.sqrt(h));
}

export async function findGyms() {
  const { coords: { latitude: lat, longitude: lon } } = await position();
  const around = `(around:8000,${lat.toFixed(3)},${lon.toFixed(3)})`;
  const query = `[out:json][timeout:25];(nwr["leisure"="fitness_centre"]${around};nwr["leisure"="sports_centre"]["sport"~"fitness|swimming"]${around};);out center 40;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: query }) });
  if (!res.ok) throw new Error('The map service is busy. Try again in a minute.');
  return (await res.json()).elements
    .filter((e) => e.tags?.name)
    .map((e) => ({ id: `${e.type}${e.id}`, name: e.tags.name, miles: miles(lat, lon, e.lat ?? e.center.lat, e.lon ?? e.center.lon), equipment: guessEquipment(e.tags.name) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 12);
}
