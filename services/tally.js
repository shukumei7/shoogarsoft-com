// Tally form embeds for /services/ pages.
// Quote form: 0VOzlP ("Ask for a quote", hidden field: service).
// Intake form: GelagO ("Tell me about the job", hidden field: package).
// Each placeholder holds a plain link to the form, so the form still works
// without JavaScript; this script swaps the link for an embedded form.
// Load after links.js: the thanks page uses SERVICE_LINKS' keys as the list
// of known package IDs.
(function () {
  var FORMS = { quote: '0VOzlP', intake: 'GelagO' };

  // The package ID from ?pkg=, or '' when it is missing or unknown
  // (someone opened the thanks page without paying, or the URL was edited).
  function intakePackage() {
    var pkg = new URLSearchParams(window.location.search).get('pkg') || '';
    var known = Object.keys(window.SERVICE_LINKS || {});
    return known.indexOf(pkg) >= 0 ? pkg : '';
  }

  // The form's hidden-field values: service on the quote form, package on intake.
  function formParams(box) {
    var kind = box.getAttribute('data-tally');
    var params = new URLSearchParams();
    if (kind === 'quote') params.set('service', box.getAttribute('data-service') || '');
    if (kind === 'intake') {
      var pkg = intakePackage();
      if (pkg) params.set('package', pkg);
    }
    return params;
  }

  function embedUrl(box) {
    var params = formParams(box);
    ['alignLeft', 'hideTitle', 'transparentBackground', 'dynamicHeight'].forEach(function (k) {
      params.set(k, '1');
    });
    return 'https://tally.so/embed/' + FORMS[box.getAttribute('data-tally')] + '?' + params.toString();
  }

  function setSrcDirectly() {
    document.querySelectorAll('iframe[data-tally-src]').forEach(function (f) {
      if (!f.src) f.src = f.getAttribute('data-tally-src');
    });
  }

  function mount() {
    var boxes = document.querySelectorAll('[data-tally]');
    if (!boxes.length) return;
    boxes.forEach(function (box) {
      var kind = box.getAttribute('data-tally');
      if (!FORMS[kind]) return;
      var frame = document.createElement('iframe');
      frame.setAttribute('data-tally-src', embedUrl(box));
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('title', kind === 'quote' ? 'Ask for a quote' : 'Tell me about the job');
      box.insertBefore(frame, box.firstChild);
      // Keep the plain link under the form: if tally.so is blocked (privacy
      // extension, office filter) the frame stays empty and this is the way in.
      var link = box.querySelector('.quote-fallback a');
      if (link) {
        var qs = formParams(box).toString();
        link.href = 'https://tally.so/r/' + FORMS[kind] + (qs ? '?' + qs : '');
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Form not showing? Open it in a new tab';
      }
    });
    var script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.onload = function () {
      if (window.Tally && typeof window.Tally.loadEmbeds === 'function') window.Tally.loadEmbeds();
      else setSrcDirectly();
    };
    script.onerror = setSrcDirectly;
    document.body.appendChild(script);
  }

  // Count quote submissions in Plausible (goal "Quote submitted").
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://tally.so' || typeof e.data !== 'string') return;
    if (e.data.indexOf('Tally.FormSubmitted') < 0) return;
    try {
      var msg = JSON.parse(e.data);
      if (msg.payload && msg.payload.formId === FORMS.quote && window.plausible) {
        window.plausible('Quote submitted');
      }
    } catch (err) { /* not a Tally message */ }
  });

  document.addEventListener('DOMContentLoaded', mount);
})();
