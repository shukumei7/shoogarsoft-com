// Pay-button switch for /services/ pages.
// One Stripe Payment Link per package. An empty value hides that package's
// "Pay and start" button and shows its quote-only line instead: leave a link
// empty to launch quote-only, or blank it to pause paid starts (then redeploy;
// deactivating the link in Stripe alone leaves a dead button). See docs/deploy.md.
window.SERVICE_LINKS = {
  "ai-plan": "",
  "ai-feasibility": "",
  "node-diagnosis": "",
  "node-upgrade": "",
  "it-fix": "",
  "it-checkup": ""
};

document.addEventListener('DOMContentLoaded', function () {
  var links = window.SERVICE_LINKS;
  document.querySelectorAll('[data-pkg]').forEach(function (el) {
    var url = links[el.getAttribute('data-pkg')];
    if (url && url.indexOf('https://buy.stripe.com/') === 0) {
      el.setAttribute('href', url);
      el.removeAttribute('hidden');
    }
  });
  document.querySelectorAll('[data-pkg-quote-only]').forEach(function (el) {
    var url = links[el.getAttribute('data-pkg-quote-only')];
    if (url && url.indexOf('https://buy.stripe.com/') === 0) el.setAttribute('hidden', '');
  });
});
