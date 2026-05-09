/* ============================================================
   script.js  —  BusGo Complete Logic
   ============================================================ */

// ── CONFIG ───────────────────────────────────────────────────
const CONFIG = {
  lowerPrice:  950,
  upperPrice:  850,
  serviceRate: 0.02,
  gstRate:     0.05,
  maxSeats:    5,
  totalSeats:  20,
};

// Seats booked per bus (demo)
const BOOKED = {
  lower: ['L3', 'L6', 'L9'],
  upper: ['U3', 'U7'],
};

// ── BUS DATA ─────────────────────────────────────────────────
const buses = [
  { name: 'INDO CANADIAN EXPRESS', type: 'AC Sleeper',     time: '23:55 → 07:15', duration: '7h 20m', price: 829,  seats: 12 },
  { name: 'ZingBus Plus',          type: 'AC Sleeper',     time: '21:00 → 05:50', duration: '8h 50m', price: 1008, seats: 8  },
  { name: 'Gola Bus Service',      type: 'Non-AC Sleeper', time: '20:15 → 04:10', duration: '7h 55m', price: 799,  seats: 15 },
  { name: 'Orange Travels',        type: 'AC Seater',      time: '22:30 → 06:00', duration: '7h 30m', price: 950,  seats: 5  },
  { name: 'KPN Travels',           type: 'Non-AC Seater',  time: '21:45 → 05:30', duration: '7h 45m', price: 700,  seats: 18 },
  { name: 'SRM Travels',           type: 'AC Sleeper',     time: '19:30 → 03:50', duration: '8h 20m', price: 1200, seats: 3  },
  { name: 'Parveen Travels',       type: 'AC Seater',      time: '22:00 → 06:15', duration: '8h 15m', price: 990,  seats: 7  },
  { name: 'Royal Travels',         type: 'Non-AC Sleeper', time: '20:00 → 04:45', duration: '8h 45m', price: 850,  seats: 11 },
  { name: 'VRL Travels',           type: 'AC Sleeper',     time: '21:15 → 05:40', duration: '8h 25m', price: 1100, seats: 6  },
  { name: 'National Travels',      type: 'Non-AC Seater',  time: '18:45 → 02:10', duration: '7h 25m', price: 650,  seats: 20 },
];

let currentBuses = [...buses]; // filtered/sorted copy

// ── SEARCH (index.html) ──────────────────────────────────────
function searchBuses() {
  const from = document.getElementById('fromCity').value.trim();
  const to   = document.getElementById('toCity').value.trim();
  const date = document.getElementById('travelDate').value;

  if (!from) { showToast('Please enter departure city.'); return; }
  if (!to)   { showToast('Please enter destination city.'); return; }
  if (!date) { showToast('Please select a travel date.'); return; }

  localStorage.setItem('from', from);
  localStorage.setItem('to',   to);
  localStorage.setItem('date', date);

  window.location.href = 'buses.html';
}

function swapCities() {
  const f = document.getElementById('fromCity');
  const t = document.getElementById('toCity');
  if (!f || !t) return;
  [f.value, t.value] = [t.value, f.value];
}

function fillRoute(from, to) {
  const f = document.getElementById('fromCity');
  const t = document.getElementById('toCity');
  if (f) f.value = from;
  if (t) t.value = to;
}

