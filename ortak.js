/* Derslerin ortak parçaları: şıklı test, deneme sınavı, etkinlik listesi ve çerçevesi.
   o.govde()    içeriğin çizileceği kutu
   o.testler()  seçili hafta ve düzeydeki sorular (sik[0] doğru cevaptır)
   o.ek(q)      sorunun altındaki kod ya da devre (yoksa null)
   o.bicim(s)   düz metin parçasını biçimler, liste döndürür
   o.cozdu / o.cozuldu / o.don  ilerleme ve geri dönüş */
F.araclar = function (o) {
  "use strict";
  var el = F.el, koy = F.koy, TEST_SAYISI = 10, DENEME_SAYISI = 20, tus = null;
  function karistir(d) { d = d.slice(); for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
  function odak(s) { var d = o.govde().querySelector(s); if (d) d.focus({ preventScroll: true }); }
  function dugme(ad, is, ana) { return el("button", { class: "dugme" + (ana ? " ana" : ""), type: "button", onclick: is }, ad); }
  // Ters tırnak içindeki parçalar kod olarak yazılır.
  function yazi(s) { return s.split("`").reduce(function (d, p, i) { return d.concat(i % 2 ? el("code", {}, p) : o.bicim ? o.bicim(p) : p); }, []); }
  function ac(baslik, icerik, acik) { return el("details", { class: "ac", open: !!acik }, [el("summary", {}, baslik), el("div", {}, icerik)]); }
  function dogruMesaj(m) { return el("p", { class: "dogru-mesaj" }, [el("strong", {}, "Doğru. ")].concat(m || [])); }
  function yanlisMesaj(m) { return el("p", { class: "yanlis-mesaj" }, m); }
  function donus() { return el("button", { class: "duz", type: "button", onclick: o.don }, "Etkinliklere dön"); }
  function sahne(baslik, sayac, icerik, oran) {
    koy(o.govde(), el("div", { class: "sahne" }, [
      el("div", { class: "sahne-ust" }, [el("h2", { tabindex: "-1" }, baslik), el("span", { class: "sayac" }, sayac)]),
      oran === undefined ? null : el("progress", { max: "1", value: oran, "aria-label": "İlerleme" })].concat(icerik)));
  }
  function soruGovde(q) { return [el("p", { class: "soru-metin uzun", tabindex: "-1" }, yazi(q.s)), o.ek(q)]; }
  function sikMetni(q, s) { return el("span", q.c ? { class: "mono" } : {}, yazi(s)); }
  function harfTus(l, sec) { return function (e) { var i = "1234".indexOf(e.key); if (i < 0) i = "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i > -1 && i < l.length) sec(i); }; }
  function kacanlar(l) { return el("ul", { class: "kacanlar" }, l.map(function (q) { return el("li", {}, ac(yazi(q.s), [o.ek(q), el("p", {}, [el("strong", {}, "Doğru cevap: "), sikMetni(q, q.sik[0])]), el("p", {}, yazi(q.a))])); })); }

  function testOyna(liste) {
    var l = liste ? karistir(liste) : [], no = 0, dogru = 0, yanlis = [];
    if (!liste) { var h = o.testler(); l = karistir(h.filter(function (q) { return !o.cozuldu(q); })).concat(karistir(h.filter(o.cozuldu))).slice(0, TEST_SAYISI); }
    function ciz() {
      if (no === l.length) return bitir();
      var q = l[no], sik = karistir(q.sik), cevap = false, altta = el("div", { class: "geri", role: "status" });
      var dug = sik.map(function (s, i) { return el("button", { class: "sik", type: "button", onclick: function () { sec(i); } }, [el("b", {}, "ABCD"[i]), sikMetni(q, s), el("i", {})]); });
      function sec(i) {
        if (cevap) return; cevap = true; var ok = sik[i] === q.sik[0];
        if (ok) { dogru++; o.cozdu(q); } else yanlis.push(q);
        dug.forEach(function (d, j) { d.disabled = true; if (sik[j] === q.sik[0]) { d.classList.add("dogru"); d.lastChild.textContent = "Doğru"; } else if (j === i) { d.classList.add("yanlis"); d.lastChild.textContent = "Senin seçimin"; } });
        koy(altta, [el("p", {}, [el("strong", {}, ok ? "Doğru. " : "Yanlış. ")].concat(yazi(q.a))), el("div", {}, dugme(no + 1 === l.length ? "Sonucu gör" : "Sonraki soru", function () { no++; ciz(); }, true))]);
        odak(".geri .dugme");
      }
      tus = harfTus(sik, sec);
      sahne("Şıklı sorular", (no + 1) + " / " + l.length, [el("div", { class: "soru" }, [el("p", { class: "soluk" }, o.duzeyAd[q.z])].concat(soruGovde(q), el("div", { class: "siklar" }, dug), altta)), donus()], no / l.length);
      odak(".soru-metin");
    }
    function bitir() {
      tus = null;
      sahne("Sonuç", l.length + " soruda " + dogru + " doğru", [el("div", { class: "sonuc" }, [el("p", {}, yanlis.length ? "Yanlışlarına bir daha bak:" : "Hepsi doğru."), yanlis.length ? kacanlar(yanlis) : null,
        el("div", { class: "dugmeler" }, [yanlis.length ? dugme("Yanlışlarımı tekrar sor", function () { testOyna(yanlis); }, true) : null, dugme("Yeni sorular", function () { testOyna(); }, !yanlis.length)])]), donus()], 1);
      odak("h2");
    }
    ciz();
  }
  function denemeOyna() {
    var l = karistir(o.testler()).slice(0, DENEME_SAYISI).map(function (q) { return { q: q, s: karistir(q.sik), c: null }; }), no = 0;
    function ciz(odakla) {
      var x = l[no], bos = l.filter(function (y) { return y.c === null; }).length, son = no === l.length - 1;
      function sec(i) { x.c = i; ciz('.sik[aria-pressed="true"]'); }
      tus = harfTus(x.s, sec);
      sahne("Deneme sınavı", (no + 1) + " / " + l.length, [el("div", { class: "soru" }, soruGovde(x.q).concat(el("div", { class: "siklar" }, x.s.map(function (s, i) {
        return el("button", { class: "sik", type: "button", "aria-pressed": String(x.c === i), onclick: function () { sec(i); } }, [el("b", {}, "ABCD"[i]), sikMetni(x.q, s)]);
      })))), el("div", { class: "dugmeler" }, [no ? dugme("Önceki", function () { no--; ciz(".soru-metin"); }) : null, dugme(son ? "Sınavı bitir" : "Sonraki", function () { if (son) bitir(); else { no++; ciz(".soru-metin"); } }, true)]),
        el("p", { class: "soluk" }, bos ? bos + " soru boş" : "Bütün soruları cevapladın."), donus()], (l.length - bos) / l.length);
      odak(odakla);
    }
    function bitir() {
      tus = null;
      var k = l.filter(function (x) { return x.c === null || x.s[x.c] !== x.q.sik[0]; }), bos = k.filter(function (x) { return x.c === null; }).length, d = l.length - k.length;
      l.forEach(function (x) { if (k.indexOf(x) < 0) o.cozdu(x.q); });
      sahne("Puanın " + Math.round(100 * d / l.length), d + " doğru, " + (k.length - bos) + " yanlış, " + bos + " boş", [el("div", { class: "sonuc" }, [el("p", {}, k.length ? "Bir daha bakman gereken sorular:" : "Hepsi doğru."), k.length ? kacanlar(k.map(function (x) { return x.q; })) : null,
        el("div", { class: "dugmeler" }, dugme("Yeni deneme", denemeOyna, true))]), donus()], 1);
      odak("h2");
    }
    ciz(".soru-metin");
  }
  /* Tek tek çözülen etkinliklerin çerçevesi: ilk çözülmemişten başlar, kolaydan zora gider.
     ciz(x, altta) sorunun parçalarını döndürür, sonucu altta kutusuna yazar. */
  function etkinlik(l, baslik, ciz, ekYazi) {
    var i = Math.max(0, l.findIndex(function (x) { return !o.cozuldu(x); }));
    function goster(yon) {
      var x = l[i], altta = el("div", { class: "yigin sonuc-alani", role: "status" });
      var parca = ciz(x, altta);
      sahne(baslik, (i + 1) + " / " + l.length, [el("div", { class: "calisma yigin" }, [
        el("div", {}, [el("p", { class: "soluk" }, o.duzeyAd[x.z] + (ekYazi ? ekYazi(x) : "") + (o.cozuldu(x) ? ", çözüldü" : "")), el("h3", { tabindex: "-1" }, yazi(x.b))])
      ].concat(parca, altta, el("div", { class: "dugmeler" }, [
        i ? dugme("Önceki", function () { i--; goster(true); }) : null,
        i < l.length - 1 ? dugme("Sonraki", function () { i++; goster(true); }) : null]))), donus()], (i + 1) / l.length);
      odak("h3"); if (yon) o.govde().scrollIntoView({ block: "start" });
    }
    goster(false);
  }
  /* ---- Etkinlik listesi ---- */
  var CIZIM = {
    test: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="8" y="8" width="74" height="15" rx="4"/><rect x="8" y="28" width="74" height="15" rx="4" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><rect x="8" y="48" width="74" height="15" rx="4"/></g><path d="M66 35l4 4 7-8" fill="none" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    deneme: '<rect x="18" y="4" width="54" height="64" rx="4" fill="var(--kagit)" stroke="var(--kenar)"/><g fill="none" stroke="var(--kenar)"><circle cx="30" cy="20" r="4"/><circle cx="30" cy="36" r="4" fill="var(--vurgu)" stroke="var(--vurgu)"/><circle cx="30" cy="52" r="4"/><path d="M42 20h20M42 36h20M42 52h14" stroke-width="3" stroke-linecap="round"/></g>',
    hata: '<g stroke="var(--kenar)" stroke-width="3" stroke-linecap="round"><path d="M10 14h50M18 28h40M10 58h34"/></g><path d="M18 43h36" stroke="var(--yanlis)" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="40" r="11" fill="none" stroke="var(--yanlis)" stroke-width="3"/><path d="M74 48l8 9" stroke="var(--yanlis)" stroke-width="3" stroke-linecap="round"/>'
  };
  function kart(cizim, ad, aciklama, sayi, is) {
    var b = el("button", { class: "oyun", type: "button", disabled: !is, onclick: is });
    b.innerHTML = '<svg viewBox="0 0 90 72" aria-hidden="true">' + cizim + "</svg>";
    b.append(el("span", {}, [el("strong", {}, ad), el("span", {}, aciklama), el("span", { class: "sayi" }, sayi)]));
    return b;
  }
  function duzeySecici(secili, degisti) {
    return el("div", { class: "araclar" }, el("fieldset", { class: "secici" }, [el("legend", { class: "gizli-metin" }, "Düzey")].concat([["hepsi", "Hepsi"]].concat(Object.keys(o.duzeyAd).map(function (s) { return [s, o.duzeyAd[s]]; })).map(function (s) {
      return el("label", {}, [el("input", { type: "radio", name: "duzey", checked: secili === s[0], onchange: function () { degisti(s[0]); } }), s[1]]);
    }))));
  }
  document.addEventListener("keydown", function (e) {
    var g = o.govde();
    if (!tus || !g || !g.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input,textarea")) return;
    tus(e);
  });
  return { karistir: karistir, odak: odak, dugme: dugme, yazi: yazi, ac: ac, dogruMesaj: dogruMesaj, yanlisMesaj: yanlisMesaj, donus: donus, sahne: sahne, testOyna: testOyna, denemeOyna: denemeOyna, etkinlik: etkinlik, CIZIM: CIZIM, kart: kart, duzeySecici: duzeySecici, denemeSayisi: DENEME_SAYISI, tusBirak: function (f) { tus = f || null; } };
};
