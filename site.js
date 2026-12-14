// De rustige beweging bij het in beeld komen staat in de CSS (scroll-driven animations, src/styles/site.css): geen
// JavaScript, dus geen extra werk bij het laden.

// De schuif in het voorbeeldscherm op Home: het woord verandert mee, net als in de app (10 standen, elk woord twee).
(function () {
  var schuif = document.querySelector('.schuif');
  if (!schuif) return;
  var woorden = (schuif.getAttribute('data-woorden') || '').split('|');
  var uit = document.querySelector('.woordje');
  function zet() {
    var w = Number(schuif.value);
    schuif.style.setProperty('--vul', ((w - 1) / 9) * 100 + '%');
    var woord = woorden[Math.min(woorden.length - 1, Math.floor((w - 1) / 2))];
    if (uit) uit.textContent = woord;
    schuif.setAttribute('aria-valuetext', woord);
  }
  schuif.addEventListener('input', zet);
  zet();
})();

// Het menu op kleine schermen: dicht na het kiezen van een link of met Escape.
(function () {
  var menu = document.querySelector('.menuknop');
  if (!menu) return;
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.removeAttribute('open'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.hasAttribute('open')) { menu.removeAttribute('open'); menu.querySelector('summary').focus(); }
  });
})();
