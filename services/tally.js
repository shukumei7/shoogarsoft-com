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

  function embedUrl(box) {
    var kind = box.getAttribute('data-tally');
    var params = new URLSearchParams({
      alignLeft: '1', hideTitle: '1', transparentBackground: '1', dynamicHeight: '1'
    });
    if (kind === 'quote') params.set('service', box.getAttribute('data-service') || '');
    if (kind === 'intake') {
      var pkg = intakePackage();
      if (pkg) params.set('package', pkg);
    }
    return 'https://tally.so/embed/' + FORMS[kind] + '?' + params.toString();
  }

  function mount() {
    var boxes = document.querySelectorAll('[data-tally]');
    if (!boxes.length) return;
    boxes.forEach(function (box) {
      if (!FORMS[box.getAttribute('data-tally')]) return;
      var frame = document.createElement('iframe');
      frame.setAttribute('data-tally-src', embedUrl(box));
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('title', box.getAttribute('data-tally') === 'quote' ? 'Ask for a quote' : 'Tell me about the job');
      box.replaceChildren(frame);
    });
    var script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.onload = function () { window.Tally.loadEmbeds(); };
    script.onerror = function () {
      document.querySelectorAll('iframe[data-tally-src]').forEach(function (f) {
        f.src = f.getAttribute('data-tally-src');
      });
    };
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
