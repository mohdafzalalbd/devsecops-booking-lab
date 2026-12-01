const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('../app/server');

let baseUrl;

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('slot can be booked once and invalid input is rejected', async () => {
  const healthResponse = await fetch(`${baseUrl}/healthz`);
  assert.equal(healthResponse.status, 200);
  assert.deepEqual(await healthResponse.json(), { status: 'ok' });

  const slotsResponse = await fetch(`${baseUrl}/api/slots`);
  assert.equal(slotsResponse.status, 200);
  const slots = await slotsResponse.json();
  assert.ok(slots.some((slot) => slot.id === 'slot-1' && slot.available));

  const invalidResponse = await fetch(`${baseUrl}/api/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', slotId: 'slot-1' }),
  });
  assert.equal(invalidResponse.status, 400);

  const booking = { name: 'Demo Student', email: 'student@example.test', slotId: 'slot-1' };
  const bookingResponse = await fetch(`${baseUrl}/api/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(booking),
  });
  assert.equal(bookingResponse.status, 201);

  const duplicateResponse = await fetch(`${baseUrl}/api/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(booking),
  });
  assert.equal(duplicateResponse.status, 409);
});

