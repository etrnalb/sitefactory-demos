// The phone menu, and which preview someone came from.
(function () {
  var menu = document.querySelector('.menu');
  if (menu) {
    document.addEventListener('click', function (e) { if (!menu.contains(e.target) || e.target.closest('.menu-panel a')) menu.open = false; });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  }

  // The claim page's address carries the preview (p) and the business (n). They're remembered while this tab is
  // open, so a call booked from any page still says which preview it's about.
  var q = new URLSearchParams(location.search);
  var preview = (q.get('p') || '').toLowerCase();
  var business = (q.get('n') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  var isPreview = function (p) { return /^[a-z0-9-]{3,40}$/.test(p); };
  // Anyone can write an address, so a "name" with a link or a phone number in it is ignored.
  var isName = function (n) { return n && !/:\/\/|www\.|\d[\d().\s-]{6,}\d/i.test(n); };
  if (!isPreview(preview)) preview = '';
  if (!isName(business)) business = '';
  try {
    if (preview) { sessionStorage.setItem('preview', preview); sessionStorage.setItem('business', business); }
    else { preview = sessionStorage.getItem('preview') || ''; business = business || sessionStorage.getItem('business') || ''; }
  } catch (e) {}
  if (!preview && !business) return;

  if (business) document.querySelectorAll('[data-business]').forEach(function (el) { el.textContent = business; });
  // Stripe: client_reference_id matches the payment to the preview.
  if (preview) document.querySelectorAll('a[data-pay]').forEach(function (a) {
    var u = new URL(a.href);
    u.searchParams.set('client_reference_id', preview);
    a.href = u.toString();
  });
  // Bookings and emails: the same as a note.
  document.querySelectorAll('a[data-start]').forEach(function (a) {
    var plan = a.getAttribute('data-start');
    var note = [plan && 'Plan: ' + plan, business && 'Business: ' + business, preview && 'Preview: ' + preview].filter(Boolean).join('\n');
    if (a.protocol === 'mailto:') { a.href += (a.href.indexOf('?') < 0 ? '?' : '&') + 'body=' + encodeURIComponent(note); return; }
    var u = new URL(a.href);
    u.searchParams.set('notes', note);
    a.href = u.toString();
  });
})();