// ── LOAD BUSES (buses.html) ──────────────────────────────────
function loadBuses(busArray) {
  const list = document.getElementById('busList');
  const countEl = document.getElementById('bus-count');
  if (!list) return;

  if (countEl) countEl.textContent = busArray.length + ' bus' + (busArray.length !== 1 ? 'es' : '') + ' found';

  if (busArray.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:40px;color:#aaa;font-size:14px;">No buses found. Try different filters.</div>';
    return;
  }

  list.innerHTML = busArray.map(bus => {
    const isAC     = bus.type.startsWith('AC');
    const isSleeper = bus.type.includes('Sleeper');
    const typeBadge = isAC
      ? '<span class="bus-type-badge badge-ac-type">AC</span>'
      : '<span class="bus-type-badge badge-nac-type">Non-AC</span>';
    const cTypeBadge = isSleeper
      ? '<span class="bus-type-badge badge-sl-type">Sleeper</span>'
      : '<span class="bus-type-badge badge-st-type">Seater</span>';

    const urgency = bus.seats <= 5
      ? `<span class="seats-avail-text">Only ${bus.seats} seats left!</span>`
      : `<span style="font-size:11px;color:#888;">${bus.seats} seats available</span>`;

    // Mini seat preview (first 8)
    const miniSeats = Array.from({ length: 8 }, (_, i) =>
      `<div class="bus-seat-mini ${i < bus.seats ? 'mini-avail' : 'mini-booked'}">${i + 1}</div>`
    ).join('');

    return `
      <div class="bus-card">
        <div class="bus-left">
          <div class="bus-name-row">
            <span class="bus-card-name">${bus.name}</span>
            ${typeBadge}${cTypeBadge}
          </div>
          <div class="bus-timing">${bus.time} &nbsp;<span style="font-size:12px;font-weight:400;color:#aaa;font-family:inherit">${bus.duration}</span></div>
          <div class="bus-seats-strip">${miniSeats}</div>
        </div>
        <div class="price-section">
          <div>
            <div class="price-from">Starts from</div>
            <div class="price-amt"><span>₹</span>${bus.price}</div>
          </div>
          ${urgency}
          <button class="select-btn" onclick="openSeats('${bus.name}')">Select Seats</button>
        </div>
      </div>
    `;
  }).join('');
}

// ── FILTER BUSES ─────────────────────────────────────────────
function filterBus(type, btn) {
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (type === 'All') {
    currentBuses = [...buses];
  } else if (type === 'AC') {
    currentBuses = buses.filter(b => b.type.startsWith('AC'));
  } else if (type === 'Non-AC') {
    currentBuses = buses.filter(b => b.type.startsWith('Non-AC'));
  } else if (type === 'Seater') {
    currentBuses = buses.filter(b => b.type.includes('Seater'));
  } else if (type === 'Sleeper') {
    currentBuses = buses.filter(b => b.type.includes('Sleeper'));
  }

  loadBuses(currentBuses);
}

// ── SORT BUSES ────────────────────────────────────────────────
function sortBuses(type, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const arr = [...currentBuses];
  if (type === 'price-low')  arr.sort((a, b) => a.price - b.price);
  if (type === 'price-high') arr.sort((a, b) => b.price - a.price);
  if (type === 'departure')  arr.sort((a, b) => a.time.localeCompare(b.time));

  loadBuses(arr);
}

// ── OPEN SEAT PAGE ────────────────────────────────────────────
function openSeats(busName) {
  localStorage.setItem('selectedBus', busName || 'KPN Travels');
  window.location.href = 'seats.html';
}

// ── SEAT SELECTOR STATE ───────────────────────────────────────
let selectedSeats = []; // [{ id, berth, price }]

// ── BUILD SEAT GRID (seats.html) ──────────────────────────────
function buildGrid(containerId, prefix, count, berth, price) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  for (let i = 1; i <= count; i++) {
    const id = prefix + i;
    const isBooked = BOOKED[berth] && BOOKED[berth].includes(id);

    const seat = document.createElement('button');
    seat.className = 'seat ' + (isBooked ? 'booked' : 'avail');
    seat.setAttribute('data-id', id);
    seat.setAttribute('data-berth', berth);
    seat.setAttribute('data-price', price);
    seat.setAttribute('aria-label', id + ' ' + berth + ' berth ' + (isBooked ? 'booked' : 'available'));
    seat.disabled = isBooked;

    seat.innerHTML = `
      <span class="seat-num">${id}</span>
      <span class="seat-berth">${berth === 'lower' ? 'LWR' : 'UPR'}</span>
      <span class="seat-price">₹${price}</span>
    `;

    if (!isBooked) {
      seat.addEventListener('click', () => toggleSeat(seat, id, berth, price));
    }
    grid.appendChild(seat);
  }
}

// ── TOGGLE SEAT ───────────────────────────────────────────────
function toggleSeat(el, id, berth, price) {
  const idx = selectedSeats.findIndex(s => s.id === id);

  if (idx !== -1) {
    selectedSeats.splice(idx, 1);
    el.className = 'seat avail';
  } else {
    if (selectedSeats.length >= CONFIG.maxSeats) {
      showToast('You can select up to ' + CONFIG.maxSeats + ' seats.');
      return;
    }
    selectedSeats.push({ id, berth, price });
    el.className = 'seat selected';
  }

  updateSeatPanel();
}

