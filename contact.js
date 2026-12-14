// Het contactformulier: controleren, versturen naar de Edge Function "contact" en een duidelijke bevestiging tonen.
// Dezelfde regels als supabase/functions/contact/logica.js; de server controleert alles nog een keer.
(function () {
  var form = document.getElementById('contact');
  if (!form) return;
  var geladen = Date.now();
  var fouten = JSON.parse(form.getAttribute('data-fouten'));
  var melding = document.getElementById('melding');
  var knop = form.querySelector('button[type=submit]');
  var knopTekst = knop.innerHTML;
  var EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
  var TELEFOON = /^[0-9+()\-\s.]{6,40}$/;

  function waarde(naam) {
    var el = form.elements[naam];
    return el ? String(el.value || '').trim() : '';
  }
  function gegevens() {
    return {
      naam: waarde('naam'), organisatie: waarde('organisatie'), functie: waarde('functie'), email: waarde('email'),
      telefoon: waarde('telefoon'), medewerkers: waarde('medewerkers'), soort: waarde('soort'), bericht: waarde('bericht'),
      akkoord: form.elements.akkoord.checked, website: waarde('website'), tijd: Date.now() - geladen,
      taal: form.getAttribute('data-taal'),
    };
  }
  function controleer(d) {
    var fout = [];
    ['naam', 'organisatie', 'functie'].forEach(function (v) { if (!d[v]) fout.push(v); });
    if (!EMAIL.test(d.email)) fout.push('email');
    if (d.telefoon && !TELEFOON.test(d.telefoon)) fout.push('telefoon');
    if (!d.medewerkers) fout.push('medewerkers');
    if (!d.soort) fout.push('soort');
    var links = (d.bericht.match(/https?:\/\/|www\./gi) || []).length;
    if (d.bericht.length > 5000 || links > 3 || (d.soort === 'vraag' && !d.bericht)) fout.push('bericht');
    if (!d.akkoord) fout.push('akkoord');
    return fout;
  }
  function toonFouten(lijst) {
    ['naam', 'organisatie', 'functie', 'email', 'telefoon', 'medewerkers', 'soort', 'bericht', 'akkoord'].forEach(function (v) {
      var uit = document.getElementById(v + '-fout');
      var fout = lijst.indexOf(v) >= 0;
      if (uit) uit.textContent = fout ? fouten[v] : '';
      var el = document.getElementById(v);
      if (el) { if (fout) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    });
    if (lijst.length) {
      toonMelding(fouten.samen);
      var eerste = lijst[0] === 'soort' ? form.querySelector('input[name=soort]') : document.getElementById(lijst[0]);
      if (eerste) eerste.focus();
    }
  }
  function toonMelding(tekst) {
    melding.textContent = tekst;
    melding.hidden = !tekst;
  }
  function bezig(aan) {
    knop.disabled = aan;
    knop.innerHTML = aan ? form.getAttribute('data-bezig') : knopTekst;
  }

  // Na een fout: de melding bij een veld verdwijnt zodra het goed is.
  form.addEventListener('input', function (e) {
    var naam = e.target.name;
    if (!naam || !document.getElementById(naam + '-fout') || !document.getElementById(naam + '-fout').textContent) return;
    if (controleer(gegevens()).indexOf(naam) < 0) {
      document.getElementById(naam + '-fout').textContent = '';
      e.target.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    toonMelding('');
    var d = gegevens();
    var lijst = controleer(d);
    toonFouten(lijst);
    if (lijst.length) return;
    bezig(true);
    fetch(form.getAttribute('data-adres'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(d),
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (b) { return { status: r.status, body: b }; });
      })
      .then(function (a) {
        bezig(false);
        if (a.status === 200 && a.body.ok) {
          form.hidden = true;
          var bedankt = document.getElementById('bedankt');
          bedankt.hidden = false;
          bedankt.focus();
          bedankt.scrollIntoView({ block: 'center', behavior: 'auto' });
          return;
        }
        if (a.status === 400 && a.body.velden && a.body.velden.length) return toonFouten(a.body.velden);
        toonMelding(a.status === 429 ? fouten.tevaak : fouten.server);
      })
      .catch(function () {
        bezig(false);
        toonMelding(fouten.netwerk);
      });
  });
})();
