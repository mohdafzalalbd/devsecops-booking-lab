const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 8080);
const pagePath = path.join(__dirname, 'index.html');
const staticAssets = {
  '/app.js': { file: path.join(__dirname, 'app.js'), type: 'text/javascript; charset=utf-8' },
  '/styles.css': { file: path.join(__dirname, 'styles.css'), type: 'text/css; charset=utf-8' },
};

// Demo data only. This resets whenever the process restarts.
const slots = [
  { id: 'slot-1', startsAt: '2030-06-10T09:00:00Z', available: true },
  { id: 'slot-2', startsAt: '2030-06-10T10:00:00Z', available: true },
  { id: 'slot-3', startsAt: '2030-06-10T11:00:00Z', available: true },
];
const bookings = [];

function sendJson(res, status, value) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify(value));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Request body must be valid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    });
    fs.createReadStream(pagePath).pipe(res);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/healthz') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (req.method === 'GET' && staticAssets[url.pathname]) {
    const asset = staticAssets[url.pathname];
    res.writeHead(200, {
      'content-type': asset.type,
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
    });
    fs.createReadStream(asset.file).pipe(res);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/slots') {
    sendJson(res, 200, slots);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/bookings') {
    let input;
    try {
      input = await readJson(req);
    } catch (error) {
      sendJson(res, error.message === 'Request body too large' ? 413 : 400, { error: error.message });
      return;
    }

    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim() : '';
    const slot = slots.find((candidate) => candidate.id === input.slotId);
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (name.length < 2 || name.length > 80 || !emailLooksValid || !slot) {
      sendJson(res, 400, { error: 'Enter a name, valid email, and available slot.' });
      return;
    }
    if (!slot.available) {
      sendJson(res, 409, { error: 'That slot has already been booked.' });
      return;
    }

    slot.available = false;
    const booking = { id: `booking-${bookings.length + 1}`, name, email, slotId: slot.id };
    bookings.push(booking);
    sendJson(res, 201, { id: booking.id, message: 'Demo booking confirmed.' });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

if (require.main === module) {
  server.listen(port, '0.0.0.0', () => {
    console.log(`Booking lab listening on port ${port}`);
  });
}

module.exports = { server };

