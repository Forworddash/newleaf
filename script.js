// LeafWorks Software: site interactions
(function () {
  document.documentElement.classList.add('js');

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Pricing tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.price-tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (next === null) return;
      e.preventDefault();
      selectTab(tabs[(next + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) selectTab(tabs[0]);

  // ESTIMATOR: ballpark price for automations & custom apps.
  // Prices come from the value="" of each option in index.html. Range is total x 0.9 to x 1.3.
  var estForm = document.getElementById('est-form');
  var estSummary = '';
  function money(n) {
    var step = n < 2000 ? 50 : 100;
    return '$' + (Math.round(n / step) * step).toLocaleString('en-CA');
  }
  function updateEstimate() {
    var type = estForm.querySelector('input[name="est-type"]:checked').value;
    estForm.querySelectorAll('[data-for]').forEach(function (group) {
      group.hidden = group.getAttribute('data-for') !== type;
    });
    var size = estForm.querySelector('input[name="est-size-' + type + '"]:checked');
    var total = Number(size.value);
    var extras = [];
    estForm.querySelectorAll('[data-for="' + type + '"] input[type="checkbox"]:checked').forEach(function (cb) {
      total += Number(cb.value);
      extras.push(cb.getAttribute('data-label'));
    });
    var low = total * 0.9, high = total * 1.3;
    var time = total < 1000 ? 'About 1 week' : total < 3000 ? '2–4 weeks' : total < 8000 ? '4–6 weeks' : '6–10 weeks';
    var support = type === 'auto' ? '$75/month' : 'From $99/month';
    var range = money(low) + '–' + money(high).slice(1);
    document.getElementById('est-range').textContent = range;
    document.getElementById('est-time').textContent = time;
    document.getElementById('est-support').textContent = support;
    estSummary =
      'Estimator: ' + (type === 'auto' ? 'Automation' : 'Custom app') + ', ' + size.getAttribute('data-label') +
      (extras.length ? '. Needs: ' + extras.join(', ') : '') + '. Ballpark ' + range + '.';
    document.getElementById('est-cta').setAttribute('data-interest', type === 'auto'
      ? (total >= 1200 ? 'Workflow Automation' : 'Quick Automation')
      : 'Custom App or Tool');
  }
  if (estForm) {
    estForm.addEventListener('change', updateEstimate);
    updateEstimate();
    document.getElementById('est-cta').addEventListener('click', function () {
      var msg = document.querySelector('#contact-form textarea[name="message"]');
      if (msg) msg.value = estSummary + '\n\n' + msg.value.replace(/^Estimator:.*\n*/, '');
    });
  }

  // Buttons with data-interest pre-select the form dropdown
  var interest = document.getElementById('interest');
  document.querySelectorAll('[data-interest]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-interest');
      for (var i = 0; i < interest.options.length; i++) {
        if (interest.options[i].text === value) { interest.selectedIndex = i; break; }
      }
    });
  });

  // Contact form
  var EMAIL = 'hello@leafworkssoftware.ca';
  var form = document.getElementById('contact-form');
  var status = form.querySelector('.form-status');
  var submit = form.querySelector('button[type="submit"]');

  function setStatus(msg, cls) {
    status.textContent = msg;
    status.className = 'form-status' + (cls ? ' ' + cls : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Validate
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (field) {
      var valid = field.value.trim() !== '' && (field.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
      field.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { setStatus('Please fill in your name, a valid email and a message.', 'err'); return; }
    if (form.querySelector('.hp').value) return; // spam bot

    var data = new FormData(form);

    // No Formspree ID yet: fall back to opening the visitor's email app
    if (form.action.indexOf('YOUR_FORM_ID') !== -1) {
      var body =
        'Name: ' + data.get('name') + '\n' +
        'Business: ' + (data.get('business') || '-') + '\n' +
        'Email: ' + data.get('email') + '\n' +
        'Interested in: ' + data.get('interest') + '\n\n' +
        data.get('message');
      window.location.href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent('Website enquiry: ' + data.get('interest')) +
        '&body=' + encodeURIComponent(body);
      setStatus('Opening your email app…', 'ok');
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('');

    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        form.reset();
        setStatus('Thanks! Your message has been sent. We\'ll be in touch within one business day.', 'ok');
      })
      .catch(function () {
        setStatus('Something went wrong. Please email us directly at ' + EMAIL + '.', 'err');
      })
      .finally(function () {
        submit.disabled = false;
        submit.textContent = 'Send message';
      });
  });

  form.querySelectorAll('input, textarea').forEach(function (f) {
    f.addEventListener('input', function () { f.classList.remove('invalid'); });
  });
})();
