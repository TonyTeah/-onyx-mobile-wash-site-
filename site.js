(function () {
  // Tony set this to $295 on Dec 9.
  var PLATINUM_PRICE = 295;
  // Tony picked the three headline cards: Clean Slate, Refresh, and Onyx Platinum.
  var HEADLINE_PACKAGES = ['The Clean Slate', 'The Refresh', 'Onyx Platinum'];
  // Tony turned fixed paint-correction prices on.
  // Stage 1 sedan/mid/large $175/$200/$225.
  // Stage 2 sedan/mid/large $300/$340/$380.
  var USE_FIXED_PAINT_CORRECTION = true;
  var PAINT_FIXED = {
    'Paint Correction Stage 1': {sedan:175, midsize:200, van:225},
    'Paint Correction Stage 2': {sedan:300, midsize:340, van:380}
  };
  var PKGS = [
    {name:'The Quick Shine', price:45, up:{sedan:0, midsize:5, van:10}},
    {name:'The Clean Slate', price:70, up:{sedan:0, midsize:10, van:20}},
    {name:'The Showroom', price:100, up:{sedan:0, midsize:10, van:20}},
    {name:'The Refresh', price:130, up:{sedan:0, midsize:10, van:20}},
    {name:'The Full Treatment', price:180, up:{sedan:0, midsize:10, van:20}},
    {name:'Onyx Platinum', price:PLATINUM_PRICE, up:{sedan:0, midsize:10, van:20}}
  ];

  var INCLUDED = {
    'Leather conditioning': ['The Full Treatment', 'Onyx Platinum'],
    'Engine bay detail': ['The Full Treatment', 'Onyx Platinum'],
    'Clay / decon boost': ['The Showroom', 'The Refresh', 'The Full Treatment', 'Onyx Platinum'],
    'Seat shampoo': ['The Full Treatment', 'Onyx Platinum']
  };

  var ADDON_PRICES = {
    'Pet hair removal': '$55',
    'Disinfection / odor': '$55',
    'Leather conditioning': '$25',
    'Truck bed rinse': '$25',
    'Engine bay detail': '$40',
    'Clay / decon boost': '$60',
    'Water spot removal': '$80',
    'Seat shampoo': '$45',
    'Stain treatment': '$35',
    'Paint Correction Stage 1': 'From $175',
    'Paint Correction Stage 2': 'From $300'
  };

  var FROM_ADDONS = ['Paint Correction Stage 1', 'Paint Correction Stage 2'];
  var HIDE_WHEN_INCLUDED = {
    'Leather conditioning': true,
    'Engine bay detail': true,
    'Clay / decon boost': true
  };
  var selPkg = null;
  var selSize = 'sedan';
  var selZone = '1';
  var lastFocus = null;

  function travelFee(pkgName, zone) {
    if (!pkgName) return 0;
    if (pkgName === 'The Full Treatment' || pkgName === 'Onyx Platinum') return 0;
    if (zone === '1') return 0;
    if (zone === '2') {
      if (pkgName === 'The Quick Shine' || pkgName === 'The Clean Slate') return 15;
      return 0;
    }
    if (zone === '3') {
      if (pkgName === 'The Quick Shine' || pkgName === 'The Clean Slate' || pkgName === 'The Showroom' || pkgName === 'The Refresh') return 25;
      return 0;
    }
    return 0;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function addonLabel(name) {
    var p = ADDON_PRICES[name] || '';
    if (!p || p.indexOf('From') === 0 || p.indexOf('+') === 0) return p;
    return '+' + p;
  }

  function shownAddonPrice(name) {
    if (USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[name]) return '+$' + PAINT_FIXED[name][selSize];
    return addonLabel(name);
  }

  function addonAmount(el) {
    var name = el.dataset.name;
    if (USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[name]) return PAINT_FIXED[name][selSize];
    return parseInt(el.value, 10);
  }

  var wrap = document.getElementById('calc-packages');
  if (wrap) PKGS.forEach(function (pkg) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'calc-pkg-btn';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="pkg-label">' + esc(pkg.name) + '</span><span class="pkg-pr">$' + pkg.price + '</span>';
    b.addEventListener('click', function () {
      document.querySelectorAll('.calc-pkg-btn').forEach(function (x) {
        x.classList.remove('active');
        x.setAttribute('aria-pressed', 'false');
      });
      b.classList.add('active');
      b.setAttribute('aria-pressed', 'true');
      selPkg = pkg;
      updateCalc();
    });
    wrap.appendChild(b);
  });

  var calcSizes = document.getElementById('calc-sizes');
  if (calcSizes) calcSizes.addEventListener('click', function (e) {
    var btn = e.target.closest('.calc-size-btn');
    if (!btn || !btn.getAttribute('data-size')) return;
    document.querySelectorAll('#calc-sizes .calc-size-btn').forEach(function (x) {
      x.classList.remove('active');
      x.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    selSize = btn.getAttribute('data-size');
    updateCalc();
  });

  var calcAddons = document.getElementById('calc-addons');
  if (calcAddons) calcAddons.addEventListener('change', function () {
    updateCalc();
  });

  var calcZones = document.getElementById('calc-zones');
  if (calcZones) calcZones.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-zone]');
    if (!btn) return;
    document.querySelectorAll('#calc-zones [data-zone]').forEach(function (x) {
      x.classList.remove('active');
      x.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    selZone = btn.getAttribute('data-zone');
    updateCalc();
  });

  function updateAddonStates() {
    document.querySelectorAll('.calc-addon-label').forEach(function (label) {
      var inp = label.querySelector('input');
      var name = inp.dataset.name;
      var blocked = selPkg && INCLUDED[name] && INCLUDED[name].indexOf(selPkg.name) !== -1;
      var price = label.querySelector('.addon-price');
      if (blocked && HIDE_WHEN_INCLUDED[name]) {
        inp.checked = false;
        inp.disabled = true;
        label.hidden = true;
      } else if (blocked) {
        label.hidden = false;
        inp.checked = false;
        inp.disabled = true;
        label.classList.add('disabled');
        label.title = 'Already included in ' + selPkg.name;
        if (price) price.textContent = 'Included';
      } else {
        label.hidden = false;
        inp.disabled = false;
        label.classList.remove('disabled');
        label.title = '';
        if (USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[name]) inp.value = String(PAINT_FIXED[name][selSize]);
        if (price) price.textContent = shownAddonPrice(name);
      }
    });
  }

  var SIZE_LABELS = {
    sedan: 'Sedan / Coupe',
    midsize: 'Mid-size (incl. SUVs)',
    van: 'Large (vans & trucks)'
  };
  var ZONE_LABELS = {
    '1': 'Zone 1 — up to 15 miles from La Habra',
    '2': 'Zone 2 — 16–20 miles from La Habra',
    '3': 'Zone 3 — 21+ miles from La Habra'
  };

  function selectedAddons() {
    return Array.prototype.filter.call(
      document.querySelectorAll('.calc-addon-label input'),
      function (el) { return el.checked && !el.disabled; }
    );
  }

  function quoteParts() {
    updateAddonStates();
    if (!selPkg) return null;
    var base = selPkg.price;
    var up = selPkg.up[selSize] || 0;
    var checked = selectedAddons();
    var addTotal = checked.reduce(function (s, el) { return s + addonAmount(el); }, 0);
    var travel = travelFee(selPkg.name, selZone);
    var total = base + up + addTotal + travel;
    var hasFrom = checked.some(function (el) {
      return FROM_ADDONS.indexOf(el.dataset.name) !== -1 && !(USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[el.dataset.name]);
    });
    var addonBits = checked.map(function (el) {
      var val = (FROM_ADDONS.indexOf(el.dataset.name) !== -1 && !(USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[el.dataset.name]))
        ? (ADDON_PRICES[el.dataset.name] || ('+$' + el.value))
        : shownAddonPrice(el.dataset.name);
      return el.dataset.name + ' ' + val;
    });
    var sizeBit = SIZE_LABELS[selSize] + (up ? ' +$' + up : ' no upcharge');
    var zoneBit = ZONE_LABELS[selZone] + (travel ? ' +$' + travel : ' no travel charge');
    var details = selPkg.name + ' $' + base + ', ' + sizeBit + ', ' + (addonBits.length ? addonBits.join(', ') : 'no add-ons') + ', ' + zoneBit;
    return {
      base: base,
      up: up,
      travel: travel,
      total: total,
      totalText: '$' + total + (hasFrom ? '+' : ''),
      checked: checked,
      hasFrom: hasFrom,
      sizeLabel: SIZE_LABELS[selSize],
      zoneLabel: ZONE_LABELS[selZone],
      details: details + ', estimated total $' + total + (hasFrom ? '+' : '')
    };
  }

  function markCalcButtons() {
    document.querySelectorAll('.calc-pkg-btn').forEach(function (b) {
      var on = selPkg && b.textContent.indexOf(selPkg.name) !== -1;
      b.classList.toggle('active', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('#calc-sizes .calc-size-btn').forEach(function (b) {
      var on = b.getAttribute('data-size') === selSize;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('#calc-zones [data-zone]').forEach(function (b) {
      var on = b.getAttribute('data-zone') === selZone;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function prefillFormFromCalc() {
    var zoneSel = document.getElementById('travel-zone');
    if (zoneSel) {
      var zopt = Array.prototype.find.call(zoneSel.options, function (o) { return o.dataset.zone === selZone; });
      if (zopt) zoneSel.value = zopt.value;
    }
    if (!selPkg) return;
    var pkg = document.getElementById('package');
    var opt = Array.prototype.find.call(pkg.options, function (o) { return o.dataset.package === selPkg.name; });
    if (opt) pkg.value = opt.value;
    var vehicle = document.getElementById('vehicle');
    var vopt = Array.prototype.find.call(vehicle.options, function (o) { return o.dataset.size === selSize; });
    if (vopt) vehicle.value = vopt.value;
    var checked = selectedAddons();
    var addons = document.getElementById('addons');
    if (addons) addons.value = checked.map(function (el) {
      return el.dataset.name + ' (' + shownAddonPrice(el.dataset.name) + ')';
    }).join(', ');
    var quote = quoteParts();
    var totalField = document.getElementById('estimated-total');
    var detailsField = document.getElementById('quote-details');
    if (totalField) totalField.value = quote ? quote.totalText : '';
    if (detailsField) detailsField.value = quote ? quote.details : '';
  }

  function updateCalc() {
    var totalEl = document.getElementById('calc-total');
    var bdEl = document.getElementById('calc-breakdown');
    if (!totalEl || !bdEl) return;
    var quote = quoteParts();
    if (!quote) {
      totalEl.textContent = '$0';
      bdEl.innerHTML = '<div style="color:var(--text-muted);font-size:13px">Select a package above to see your quote.</div>';
      var emptyTotal = document.getElementById('estimated-total');
      var emptyDetails = document.getElementById('quote-details');
      if (emptyTotal) emptyTotal.value = '';
      if (emptyDetails) emptyDetails.value = '';
      return;
    }
    totalEl.textContent = quote.totalText;
    var rows = '<div class="calc-row"><span>' + esc(selPkg.name) + '</span><span>$' + quote.base + '</span></div>';
    if (quote.up) rows += '<div class="calc-row"><span>Size upcharge</span><span>+$' + quote.up + '</span></div>';
    quote.checked.forEach(function (el) {
      var val = (FROM_ADDONS.indexOf(el.dataset.name) !== -1 && !(USE_FIXED_PAINT_CORRECTION && PAINT_FIXED[el.dataset.name]))
        ? (ADDON_PRICES[el.dataset.name] || ('+$' + el.value))
        : shownAddonPrice(el.dataset.name);
      rows += '<div class="calc-row"><span>' + esc(el.dataset.name) + '</span><span>' + esc(val) + '</span></div>';
    });
    rows += '<div class="calc-row"><span>Travel (' + esc(ZONE_LABELS[selZone]) + ')</span><span>' + (quote.travel ? ('+$' + quote.travel) : 'Free') + '</span></div>';
    rows += '<div class="calc-row total"><span>Estimated Total</span><span>' + esc(quote.totalText) + '</span></div>';
    bdEl.innerHTML = rows;
    var mid = document.getElementById('midsize-note');
    var van = document.getElementById('van-note');
    if (mid) mid.textContent = selPkg.up.midsize ? ('+$' + selPkg.up.midsize) : 'No upcharge';
    if (van) van.textContent = selPkg.up.van ? ('+$' + selPkg.up.van) : 'No upcharge';
    prefillFormFromCalc();
  }

  function syncCalcFromForm() {
    if (!document.getElementById('calc-total')) return;
    var pkgSel = document.getElementById('package');
    if (!pkgSel) return;
    var pkgOpt = pkgSel.options[pkgSel.selectedIndex];
    var name = pkgOpt && pkgOpt.dataset.package;
    selPkg = name ? (PKGS.filter(function (p) { return p.name === name; })[0] || null) : null;
    var vehicle = document.getElementById('vehicle');
    var vopt = vehicle.options[vehicle.selectedIndex];
    if (vopt && vopt.dataset.size) selSize = vopt.dataset.size;
    var zoneSel = document.getElementById('travel-zone');
    var zopt = zoneSel.options[zoneSel.selectedIndex];
    if (zopt && zopt.dataset.zone) selZone = zopt.dataset.zone;
    markCalcButtons();
    updateCalc();
  }

  window.updateCalc = updateCalc;
  window.prefillFormFromCalc = prefillFormFromCalc;

  window.bookThisPackage = function (name) {
    if (!document.getElementById('calculator')) {
      window.location.href = '/book?package=' + encodeURIComponent(name);
      return;
    }
    var calcBtn = Array.prototype.find.call(document.querySelectorAll('.calc-pkg-btn'), function (b) {
      return b.textContent.indexOf(name) !== -1;
    });
    if (calcBtn) calcBtn.click();
    var calc = document.getElementById('calculator');
    if (calc) calc.scrollIntoView({behavior:'smooth'});
  };

  var bookRefresh = document.getElementById('book-refresh');
  if (bookRefresh) bookRefresh.addEventListener('click', function () { window.bookThisPackage('The Refresh'); });
  var openCalculator = document.getElementById('open-calculator');
  if (openCalculator) openCalculator.addEventListener('click', function () {
    var calc = document.getElementById('calculator');
    if (calc) calc.scrollIntoView({behavior:'smooth'});
    else window.location.href = '/packages#calculator';
  });

  // Restored files only. A card is shown only when markup, filename, or alt names the package.
  // A slider is shown only when both a before photo and an after photo are labeled.
  var GALLERY = [];

  function renderGallery() {
    var root = document.getElementById('gallery');
    var wrap = document.getElementById('gallery-groups');
    if (!root || !wrap) return;
    if (!GALLERY.length) return;
    wrap.innerHTML = '';
    var shown = 0;
    GALLERY.forEach(function (group, index) {
      if (!group.package) return;
      var hasPair = group.before && group.after;
      var hasPhoto = group.photo;
      if (!hasPair && !hasPhoto) return;
      var block = document.createElement('div');
      block.className = 'gallery-group';
      var title = document.createElement('h3');
      title.textContent = group.package;
      block.appendChild(title);
      if (hasPair) {
        var slider = document.createElement('div');
        slider.className = 'ba-slider';
        var before = document.createElement('img');
        before.src = group.before.src;
        before.alt = group.before.alt;
        before.width = group.before.width;
        before.height = group.before.height;
        before.loading = 'lazy';
        var afterWrap = document.createElement('div');
        afterWrap.className = 'ba-after';
        var after = document.createElement('img');
        after.src = group.after.src;
        after.alt = group.after.alt;
        after.width = group.after.width;
        after.height = group.after.height;
        after.loading = 'lazy';
        afterWrap.appendChild(after);
        var label = document.createElement('label');
        label.className = 'sr-only';
        label.setAttribute('for', 'ba-range-' + index);
        label.textContent = 'Show more of the before or after photo';
        var range = document.createElement('input');
        range.type = 'range';
        range.className = 'ba-range';
        range.id = 'ba-range-' + index;
        range.min = '0';
        range.max = '100';
        range.value = '50';
        function moveSlider() {
          afterWrap.style.width = range.value + '%';
          after.style.width = slider.clientWidth + 'px';
          after.style.maxWidth = 'none';
          after.style.height = before.clientHeight + 'px';
          after.style.objectFit = 'cover';
        }
        range.addEventListener('input', moveSlider);
        window.addEventListener('resize', moveSlider);
        slider.appendChild(before);
        slider.appendChild(afterWrap);
        slider.appendChild(label);
        slider.appendChild(range);
        block.appendChild(slider);
      } else if (hasPhoto) {
        var img = document.createElement('img');
        img.src = group.photo.src;
        img.alt = group.photo.alt;
        img.width = group.photo.width;
        img.height = group.photo.height;
        img.loading = 'lazy';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        block.appendChild(img);
      }
      var book = document.createElement('button');
      book.type = 'button';
      book.className = 'pkg-book-btn';
      book.textContent = 'Book this package';
      book.addEventListener('click', function () { window.bookThisPackage(group.package); });
      block.appendChild(book);
      wrap.appendChild(block);
      shown += 1;
    });
    root.hidden = shown === 0;
  }
  renderGallery();

  var calcBook = document.getElementById('calc-book');
  if (calcBook) calcBook.addEventListener('click', function (e) {
    if (document.getElementById('scheduleForm')) {
      prefillFormFromCalc();
      return;
    }
    e.preventDefault();
    var params = new URLSearchParams();
    if (selPkg) params.set('package', selPkg.name);
    var sizeBtn = document.querySelector('#calc-sizes .calc-size-btn.active .size-name');
    if (sizeBtn) params.set('vehicle', sizeBtn.textContent.trim());
    params.set('zone', selZone);
    var quote = quoteParts();
    if (quote) {
      params.set('total', quote.totalText);
      params.set('details', quote.details);
    }
    var chosen = selectedAddons();
    if (chosen.length) {
      params.set('addons', chosen.map(function (el) {
        return el.dataset.name + ' (' + shownAddonPrice(el.dataset.name) + ')';
      }).join(', '));
    }
    window.location.href = '/book?' + params.toString();
  });

  ['package', 'vehicle', 'travel-zone'].forEach(function (id) {
    var field = document.getElementById(id);
    if (!field) return;
    field.addEventListener('change', function () {
      syncCalcFromForm();
    });
  });

  var packageLists = document.getElementById('package-lists');
  if (packageLists) packageLists.addEventListener('click', function (e) {
    var btn = e.target.closest('.pkg-book-btn');
    if (!btn) return;
    var name = btn.getAttribute('data-package');
    var price = btn.getAttribute('data-price');
    if (!document.getElementById('scheduleForm')) {
      window.location.href = '/book?package=' + encodeURIComponent(name);
      return;
    }
    var sel = document.getElementById('package');
    var match = Array.prototype.find.call(sel.options, function (o) { return o.dataset.package === name; });
    if (match) sel.value = match.value;
    var calcBtn = Array.prototype.find.call(document.querySelectorAll('.calc-pkg-btn'), function (b) {
      return b.textContent.indexOf(name) !== -1;
    });
    if (calcBtn) calcBtn.click();
    var bookEl = document.getElementById('book');
    if (bookEl) bookEl.scrollIntoView({behavior:'smooth'});
    showToast(name + ' selected — ' + price);
  });

  function showToast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { t.classList.remove('show'); }, 3000);
  }

  var dateInput = document.getElementById('date');
  if (dateInput) {
    var today = new Date();
    var mm = String(today.getMonth() + 1).padStart(2, '0');
    var dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = today.getFullYear() + '-' + mm + '-' + dd;
  }

  function isMobileHandoff() {
    return /iPhone|Android|iPad|Mobile/i.test(navigator.userAgent);
  }

  function handoffUrl(msg) {
    if (isMobileHandoff()) return 'sms:7146505853?body=' + msg;
    return 'mailto:Onyxmobilewash@proton.me?subject=Booking Request - Onyx Mobile Wash&body=' + msg;
  }

  function track(eventName) {
    try {
      var body = new URLSearchParams();
      body.set('form-name', 'onyx-events');
      body.set('event', eventName);
      body.set('page', location.pathname || '/');
      body.set('bot-field', '');
      fetch('/', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: body.toString(),
        keepalive: true
      }).catch(function () {});
    } catch (err) {}
    if (typeof window.onyxTrack === 'function') {
      try { window.onyxTrack(eventName); } catch (err2) {}
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) track('call_click');
    else if (href.indexOf('sms:') === 0) track('text_click');
    else if (href.indexOf('mailto:') === 0) track('email_click');
  });

  function setFieldError(id, message) {
    var field = document.getElementById(id);
    var err = document.getElementById(id + '-error');
    if (err) err.textContent = message || '';
    if (field) {
      if (message) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    }
  }

  function clearFieldError(id) {
    setFieldError(id, '');
  }

  var dateField = document.getElementById('date');
  if (dateField) dateField.addEventListener('change', function () {
    var dateEl = document.getElementById('date');
    var todayMin = dateEl.min || '';
    setFieldError('date', dateEl.value && todayMin && dateEl.value < todayMin ? 'Choose a date that is today or later.' : '');
    var before = document.getElementById('time').value;
    syncTimeSlots();
    if (before && !document.getElementById('time').value) {
      setFieldError('time', "That time isn't available on that day. Choose another time.");
    } else if (document.getElementById('time').value) {
      setFieldError('time', timeErrorMessage());
    }
  });

  var bookingParams = new URLSearchParams(window.location.search);
  var cityPrefill = bookingParams.get('city');
  if (cityPrefill) {
    var addressPrefill = document.getElementById('address');
    if (addressPrefill && !addressPrefill.value) addressPrefill.value = cityPrefill;
  }
  function selectBy(id, attr, value) {
    var sel = document.getElementById(id);
    if (!sel || !value) return;
    var opt = Array.prototype.find.call(sel.options, function (o) {
      return (attr && o.dataset[attr] === value) || o.value === value || o.textContent.trim() === value;
    });
    if (opt) sel.value = opt.value;
  }
  selectBy('package', 'package', bookingParams.get('package'));
  selectBy('vehicle', '', bookingParams.get('vehicle'));
  selectBy('travel-zone', 'zone', bookingParams.get('zone'));
  if (bookingParams.get('addons') && document.getElementById('addons')) document.getElementById('addons').value = bookingParams.get('addons');
  if (bookingParams.get('total') && document.getElementById('estimated-total')) document.getElementById('estimated-total').value = bookingParams.get('total');
  if (bookingParams.get('details') && document.getElementById('quote-details')) document.getElementById('quote-details').value = bookingParams.get('details');

  ['fname', 'lname', 'phone', 'email', 'package', 'vehicle', 'travel-zone', 'time', 'address'].forEach(function (id) {
    var field = document.getElementById(id);
    if (!field) return;
    field.addEventListener('input', function () { clearFieldError(id); });
    field.addEventListener('change', function () { clearFieldError(id); });
  });

  function dateKind(value) {
    if (!value) return '';
    var parts = value.split('-');
    var day = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay();
    return (day === 0 || day === 6) ? 'weekend' : 'weekday';
  }

  function slotKind(value) {
    if (!value) return '';
    return value.indexOf('Saturday or Sunday') === 0 ? 'weekend' : 'weekday';
  }

  function syncTimeSlots() {
    var dateEl = document.getElementById('date');
    var timeEl = document.getElementById('time');
    var kind = dateKind(dateEl.value);
    var keep = false;
    Array.prototype.forEach.call(timeEl.options, function (opt) {
      if (!opt.value) { opt.hidden = false; opt.disabled = false; return; }
      var show = !kind || slotKind(opt.value) === kind;
      opt.hidden = !show;
      opt.disabled = !show;
      if (show && opt.value === timeEl.value) keep = true;
    });
    if (timeEl.value && !keep) timeEl.value = '';
  }

  function timeErrorMessage() {
    var date = document.getElementById('date').value.trim();
    var time = document.getElementById('time').value.trim();
    if (!time) return 'Choose a preferred time.';
    if (date && slotKind(time) !== dateKind(date)) return "That time isn't available on that day. Choose another time.";
    return '';
  }

  function addressOk(value) {
    return value.length >= 8 && /[0-9]/.test(value) && /[A-Za-z]/.test(value);
  }

  function formErrors() {
    var errors = [];
    function check(id, message) {
      if (!message) {
        clearFieldError(id);
        return;
      }
      setFieldError(id, message);
      errors.push(id);
    }
    var fname = document.getElementById('fname').value.trim();
    var lname = document.getElementById('lname').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var email = document.getElementById('email').value.trim();
    var pkg = document.getElementById('package').value.trim();
    var vehicle = document.getElementById('vehicle').value.trim();
    var zone = document.getElementById('travel-zone').value.trim();
    var date = document.getElementById('date').value.trim();
    var time = document.getElementById('time').value.trim();
    var address = document.getElementById('address').value.trim();
    var digits = phone.replace(/\D/g, '');
    var phoneOk = digits.length === 10 || (digits.length === 11 && digits.charAt(0) === '1');
    check('fname', fname ? '' : 'Enter your first name.');
    check('lname', lname ? '' : 'Enter your last name.');
    check('phone', !phone ? 'Enter your phone number.' : (phoneOk ? '' : 'Enter a phone number you can text or call.'));
    check('email', email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter an email address, or leave this blank.' : '');
    check('package', pkg ? '' : 'Choose a package.');
    check('vehicle', vehicle ? '' : 'Choose a vehicle size.');
    check('travel-zone', zone ? '' : 'Choose a travel zone.');
    var today = document.getElementById('date').min || '';
    check('date', !date ? 'Choose a preferred date.' : (today && date < today ? 'Choose a date that is today or later.' : ''));
    check('time', timeErrorMessage());
    check('address', addressOk(address) ? '' : 'Enter the street address and city.');
    return errors;
  }

  var scheduleForm = document.getElementById('scheduleForm');
  if (scheduleForm) scheduleForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.target;
    var errors = formErrors();
    if (errors.length) {
      var first = document.getElementById(errors[0]);
      if (first) first.focus();
      return;
    }
    syncCalcFromForm();
    var fname = document.getElementById('fname').value.trim();
    var lname = document.getElementById('lname').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var email = document.getElementById('email').value.trim();
    var pkg = document.getElementById('package').value;
    var vehicle = document.getElementById('vehicle').value;
    var travelZone = document.getElementById('travel-zone').value;
    var date = document.getElementById('date').value;
    var time = document.getElementById('time').value;
    var address = document.getElementById('address').value.trim();
    var notes = document.getElementById('notes').value.trim();
    var addons = document.getElementById('addons').value || 'None';
    var totalField = document.getElementById('estimated-total');
    var detailsField = document.getElementById('quote-details');
    var quote = quoteParts();
    var totalText = quote ? quote.totalText : ((totalField && totalField.value) || 'Not calculated');
    var details = quote ? quote.details : ((detailsField && detailsField.value) || '');
    if (totalField) totalField.value = totalText;
    if (detailsField) detailsField.value = details;
    var bot = form.querySelector('[name="bot-field"]');
    var botValue = bot ? bot.value : '';

    var msg = encodeURIComponent(
      'NEW BOOKING REQUEST\n\n' +
      'Name: ' + fname + ' ' + lname + '\n' +
      'Phone: ' + phone + '\n' +
      'Package: ' + pkg + '\n' +
      'Vehicle: ' + vehicle + '\n' +
      'Travel zone: ' + travelZone + '\n' +
      'Estimated total: ' + totalText + '\n' +
      'Quote details: ' + details + '\n' +
      'Date: ' + date + '\n' +
      'Time: ' + time + '\n' +
      'Address: ' + address + '\n' +
      'Notes: ' + notes + '\n' +
      'Email: ' + email + '\n' +
      'Add-ons: ' + addons
    );

    var url = handoffUrl(msg);
    var again = document.getElementById('open-again');
    var mobile = isMobileHandoff();
    again.href = url;
    again.textContent = mobile ? 'Send it by text' : 'Send it by email';

    var data = new URLSearchParams();
    data.set('form-name', 'booking');
    data.set('first-name', fname);
    data.set('last-name', lname);
    data.set('phone', phone);
    data.set('email', email);
    data.set('package', pkg);
    data.set('vehicle', vehicle);
    data.set('travel-zone', travelZone);
    data.set('date', date);
    data.set('time', time);
    data.set('address', address);
    data.set('add-ons', addons);
    data.set('estimated-total', totalText);
    data.set('quote-details', details);
    data.set('notes', notes);
    data.set('bot-field', botValue);
    fetch('/', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: data.toString(),
      keepalive: true
    }).catch(function () {});
    track('form_submit');

    document.getElementById('booking-form').style.display = 'none';
    var success = document.getElementById('successMsg');
    success.classList.add('show');
    var heading = document.getElementById('success-heading');
    if (heading) heading.focus();
  });

  var editRequest = document.getElementById('edit-request');
  if (editRequest) editRequest.addEventListener('click', function () {
    document.getElementById('successMsg').classList.remove('show');
    document.getElementById('booking-form').style.display = '';
    document.getElementById('fname').focus();
  });

  var modal = document.getElementById('quoteModal');
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');

  function focusable(root) {
    return Array.prototype.filter.call(
      root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled])'),
      function (el) { return !el.closest('.honeypot') && el.offsetParent !== null; }
    );
  }

  function openModal() {
    lastFocus = document.activeElement;
    document.getElementById('modal-slot').appendChild(document.getElementById('booking-panel'));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.getElementById('quote-close').focus();
  }

  function closeModal() {
    if (!modal.classList.contains('open')) return;
    document.getElementById('form-home').appendChild(document.getElementById('booking-panel'));
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  var openBooking = document.getElementById('open-booking');
  var quoteClose = document.getElementById('quote-close');
  if (modal && openBooking && quoteClose) {
  openBooking.addEventListener('click', openModal);
  quoteClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key !== 'Tab' || !modal.classList.contains('open')) return;
    var items = focusable(modal);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  }

  if (toggle && links) {
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.addEventListener('click', function (e) {
    if (!e.target.closest('a')) return;
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  });
  }

  var platCard = document.querySelector('.pkg [data-package="Onyx Platinum"]');
  if (platCard) {
    var platPkg = platCard.closest('.pkg');
    var platPrice = platPkg.querySelector('.pkg-price');
    if (platPrice) platPrice.textContent = '$' + PLATINUM_PRICE;
    platCard.setAttribute('data-price', '$' + PLATINUM_PRICE);
  }
  var platOpt = document.querySelector('#package option[data-package="Onyx Platinum"]');
  if (platOpt) {
    platOpt.value = 'Onyx Platinum — $' + PLATINUM_PRICE;
    platOpt.textContent = platOpt.value;
  }

  var headlineGrid = document.getElementById('package-grid');
  var moreGrid = document.getElementById('more-package-grid');
  var moreBtn = document.getElementById('more-packages');
  if (headlineGrid && moreGrid && moreBtn) {
  var cards = Array.prototype.slice.call(headlineGrid.children);
  var head = [];
  var rest = [];
  cards.forEach(function (card) {
    var name = card.querySelector('[data-package]').getAttribute('data-package');
    if (HEADLINE_PACKAGES.indexOf(name) !== -1) head.push(card);
    else rest.push(card);
  });
  head.sort(function (a, b) {
    return HEADLINE_PACKAGES.indexOf(a.querySelector('[data-package]').getAttribute('data-package')) -
      HEADLINE_PACKAGES.indexOf(b.querySelector('[data-package]').getAttribute('data-package'));
  });
  head.forEach(function (card) { headlineGrid.appendChild(card); });
  rest.forEach(function (card) { moreGrid.appendChild(card); });
  if (!rest.length) moreBtn.hidden = true;
  moreBtn.addEventListener('click', function () {
    var open = moreGrid.hidden;
    moreGrid.hidden = !open;
    moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    moreBtn.textContent = open ? 'Show the 3 featured packages' : 'Compare all 6 packages';
  });
  }

  updateAddonStates();

  function fitReviewText(root) {
    if (!root) return;
    root.querySelectorAll('.review-text').forEach(function (text) {
      var btn = text.nextElementSibling;
      if (!btn || !btn.classList.contains('review-read')) return;
      if (btn.getAttribute('aria-expanded') === 'true') return;
      if (text.closest('details') && !text.closest('details').open) return;
      text.classList.add('is-clamped');
      var clipped = text.scrollHeight > text.clientHeight + 1;
      if (!clipped) {
        text.classList.remove('is-clamped');
        btn.hidden = true;
      } else {
        btn.hidden = false;
      }
    });
  }
  var reviewSection = document.getElementById('reviews');
  var allReviews = document.getElementById('all-reviews');
  fitReviewText(reviewSection);
  window.addEventListener('resize', function () { fitReviewText(reviewSection); });
  if (allReviews) {
    allReviews.addEventListener('toggle', function () {
      if (allReviews.open) requestAnimationFrame(function () { fitReviewText(allReviews); });
    });
  }
  if (reviewSection) {
    reviewSection.addEventListener('click', function (e) {
      var btn = e.target.closest('.review-read');
      if (!btn) return;
      var text = document.getElementById(btn.getAttribute('aria-controls'));
      if (!text) return;
      var open = btn.getAttribute('aria-expanded') === 'true';
      if (open) {
        text.classList.add('is-clamped');
        btn.textContent = 'Read more';
        btn.setAttribute('aria-expanded', 'false');
      } else {
        text.classList.remove('is-clamped');
        btn.textContent = 'Read less';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  var lightbox = document.getElementById('review-lightbox');
  var lightboxImg = document.getElementById('review-lightbox-img');
  document.querySelectorAll('#gallery .gallery-photos').forEach(function (row) {
    row.querySelectorAll('img').forEach(function (img) {
      if (img.closest('.review-photo')) return;
      var open = document.createElement('button');
      open.type = 'button';
      open.className = 'review-photo';
      open.setAttribute('data-full', img.getAttribute('src'));
      img.parentNode.insertBefore(open, img);
      open.appendChild(img);
    });
    var figs = row.querySelectorAll('figure');
    if (!figs.length) return;
    var dots = document.createElement('div');
    dots.className = 'gallery-dots';
    figs.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gallery-dot';
      dot.setAttribute('aria-label', 'Photo ' + (i + 1));
      dot.addEventListener('click', function () {
        row.scrollTo({left: figs[i].offsetLeft - row.offsetLeft, behavior: 'smooth'});
      });
      dots.appendChild(dot);
    });
    row.insertAdjacentElement('afterend', dots);
    function mark() {
      var width = figs[0].getBoundingClientRect().width + 10;
      var index = Math.max(0, Math.min(figs.length - 1, Math.round(row.scrollLeft / width)));
      Array.prototype.forEach.call(dots.children, function (dot, n) {
        dot.classList.toggle('on', n === index);
      });
    }
    row.addEventListener('scroll', mark);
    mark();
  });

  if (lightbox && lightboxImg) {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.review-photo');
      if (!btn) return;
      var img = btn.querySelector('img');
      lightboxImg.src = btn.getAttribute('data-full');
      lightboxImg.alt = img ? img.alt : '';
      lightbox.showModal();
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('review-lightbox-close')) lightbox.close();
    });
    lightbox.addEventListener('close', function () {
      lightboxImg.removeAttribute('src');
    });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var heroMedia = document.querySelector('.hero-media');
  if (heroMedia && !reduceMotion && !saveData) window.addEventListener('load', function () {
    var heroVideo = document.createElement('video');
    heroVideo.className = 'hero-video';
    heroVideo.autoplay = true;
    heroVideo.muted = true;
    heroVideo.loop = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('playsinline', '');
    heroVideo.preload = 'metadata';
    heroVideo.poster = '/images/foam-hero-480.webp';
    heroVideo.setAttribute('aria-hidden', 'true');
    var heroSource = document.createElement('source');
    heroSource.src = '/videos/foam-hero.mp4';
    heroSource.type = 'video/mp4';
    heroVideo.appendChild(heroSource);
    heroMedia.insertBefore(heroVideo, heroMedia.querySelector('.hero-shade'));
  });

  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealNodes = document.querySelectorAll('section:not(.hero-wrap):not(.bleed-hero), .photo-band');
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(revealNodes, function (node) {
      node.classList.add('reveal');
      revealObserver.observe(node);
    });
    var bandImg = document.querySelector('.photo-band img');
    if (bandImg) {
      window.addEventListener('scroll', function () {
        var rect = bandImg.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        bandImg.style.transform = 'translate3d(0,' + ((rect.top - window.innerHeight / 2) * -0.06) + 'px,0)';
      }, { passive: true });
    }
  }
})();