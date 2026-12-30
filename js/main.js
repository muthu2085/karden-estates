/* Karden Estates — site script (no dependencies) */
(function () {
  'use strict';

  /* ---------- Settings: change these in one place ---------- */
  var WHATSAPP_NUMBER = '919344730444';   // Karthish Durairaj, +91 93447 30444
  /* To send enquiries to a CRM or Google Sheet instead of WhatsApp, put the
     endpoint URL here (Formspree, Zoho web-to-lead, Apps Script, etc.).
     It receives a POST with the form fields as JSON. Leave empty to use WhatsApp. */
  var LEAD_ENDPOINT = '';

  /* ---------- Mobile menu ---------- */
  var btn = document.getElementById('menuToggle');
  var nav = document.getElementById('mainNav');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- Enquiry forms ---------- */
  document.querySelectorAll('form[data-lead]').forEach(function (form) {
    var msg = form.querySelector('.form__msg');
    var say = function (text, state) { if (msg) { msg.textContent = text; msg.setAttribute('data-state', state || 'ok'); } };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
      data.page = form.getAttribute('data-lead');

      if (!data.name) { say('Please enter your name.', 'error'); form.querySelector('[name=name]').focus(); return; }
      var digits = (data.phone || '').replace(/\D/g, '');
      if (digits.length < 10) { say('Please enter a valid phone number.', 'error'); form.querySelector('[name=phone]').focus(); return; }

      if (LEAD_ENDPOINT) {
        say('Sending…');
        fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say('Thank you. Our team will call you within one working day.'); })
          .catch(function () { say('Sorry, that did not go through. Please call or WhatsApp +91 93447 30444.', 'error'); });
        return;
      }

      var lines = ['Hello Karden Estates, I would like a site visit.', 'Name: ' + data.name, 'Phone: ' + data.phone];
      if (data.project) lines.push('Project: ' + data.project);
      if (data.home_type) lines.push('Home type: ' + data.home_type);
      if (data.plot_size) lines.push('Plot size: ' + data.plot_size);
      if (data.visit_date) lines.push('Preferred visit date: ' + data.visit_date);
      if (data.message) lines.push('Message: ' + data.message);
      lines.push('(Sent from ' + data.page + ' page)');
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      say('WhatsApp has opened with your details. Press send there and our team will reply.');
    });
  });

  /* ---------- PAV Saral price calculator ---------- */
  var range = document.getElementById('cents');
  if (range) {
    var RATE = 650000;          // ₹6.5 lakh per cent (special offer)
    var SQFT_PER_CENT = 435.6;
    var out = {
      cents: document.getElementById('centsOut'),
      sqft: document.getElementById('sqftOut'),
      price: document.getElementById('priceOut')
    };
    var fmt = function (rupees) {
      return rupees >= 1e7 ? '₹' + (rupees / 1e7).toFixed(2) + ' Cr' : '₹' + (rupees / 1e5).toFixed(2) + ' L';
    };
    var update = function () {
      var c = Number(range.value) / 100;
      out.cents.textContent = c.toFixed(2);
      out.sqft.textContent = Math.round(c * SQFT_PER_CENT).toLocaleString('en-IN');
      out.price.textContent = fmt(c * RATE);
      range.setAttribute('aria-valuetext', c.toFixed(2) + ' cents, ' + fmt(c * RATE));
    };
    range.addEventListener('input', update);
    update();
  }

  /* ---------- Station View floor-plan tabs ---------- */
  var tablist = document.querySelector('[role="tablist"][data-plans]');
  if (tablist) {
    var RATE_SQFT = 6500;
    var plans = [
      { title: 'The Compact One · 1 BHK', units: 'Block B · flats B2, B4, B6 · carpet area 341 sq ft', area: 474, img: 'images/floorplan-type1.jpg', w: 980, h: 715,
        rooms: [['Living room', '9\u20323\u2033 × 11\u20326\u2033'], ['Bedroom', '10\u20322\u2033 × 8\u20320\u2033'], ['Common toilet', '4\u20320\u2033 × 6\u20324\u2033'], ['Kitchen', '8\u20325\u2033 × 7\u20328\u2033'], ['Balcony', '5\u20329\u2033 × 3\u20323\u2033']] },
      { title: 'The Spacious Two · 2 BHK', units: 'Block B · flats B1, B3, B5', area: 905, img: 'images/floorplan-type2.jpg', w: 980, h: 740,
        rooms: [['Living / dining', '20\u20320\u2033 × 11\u20320\u2033'], ['Bedroom 1', '11\u20320\u2033 × 12\u20320\u2033'], ['Bedroom 2', '10\u20320\u2033 × 11\u20326\u2033'], ['Common toilet', '4\u20326\u2033 × 7\u20320\u2033'], ['Kitchen', '10\u20320\u2033 × 8\u20320\u2033'], ['Balcony', '10\u20320\u2033 × 4\u20320\u2033']] },
      { title: 'The Comfort Three · 2 BHK', units: 'Block A · flats A1, A3, A5', area: 793, img: 'images/floorplan-type3.jpg', w: 740, h: 600,
        rooms: [['Living / dining', '18\u20320\u2033 × 10\u20326\u2033'], ['Bedroom 1', '10\u20320\u2033 × 11\u20320\u2033'], ['Bedroom 2', '10\u20320\u2033 × 11\u20320\u2033'], ['Common toilet', '4\u20326\u2033 × 7\u20320\u2033'], ['Kitchen', '9\u20320\u2033 × 7\u20326\u2033'], ['Balcony', '8\u20320\u2033 × 4\u20320\u2033']] },
      { title: 'The Family Four · 2 BHK', units: 'Block A · flats A2, A4, A6', area: 915, img: 'images/floorplan-type4.jpg', w: 725, h: 745,
        rooms: [['Living / dining', '20\u20320\u2033 × 11\u20320\u2033'], ['Bedroom 1', '11\u20320\u2033 × 12\u20320\u2033'], ['Bedroom 2', '11\u20320\u2033 × 12\u20320\u2033'], ['Common toilet', '4\u20326\u2033 × 7\u20326\u2033'], ['Kitchen', '10\u20320\u2033 × 8\u20320\u2033'], ['Balcony', '5\u20320\u2033 × 11\u20320\u2033']] }
    ];
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var el = {
      img: document.getElementById('planImg'), title: document.getElementById('planTitle'), units: document.getElementById('planUnits'),
      area: document.getElementById('planArea'), price: document.getElementById('planPrice'), rooms: document.getElementById('planRooms')
    };
    var show = function (i, focus) {
      var p = plans[i];
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      el.img.src = p.img; el.img.width = p.w; el.img.height = p.h; el.img.alt = p.title + ' floor plan';
      el.title.textContent = p.title; el.units.textContent = p.units;
      el.area.textContent = p.area + ' sq ft';
      el.price.textContent = '₹' + (p.area * RATE_SQFT / 1e5).toFixed(2) + ' L';
      el.rooms.innerHTML = '';
      p.rooms.forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong');
        a.textContent = r[0]; b.textContent = r[1]; li.appendChild(a); li.appendChild(b); el.rooms.appendChild(li);
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
    show(0);
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
