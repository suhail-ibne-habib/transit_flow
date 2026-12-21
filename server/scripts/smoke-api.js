/**
 * Phase 6 end-to-end API smoke:
 * admin city → route → trip → customer book/list/ticket → counter issue → cancel → rebook
 *
 * Usage (server must be running):
 *   node scripts/smoke-api.js
 *
 * Env (optional): API_BASE, ADMIN_EMAIL, ADMIN_PASSWORD
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const BASE = process.env.API_BASE || `http://localhost:${process.env.PORT || 5000}`;
const ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@transitflow.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin12345!';

const CUSTOMER_EMAIL = `smoke.customer.${Date.now()}@example.com`;
const CUSTOMER_PASSWORD = 'SmokeTest123!';

class CookieJar {
  constructor() {
    this.map = new Map();
  }

  store(res) {
    const raw = res.headers.getSetCookie?.() || [];
    for (const line of raw) {
      const part = line.split(';')[0];
      const eq = part.indexOf('=');
      if (eq > 0) {
        this.map.set(part.slice(0, eq), part.slice(eq + 1));
      }
    }
  }

  header() {
    if (this.map.size === 0) return undefined;
    return [...this.map.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  clear() {
    this.map.clear();
  }
}

async function request(jar, method, urlPath, body) {
  const headers = {
    Origin: ORIGIN,
    Accept: 'application/json',
  };
  const cookie = jar.header();
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  jar.store(res);

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  return { status: res.status, data, ok: res.ok };
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertOk(res, label) {
  if (!res.ok) {
    throw new Error(
      `${label} failed (${res.status}): ${JSON.stringify(res.data)}`,
    );
  }
}

async function signUp(jar, email, password, name) {
  const res = await request(jar, 'POST', '/api/auth/sign-up/email', {
    email,
    password,
    name,
  });
  assertOk(res, 'sign-up');
  return res;
}

async function signIn(jar, email, password) {
  jar.clear();
  const res = await request(jar, 'POST', '/api/auth/sign-in/email', {
    email,
    password,
  });
  assertOk(res, 'sign-in');
  assert(res.data?.user || res.data?.token, 'sign-in missing session');
  return res;
}

async function run() {
  const steps = [];
  const mark = (name) => {
    steps.push(name);
    console.log(`✓ ${name}`);
  };

  console.log(`Smoke against ${BASE}`);

  const health = await request(new CookieJar(), 'GET', '/api/health');
  assertOk(health, 'health');
  mark('health');

  // --- Admin: city → route → trip ---
  const admin = new CookieJar();
  await signIn(admin, ADMIN_EMAIL, ADMIN_PASSWORD);
  mark('admin sign-in');

  const stamp = Date.now().toString(36).toUpperCase();
  const cityA = await request(admin, 'POST', '/api/admin/cities', {
    name: `Smoke A ${stamp}`,
    code: `SA${stamp.slice(-3)}`,
    isActive: true,
  });
  assertOk(cityA, 'create city A');
  const cityB = await request(admin, 'POST', '/api/admin/cities', {
    name: `Smoke B ${stamp}`,
    code: `SB${stamp.slice(-3)}`,
    isActive: true,
  });
  assertOk(cityB, 'create city B');
  mark('admin create cities');

  const route = await request(admin, 'POST', '/api/admin/routes', {
    fromCity: cityA.data.city._id,
    toCity: cityB.data.city._id,
    fare: 555,
    estimatedDurationMinutes: 120,
    isActive: true,
  });
  assertOk(route, 'create route');
  assert(route.data.currency === 'BDT', 'route currency BDT');
  assert(route.data.route.fare === 555, 'route fare snapshot');
  mark('admin create route (fare + BDT)');

  const departureAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const trip = await request(admin, 'POST', '/api/admin/trips', {
    route: route.data.route._id,
    departureAt,
    layout: 'standard',
    isActive: true,
    status: 'scheduled',
  });
  assertOk(trip, 'create trip');
  const tripId = trip.data.trip._id;
  mark('admin create trip');

  // Authz: customer must not hit admin
  const customer = new CookieJar();
  await signUp(customer, CUSTOMER_EMAIL, CUSTOMER_PASSWORD, 'Smoke Customer');
  await signIn(customer, CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
  mark('customer register/sign-in');

  const denied = await request(customer, 'GET', '/api/admin/cities');
  assert(denied.status === 403, `expected 403 for customer admin, got ${denied.status}`);
  mark('authz: customer blocked from admin');

  // --- Customer book → list → get by code ---
  const date = departureAt.slice(0, 10);
  const search = await request(
    customer,
    'GET',
    `/api/trips/search?fromCity=${cityA.data.city._id}&toCity=${cityB.data.city._id}&date=${date}`,
  );
  assertOk(search, 'search trips');
  assert(search.data.route?.currency === 'BDT', 'search currency BDT');
  assert(
    (search.data.trips || []).some((t) => t._id === tripId),
    'created trip in search',
  );
  mark('customer search trips');

  const seats = await request(customer, 'GET', `/api/trips/${tripId}/seats`);
  assertOk(seats, 'seat map');
  assert(Array.isArray(seats.data.seats) && seats.data.seats.length === 40, '40 seats');
  assert(seats.data.trip?.route?.fare != null, 'seats includes trip summary fare');
  assert(seats.data.currency === 'BDT', 'seats currency BDT');
  mark('customer seat map');

  const book = await request(customer, 'POST', '/api/bookings', {
    tripId,
    seatNumbers: ['1A', '1B'],
    passengerName: 'Smoke Passenger',
    passengerPhone: '01710000001',
  });
  assertOk(book, 'customer book');
  assert(book.status === 201, 'book status 201');
  assert(book.data.currency === 'BDT', 'booking currency BDT');
  assert(book.data.booking.totalFare === 1110, 'totalFare = fare * seats');
  assert(book.data.booking.status === 'confirmed', 'confirm-on-book');
  assert(book.data.booking.bookedBy === 'customer', 'bookedBy customer');
  const ticketCode = book.data.booking.ticketCode;
  const bookingId = book.data.booking._id;
  mark('customer book seats');

  const mine = await request(customer, 'GET', '/api/bookings');
  assertOk(mine, 'list my bookings');
  assert(
    (mine.data.bookings || []).some((b) => b._id === bookingId),
    'own booking listed',
  );
  mark('customer list own bookings');

  const byCode = await request(customer, 'GET', `/api/bookings/${ticketCode}`);
  assertOk(byCode, 'get by ticket code');
  assert(byCode.data.booking.ticketCode === ticketCode, 'ticket code match');
  mark('customer fetch ticket by code');

  // Taken seats include 1A/1B
  const seatsTaken = await request(customer, 'GET', `/api/trips/${tripId}/seats`);
  assertOk(seatsTaken, 'seats after book');
  assert(
    seatsTaken.data.takenSeats.includes('1A') &&
      seatsTaken.data.takenSeats.includes('1B'),
    '1A/1B taken',
  );
  mark('seats marked taken');

  // --- Counter walk-in ---
  const issue = await request(admin, 'POST', '/api/admin/bookings', {
    tripId,
    seatNumbers: ['2A'],
    passengerName: 'Walk In',
    passengerPhone: '01710000099',
  });
  assertOk(issue, 'counter issue');
  assert(issue.data.booking.bookedBy === 'admin', 'bookedBy admin');
  assert(issue.data.currency === 'BDT', 'issue currency BDT');
  const walkInId = issue.data.booking._id;
  mark('admin counter issue-ticket');

  // --- Cancel frees seats; rebook works ---
  const cancel = await request(customer, 'POST', `/api/bookings/${bookingId}/cancel`);
  assertOk(cancel, 'cancel own booking');
  assert(cancel.data.booking.status === 'cancelled', 'cancelled status');
  mark('customer cancel booking');

  const seatsFree = await request(customer, 'GET', `/api/trips/${tripId}/seats`);
  assertOk(seatsFree, 'seats after cancel');
  assert(
    !seatsFree.data.takenSeats.includes('1A') &&
      !seatsFree.data.takenSeats.includes('1B'),
    '1A/1B freed',
  );
  mark('cancel frees seats');

  const rebook = await request(customer, 'POST', '/api/bookings', {
    tripId,
    seatNumbers: ['1A', '1B'],
    passengerName: 'Smoke Passenger',
    passengerPhone: '01710000001',
  });
  assertOk(rebook, 'rebook same seats');
  mark('rebook same seats');

  // Cleanup walk-in so demo trip stays usable
  const cancelWalkIn = await request(
    admin,
    'POST',
    `/api/admin/bookings/${walkInId}/cancel`,
  );
  assertOk(cancelWalkIn, 'admin cancel walk-in');
  const cancelRebook = await request(
    customer,
    'POST',
    `/api/bookings/${rebook.data.booking._id}/cancel`,
  );
  assertOk(cancelRebook, 'cleanup rebook cancel');
  mark('cleanup cancelled');

  console.log(`\nAll ${steps.length} smoke checks passed.`);
}

run().catch((err) => {
  console.error('\nSmoke FAILED:', err.message);
  process.exit(1);
});
