// Pay-button switch for /services/ pages.
// One Stripe Payment Link per package. An empty value hides that package's
// "Pay and start" button and shows its quote-only line instead: leave a link
// empty to launch quote-only, or blank it to pause paid starts (then redeploy;
// deactivating the link in Stripe alone leaves a dead button). See docs/deploy.md.
window.SERVICE_LINKS = {
  "ai-plan": "https://buy.stripe.com/5kQcMX3VK1R54Wk0nrbbG03",
  "ai-feasibility": "https://buy.stripe.com/7sY3cnboc1R5bkIeehbbG04",
  "node-diagnosis": "https://buy.stripe.com/aFafZ93VK7bp1K8eehbbG05",
  "node-upgrade": "https://buy.stripe.com/5kQ3cn8c08ft1K80nrbbG06",
  "it-fix": "https://buy.stripe.com/00wdR177W7bp88wgmpbbG07",
  "it-checkup": "https://buy.stripe.com/aFadR14ZO67l60oc69bbG08"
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
