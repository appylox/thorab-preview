/* Shared behaviour: enquiry mailto + PWA install */
(function () {
  var d = document;
  var form = d.getElementById('enquiryForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var subject = 'Website enquiry from ' + (f.get('name') || '');
    var body = 'Name: ' + (f.get('name') || '') + '\nEmail: ' + (f.get('email') || '') + '\nPhone: ' + (f.get('phone') || '') + '\n\n' + (f.get('message') || '');
    location.href = 'mailto:thorab.labs@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  /* PWA */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  var btn = d.getElementById('installBtn');
  var help = d.getElementById('installHelp');
  if (!btn) return;
  var deferred = null;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  // Always show the Install Now button on the homepage.
  btn.hidden = false;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
  });
  window.addEventListener('appinstalled', function () { btn.hidden = true; if (help) help.hidden = true; });
  btn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; });
      return;
    }
    if (!help) return;
    var ua = navigator.userAgent || '';
    var ios = /iphone|ipad|ipod/i.test(ua);
    help.textContent = ios
      ? 'To install: tap the Share button in Safari, then tap "Add to Home Screen".'
      : 'To install: open the browser menu and choose "Install app" or "Add to Home screen".';
    help.hidden = false;
  });
})();
