const form = document.querySelector('#booking-form');
const select = document.querySelector('#slot');
const message = document.querySelector('#message');
const button = document.querySelector('#submit');

async function loadSlots() {
  const response = await fetch('/api/slots');
  const slots = await response.json();
  select.replaceChildren();
  for (const slot of slots.filter((item) => item.available)) {
    const option = document.createElement('option');
    option.value = slot.id;
    option.textContent = new Date(slot.startsAt).toLocaleString();
    select.append(option);
  }
  button.disabled = select.options.length === 0;
  if (button.disabled) message.textContent = 'No demo slots remain. Restart the app to reset them.';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  message.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    message.textContent = response.ok ? result.message : result.error;
    if (response.ok) form.reset();
    await loadSlots();
  } catch {
    message.textContent = 'Could not reach the booking service. Try again.';
    button.disabled = false;
  }
});

loadSlots().catch(() => { message.textContent = 'Could not load demo slots.'; });

