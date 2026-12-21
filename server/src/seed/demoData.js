const { City, Route, Trip } = require('../models');
const { LAYOUT_STANDARD } = require('../models/Trip');

const DEMO_CITIES = [
  { name: 'Dhaka', code: 'DAC', isActive: true },
  { name: 'Chittagong', code: 'CGP', isActive: true },
  { name: 'Sylhet', code: 'ZYL', isActive: true },
  { name: 'Rajshahi', code: 'RJH', isActive: true },
  { name: 'Khulna', code: 'KHL', isActive: true },
];

/** Corridor definitions keyed by city codes; fares in BDT. */
const DEMO_ROUTES = [
  { from: 'DAC', to: 'CGP', fare: 900, estimatedDurationMinutes: 360 },
  { from: 'CGP', to: 'DAC', fare: 900, estimatedDurationMinutes: 360 },
  { from: 'DAC', to: 'ZYL', fare: 750, estimatedDurationMinutes: 300 },
  { from: 'ZYL', to: 'DAC', fare: 750, estimatedDurationMinutes: 300 },
  { from: 'DAC', to: 'RJH', fare: 650, estimatedDurationMinutes: 300 },
  { from: 'DAC', to: 'KHL', fare: 700, estimatedDurationMinutes: 330 },
];

/** Relative departures from "now" so demo trips stay upcoming. */
const DEMO_TRIP_OFFSETS_HOURS = [6, 12, 24, 36, 48];

async function upsertCities() {
  const byCode = {};
  for (const city of DEMO_CITIES) {
    const doc = await City.findOneAndUpdate(
      { name: city.name },
      { $set: city },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
    byCode[city.code] = doc;
  }
  return byCode;
}

async function upsertRoutes(citiesByCode) {
  const routes = [];
  for (const def of DEMO_ROUTES) {
    const fromCity = citiesByCode[def.from];
    const toCity = citiesByCode[def.to];
    if (!fromCity || !toCity) {
      throw new Error(`Demo route missing city for ${def.from} → ${def.to}`);
    }

    const doc = await Route.findOneAndUpdate(
      { fromCity: fromCity._id, toCity: toCity._id },
      {
        $set: {
          fromCity: fromCity._id,
          toCity: toCity._id,
          fare: def.fare,
          estimatedDurationMinutes: def.estimatedDurationMinutes,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
    routes.push(doc);
  }
  return routes;
}

function nextDepartureSlots() {
  const now = Date.now();
  return DEMO_TRIP_OFFSETS_HOURS.map((hours) => {
    const at = new Date(now + hours * 60 * 60 * 1000);
    // Snap to the hour for stable-ish demo times.
    at.setMinutes(0, 0, 0);
    return at;
  });
}

async function ensureUpcomingTrips(routes) {
  if (routes.length === 0) return;

  const slots = nextDepartureSlots();
  let created = 0;

  for (let i = 0; i < slots.length; i += 1) {
    const route = routes[i % routes.length];
    const departureAt = slots[i];

    const existing = await Trip.findOne({
      route: route._id,
      departureAt,
    });

    if (existing) continue;

    await Trip.create({
      route: route._id,
      departureAt,
      layout: LAYOUT_STANDARD,
      isActive: true,
      status: 'scheduled',
    });
    created += 1;
  }

  return created;
}

async function seedDemoData() {
  const citiesByCode = await upsertCities();
  const routes = await upsertRoutes(citiesByCode);
  const createdTrips = await ensureUpcomingTrips(routes);

  console.log(
    `Demo data ready: ${DEMO_CITIES.length} cities, ${routes.length} routes` +
      (createdTrips ? `, ${createdTrips} new trips` : ', trips already present'),
  );
}

module.exports = seedDemoData;