// ── UPDATE PANEL ──────────────────────────────────────────────
function updateSeatPanel() {
  updateTags();
  updateFare();
  updateContinueBtn();
  updateSeatsLeft();
}

function updateTags() {
  const wrap = document.getElementById('tags-wrap');
  if (!wrap) return;
  if (selectedSeats.length === 0) {
    wrap.innerHTML = '<span class="no-seat-msg">No seats selected yet</span>';
    return;
  }
  wrap.innerHTML = selectedSeats.map(s =>
    `<span class="seat-tag">${s.id}
      <button class="tag-remove" aria-label="Remove ${s.id}" onclick="removeSeat('${s.id}')">×</button>
    </span>`
  ).join('');
}

function updateFare() {
  const base  = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const svc   = Math.round(base * CONFIG.serviceRate);
  const gst   = Math.round((base + svc) * CONFIG.gstRate);
  const total = base + svc + gst;
  setText('fare-base',  '₹' + fmt(base));
  setText('fare-svc',   '₹' + fmt(svc));
  setText('fare-gst',   '₹' + fmt(gst));
  setText('fare-total', '₹' + fmt(total));
}

function updateContinueBtn() {
  const btn = document.getElementById('continue-btn');
  if (!btn) return;
  const base  = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const svc   = Math.round(base * CONFIG.serviceRate);
  const gst   = Math.round((base + svc) * CONFIG.gstRate);
  const total = base + svc + gst;

  if (selectedSeats.length === 0) {
    btn.disabled = true;
    btn.textContent = 'Select seats to continue';
  } else {
    btn.disabled = false;
    btn.textContent = 'Continue — ₹' + fmt(total);
  }
}

function updateSeatsLeft() {
  const el = document.getElementById('seats-left');
  if (!el) return;
  const totalBooked = Object.values(BOOKED).flat().length;
  const remaining = CONFIG.totalSeats - totalBooked - selectedSeats.length;
  el.textContent = remaining + ' seat' + (remaining !== 1 ? 's' : '') + ' left';
  el.className = 'seats-left-badge' + (remaining <= 3 ? ' urgent' : '');
}

// ── REMOVE SEAT TAG ───────────────────────────────────────────
function removeSeat(id) {
  const idx = selectedSeats.findIndex(s => s.id === id);
  if (idx === -1) return;
  selectedSeats.splice(idx, 1);
  const el = document.querySelector(`.seat[data-id="${id}"]`);
  if (el) el.className = 'seat avail';
  updateSeatPanel();
}

// ── CONTINUE BOOKING (seats.html) ─────────────────────────────
function continueBooking() {
  const boarding = document.getElementById('boarding-select');
  const dropping = document.getElementById('dropping-select');

  if (!boarding || boarding.selectedIndex === 0) {
    showToast('Please select a boarding point.'); return;
  }
  if (!dropping || dropping.selectedIndex === 0) {
    showToast('Please select a dropping point.'); return;
  }
  if (selectedSeats.length === 0) {
    showToast('Please select at least one seat.'); return;
  }

  const base  = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const svc   = Math.round(base * CONFIG.serviceRate);
  const gst   = Math.round((base + svc) * CONFIG.gstRate);
  const total = base + svc + gst;

  localStorage.setItem('selectedSeats',  selectedSeats.map(s => s.id).join(', '));
  localStorage.setItem('totalFare',      String(base));
  localStorage.setItem('boardingPoint',  boarding.value);
  localStorage.setItem('droppingPoint',  dropping.value);

  window.location.href = 'booking.html';
}

// ── UTILS ─────────────────────────────────────────────────────
function fmt(n) {
  return Number(n).toLocaleString('en-IN');
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ── TOAST ──────────────────────────────────────────────────────
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── WINDOW LOAD ────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', function () {

  // buses.html — show route and load bus list
  const routeText = document.getElementById('routeText');
  if (routeText) {
    const from = localStorage.getItem('from') || 'Salem';
    const to   = localStorage.getItem('to')   || 'Chennai';
    routeText.textContent = from + ' → ' + to;
  }

  const dateText = document.getElementById('dateText');
  if (dateText) {
    const d = localStorage.getItem('date');
    if (d) {
      const formatted = new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      dateText.textContent = formatted;
    }
  }
  
  // Only run loadBuses on buses.html
  if (document.getElementById('busList')) {
    loadBuses(buses);
  }
});