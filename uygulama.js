/* Giriş, ders listesi, temalar ve sayfa geçişleri */
window.F = (function () {
  "use strict";
  var TEMALAR = [["sabah", "Sabah"], ["keten", "Keten"], ["deniz", "Deniz"], ["gece", "Gece"]];
  var DURUM = { acik: "Çalışmaya hazır", hazirlaniyor: "Not var, hazırlanıyor", bekleniyor: "Not bekleniyor" };
  var bellek = {};

  // Tarayıcı kaydı kapalıysa site yine çalışır, yalnızca hatırlamaz.
  function oku(a) { try { var v = localStorage.getItem("final." + a); return v === null ? (bellek[a] || null) : v; } catch (e) { return bellek[a] || null; } }
  function yaz(a, v) { bellek[a] = v; try { localStorage.setItem("final." + a, v); } catch (e) {} }

  // Metinler hep textContent ile girer; girilen ad HTML olarak çalışmaz.
  function el(etiket, oz, cocuk) {
    var d = document.createElement(etiket);
    Object.keys(oz || {}).forEach(function (k) {
      var v = oz[k];
      if (v === false || v === null || v === undefined) return;
      if (k.slice(0, 2) === "on") d.addEventListener(k.slice(2), v);
      else if (k === "checked" || k === "value") d[k] = v;
      else d.setAttribute(k, v === true ? "" : v);
    });
    [].concat(cocuk === undefined ? [] : cocuk).forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) d.append(c);
    });
    return d;
  }
  function koy(kap, c) { kap.replaceChildren.apply(kap, [].concat(c).filter(Boolean)); }

  var sayfa = document.getElementById("sayfa"), ust = document.getElementById("ust"), uyari = document.getElementById("uyari");
  function ad() { return oku("ad") || ""; }

  /* ---- Sınav tarihi ve geri sayım (Türkiye saati) ---- */
  var AYLAR = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
  var GUNLER = "Pazar Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi".split(" ");
  var BELIRSIZ = "Henüz belli değil";
  function an(d, saat) { return Date.parse(d.gun + "T" + saat + ":00+03:00"); }
  function takvim(d) { var p = d.gun.split("-").map(Number); return { gun: p[2], ay: AYLAR[p[1] - 1], yil: p[0], ad: GUNLER[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] }; }
  function gunYaz(d) { if (!d.gun) return BELIRSIZ; var t = takvim(d); return t.gun + " " + t.ay + " " + t.ad; }
  function saatYaz(d) { return d.bas ? d.bas.replace(":", ".") + " – " + d.bit.replace(":", ".") : BELIRSIZ; }
  function bitisik(m) { return el("span", { class: "bitisik" }, m); }
  function kalan(d) {
    if (!d.gun) return null;
    var simdi = Date.now(), fark = an(d, d.bas) - simdi;
    if (fark <= 0) return { bitti: simdi >= an(d, d.bit), basladi: true };
    var dk = Math.ceil(fark / 60000);
    return { gun: Math.floor(dk / 1440), saat: Math.floor(dk % 1440 / 60), dakika: dk % 60 };
  }
  function kalanYaz(d) {
    var k = kalan(d);
    if (!k) return BELIRSIZ;
    if (k.basladi) return k.bitti ? "Sınav bitti" : "Sınav başladı";
    return (k.gun ? k.gun + " gün " : "") + (k.gun || k.saat ? k.saat + " saat " : "") + k.dakika + " dakika";
  }
  // Ekrandaki sayaçlar: her biri kendini yeniler, ekrandan kalkınca unutulur.
  var sayaclar = [];
  function sayacEkle(dugum, yenile) { yenile(dugum); sayaclar.push({ d: dugum, y: yenile }); return dugum; }
  function sayaclariYenile() { sayaclar = sayaclar.filter(function (s) { if (!s.d.isConnected) return false; s.y(s.d); return true; }); }
  function yaziYaz(d, m) { if (d.textContent !== m) d.textContent = m; }
  function kalanSpan(d) { return sayacEkle(el("span", { class: "kalan" }), function (n) { yaziYaz(n, kalanYaz(d)); }); }
  setInterval(sayaclariYenile, 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) sayaclariYenile(); });

  function siradakiCiz() {
    var kutu = el("section", { class: "sirada", "aria-label": "Sıradaki sınav" }), cizili;
    return sayacEkle(kutu, function () {
      var d = window.DERSLER.filter(function (x) { return x.gun && !kalan(x).bitti; }).sort(function (a, b) { return an(a, a.bas) - an(b, b.bas); })[0];
      var k = d && kalan(d), anahtar = d ? d.id + (k.basladi ? "+" : "") : "yok";
      if (anahtar !== cizili) {
        cizili = anahtar;
        if (!d) { koy(kutu, el("p", {}, "Tarihi belli olan sınavların hepsi bitti.")); return; }
        var t = takvim(d);
        koy(kutu, [
          el("div", { class: "takvim", style: "--kaplik:var(--k-" + d.id + ")", "aria-hidden": "true" }, [el("span", {}, t.ay + " " + t.yil), el("strong", {}, String(t.gun)), el("span", {}, t.ad)]),
          el("div", { class: "sirada-ders" }, [el("p", { class: "soluk" }, k.basladi ? "Şu anda sınav var" : "Sıradaki sınav"), el("h2", {}, d.ad), el("p", {}, [gunYaz(d) + ", ", bitisik(saatYaz(d)), d.sinif ? ", " : null, d.sinif ? bitisik(d.sinif) : null])]),
          k.basladi ? el("p", { class: "basladi" }, "Sınav başladı") : el("dl", { class: "geri-sayim" }, ["gun", "saat", "dakika"].map(function (b) {
            return el("div", {}, [el("dd", { "data-b": b }), el("dt", {}, b === "gun" ? "gün" : b)]);
          }))
        ]);
      }
      if (d && !k.basladi) ["gun", "saat", "dakika"].forEach(function (b) { yaziYaz(kutu.querySelector('[data-b="' + b + '"]'), String(k[b])); });
    });
  }

  function etiketSatiri(b, deger, elyazisi) {
    return el("span", { class: "satir" }, [el("span", {}, b), el("span", { class: elyazisi ? "elyazisi" : null }, deger)]);
  }

  /* Geri düğmesi bir üst ekrana götürür: etkinlikten etkinlik listesine, dersten ders listesine. */
  var geriYolu = "";
  var geri = el("button", { class: "dugme geri-dugme", type: "button", hidden: true, onclick: function () { location.hash = geriYolu; } }, "Geri");
  geri.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 12 20" width="10" height="17" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  function geriYaz(yol, icDerinlik) {
    geri.hidden = !yol;
    document.body.classList.toggle("derste", !!yol);
    if (!yol) return;
    var icte = yol.length > icDerinlik && yol[icDerinlik];
    geriYolu = icte ? yol.slice(0, icDerinlik).join("/") : "";
    geri.setAttribute("aria-label", icte ? "Geri, etkinliklere dön" : "Geri, ders listesine dön");
  }

  function ustCiz() {
    ust.hidden = false;
    var secili = document.documentElement.dataset.tema;
    koy(ust, el("div", { class: "ust-ic" }, [
      geri,
      el("a", { class: "marka", href: "#" }, "Final Defteri"),
      el("fieldset", { class: "temalar" }, [el("legend", { class: "gizli-metin" }, "Tema")].concat(TEMALAR.map(function (t) {
        return el("label", { class: "tema", title: t[1] }, [
          el("input", { type: "radio", name: "tema", value: t[0], checked: secili === t[0], "aria-label": t[1], onchange: function () {
            document.documentElement.dataset.tema = t[0]; yaz("tema", t[0]);
          } }),
          el("span", { "data-tema": t[0] })
        ]);
      })))
    ]));
  }

  function girisCiz() {
    ust.hidden = true;
    document.title = "Final Defteri";
    var hata = el("p", { class: "hata", id: "ad-hata", role: "alert" });
    var kutu = el("input", { id: "ad", name: "ad", type: "text", maxlength: "40", autocomplete: "name", "aria-describedby": "ad-hata", value: ad() });
    koy(sayfa, el("form", { class: "giris", novalidate: true, onsubmit: function (o) {
      o.preventDefault();
      var v = kutu.value.replace(/\s+/g, " ").trim();
      if (!v) { hata.textContent = "Devam etmek için adınızı yazın."; kutu.setAttribute("aria-invalid", "true"); kutu.focus(); return; }
      yaz("ad", v); yaz("onay", "1"); F.ziyaret.giris(); ustCiz(); yonlendir();
    } }, [
      el("h1", {}, "Lütfen siteden faydalanabilmek için adınızı girin"),
      el("div", { class: "defter" }, el("div", { class: "etiket" }, [
        el("label", { for: "ad" }, "Adı soyadı"), kutu, hata
      ])),
      F.ziyaret.acik ? el("p", { class: "soluk giris-not" }, "Adın ve sitede geçirdiğin süre kaydedilir, siteyi hazırlayan kişi görür.") : null,
      el("button", { class: "dugme ana", type: "submit" }, "Derslere geç")
    ]));
    kutu.focus();
  }

  function engelCiz() {
    ust.hidden = true;
    document.title = "Final Defteri";
    if (uyari.open) uyari.close();
    koy(sayfa, el("div", { class: "engel" }, [
      el("h1", { tabindex: "-1" }, "Bu siteye girişin engellendi"),
      el("p", {}, "Bir yanlışlık olduğunu düşünüyorsan siteyi seninle paylaşan kişiye yaz.")
    ]));
    sayfa.querySelector("h1").focus();
  }

  function uyariAc(d) {
    var hazir = d.durum === "hazirlaniyor";
    koy(uyari, [
      el("h2", { id: "uyari-baslik" }, d.ad),
      el("p", {}, hazir
        ? "Hocanın verdiği notlar var. Bu ders siteye henüz eklenmedi, hazırlanınca buradan açılacak."
        : "Hoca bu ders için henüz çalışma kâğıdı veya sınav hakkında bilgi vermemiştir. Verince burada paylaşılacak."),
      d.gun ? el("p", { class: "soluk" }, "Sınav " + gunYaz(d) + ", " + saatYaz(d) + (d.sinif ? ", " + d.sinif : "") + ".") : null,
      d.gun ? el("p", { class: "soluk" }, [kalan(d).basladi ? null : "Kalan süre: ", kalanSpan(d)]) : null,
      d.ek ? el("p", { class: "soluk" }, d.ek) : null,
      el("button", { class: "dugme ana", type: "button", onclick: function () { uyari.close(); } }, "Tamam")
    ]);
    uyari.showModal();
  }
  uyari.addEventListener("click", function (o) { if (o.target === uyari) uyari.close(); });

  function derslerCiz() {
    document.title = "Dersler | Final Defteri";
    koy(sayfa, [
      el("div", { class: "bas" }, [
        el("div", {}, [
          el("h1", { tabindex: "-1" }, "Merhaba " + ad()),
          el("p", { class: "soluk" }, "Çalışmak istediğin dersin defterini aç.")
        ]),
        el("button", { class: "duz", type: "button", onclick: function () { girisCiz(); } }, "Adı değiştir")
      ]),
      siradakiCiz(),
      el("ul", { class: "dersler" }, window.DERSLER.map(function (d) {
        return el("li", {}, el("button", { class: "defter", type: "button", style: "--kaplik:var(--k-" + d.id + ")", onclick: function () {
          if (d.durum === "acik") location.hash = d.id; else uyariAc(d);
        } }, el("span", { class: "etiket" }, [
          el("span", { class: "etiket-ders" }, d.ad),
          etiketSatiri("Adı", ad(), true),
          etiketSatiri("Sınav", gunYaz(d)),
          etiketSatiri("Saat", saatYaz(d)),
          etiketSatiri("Sınıf", d.sinif || BELIRSIZ),
          d.gun ? etiketSatiri("Kalan", kalanSpan(d)) : etiketSatiri("Kalan", BELIRSIZ),
          el("span", { class: "durum" }, DURUM[d.durum])
        ])));
      }))
    ]);
  }

  var onceki = null;
  function yonlendir() {
    if (F.ziyaret.engelli()) { engelCiz(); return; }
    // Kayıt açıkken bilgilendirmeyi görmeyen eski ziyaretçiye giriş ekranı bir kez daha çıkar.
    if (!ad() || (F.ziyaret.acik && !oku("onay"))) { girisCiz(); return; }
    if (ust.hidden) ustCiz();
    var yol = location.hash.replace(/^#\/?/, "").split("/");
    var ders = window.DERSLER.find(function (d) { return d.id === yol[0] && d.durum === "acik"; });
    var ekran = ders && F.ekranlar[ders.id];
    geriYaz(ekran ? yol : null, ders && ders.id === "elektronik" ? 2 : 3);
    if (ekran) ekran(sayfa, yol.slice(1), ders); else derslerCiz();
    if (onceki !== null && onceki !== yol[0]) {
      window.scrollTo(0, 0);
      var h = sayfa.querySelector("h1"); if (h) h.focus({ preventScroll: true });
    }
    onceki = yol[0];
  }
  window.addEventListener("hashchange", yonlendir);

  return { el: el, koy: koy, oku: oku, yaz: yaz, gunYaz: gunYaz, saatYaz: saatYaz, kalanSpan: kalanSpan, bitisik: bitisik, kalan: kalan, ekranlar: {},
    baslat: function () { F.ziyaret.degisince(yonlendir); if (oku("onay")) F.ziyaret.giris(); yonlendir(); } };
})();
