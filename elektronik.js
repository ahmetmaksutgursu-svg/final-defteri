/* Elektronik Devreler: notlar, hocanın sorusu ve devre çözme etkinlikleri */
(function () {
  "use strict";
  var el = F.el, koy = F.koy, V = window.ELEKTRONIK, VBE = 0.7;
  var DUZEY = { temel: "Temel", orta: "Orta", sinav: "Sınav tarzı" }, SIRA = Object.keys(DUZEY);
  var kok, ders, bolum, tur, govde;
  var duzey = F.oku("elektronik.duzey"); if (!DUZEY[duzey]) duzey = "hepsi";
  var cozulen; try { cozulen = new Set(JSON.parse(F.oku("elektronik.cozulen") || "[]")); } catch (e) { cozulen = new Set(); }

  var SORULAR = {
    testler: V.testler, hata: V.hata, denklem: V.denklem,
    coz: [
      { z: "temel", b: V.benzer[0].b, d: V.benzer[0].d },
      { z: "orta", b: "Hocanın devresi, bu kez kendin", d: V.hoca },
      { z: "orta", b: V.benzer[1].b, d: V.benzer[1].d },
      { z: "sinav", b: V.benzer[2].b, d: V.benzer[2].d },
      { z: "sinav", b: V.ters.b, ters: V.ters }
    ]
  };
  Object.keys(SORULAR).forEach(function (t) { SORULAR[t].forEach(function (x, i) { x.id = t + ":" + i; }); });
  // Rastgele üretilen soruların kimliği yoktur, ilerlemeye yazılmaz.
  function cozdu(x) { if (!x.id) return; cozulen.add(x.id); F.yaz("elektronik.cozulen", JSON.stringify(Array.from(cozulen))); }
  function sorular(t) {
    return SORULAR[t].filter(function (x) { return duzey === "hepsi" || x.z === duzey; }).sort(function (a, b) { return SIRA.indexOf(a.z) - SIRA.indexOf(b.z); });
  }
  function git(b, t) { location.hash = ["elektronik", b, t].filter(Boolean).join("/"); }

  var A = F.araclar({
    govde: function () { return govde; }, bicim: bicim, duzeyAd: DUZEY, cozdu: cozdu,
    testler: function () { var l = sorular("testler"); return tur === "deneme" ? l.concat(uretilen()) : l; },
    ek: function (q) { return q.d ? devre(q.d) : null; },
    cozuldu: function (x) { return cozulen.has(x.id); }, don: function () { git("calis"); }
  });
  var karistir = A.karistir, odak = A.odak, dugme = A.dugme, yazi = A.yazi, ac = A.ac, dogruMesaj = A.dogruMesaj, yanlisMesaj = A.yanlisMesaj, sahne = A.sahne, donus = A.donus;

  /* ---- Yazım: I_B alt indisli, 10^−6 üslü görünür ---- */
  function bicim(s) {
    var d = [], son = 0;
    // Sayı ile birimi ve çarpımlar satır sonunda bölünmez.
    s = s.replace(/β + 1/g, "β\u00a0+\u00a01").replace(/ · /g, "\u00a0·\u00a0").replace(/(\d) (?=(?:kΩ|mA|µA|V)(?![\wçğıöşü]))/g, "$1\u00a0").replace(/ = (?=[\d−…])/g, "\u00a0=\u00a0");
    s.replace(/([IVR])_([A-Z]{1,2})|10\^(−?\d)/g, function (m, harf, alt, us, yer) {
      if (yer > son) d.push(s.slice(son, yer));
      d.push(el("span", { class: "im" }, harf ? [harf, el("sub", {}, alt)] : ["10", el("sup", {}, us)]));
      son = yer + m.length; return m;
    });
    if (son < s.length) d.push(s.slice(son));
    return d;
  }
  // İçinde sözcük olmayan eşitlikler formül satırıdır.
  function formulMu(s) { return s.indexOf("=") > -1 && !/[a-zçğıöşü]{3,}/.test(s); }
  function paragraflar(l) { return l.map(function (p) { return el("p", formulMu(p) ? { class: "formul" } : {}, yazi(p)); }); }
  function sayi(v, b) { if (Math.abs(v) < 0.5 * Math.pow(10, -b)) return "0"; return v.toFixed(b).replace("-", "−").replace(".", ","); }
  function kisa(v) { return String(+v.toFixed(3)).replace("-", "−").replace(".", ","); }

  /* ---- Devre hesabı: V, kΩ, mA; I_B µA ---- */
  function hesap(d) {
    var ib = (d.vcc - VBE) / (d.rb + (d.beta + 1) * d.re), ic = d.beta * ib, ie = (d.beta + 1) * ib;
    var ve = d.re * ie, vc = d.vcc - d.rc * ic, vb = ve + VBE;
    return { ib: ib * 1000, ic: ic, ie: ie, ve: ve, vb: vb, vc: vc, vce: vc - ve, vbc: vb - vc };
  }
  var AD = { ib: "I_B", ic: "I_C", ie: "I_E", vce: "V_CE", ve: "V_E", vb: "V_B", vc: "V_C", vbc: "V_BC" }, HEPSI = Object.keys(AD);
  function birimi(k) { return k === "ib" ? "µA" : k[0] === "i" ? "mA" : "V"; }
  function degerYaz(k, v) { return sayi(v, k === "ib" ? 1 : 2) + " " + birimi(k); }
  F.elektronikHesap = hesap;

  // Her büyüklük için formül ve sayılı hali. Sonuçlar yuvarlanmamış değerlerden yazılır.
  function yol(k, d, h) {
    var b1 = d.beta + 1, t = function (x) { return degerYaz(x, h[x]); };
    var re = !!d.re;
    return {
      ib: re ? ["(V_CC − V_BE) / (R_B + (β + 1) · R_E)", "(" + kisa(d.vcc) + " − 0,7) / (" + kisa(d.rb) + " + " + b1 + " · " + kisa(d.re) + ") = " + kisa(d.vcc - VBE) + " V / " + kisa(d.rb + b1 * d.re) + " kΩ ≈ " + t("ib")]
        : ["(V_CC − V_BE) / R_B", kisa(d.vcc - VBE) + " V / " + kisa(d.rb) + " kΩ ≈ " + t("ib")],
      ic: ["β · I_B", d.beta + " · " + t("ib") + " ≈ " + t("ic")],
      ie: ["(β + 1) · I_B", b1 + " · " + t("ib") + " ≈ " + t("ie")],
      vce: re ? ["V_CC − R_C · I_C − R_E · I_E", kisa(d.vcc) + " − " + kisa(d.rc) + " · " + sayi(h.ic, 2) + " − " + kisa(d.re) + " · " + sayi(h.ie, 2) + " ≈ " + t("vce")]
        : ["V_CC − R_C · I_C", kisa(d.vcc) + " − " + kisa(d.rc) + " · " + sayi(h.ic, 2) + " ≈ " + t("vce")],
      ve: re ? ["R_E · I_E", kisa(d.re) + " kΩ · " + t("ie") + " ≈ " + t("ve")] : ["R_E yok, emiter doğrudan toprakta", "0 V"],
      vb: ["V_E + V_BE", sayi(h.ve, 2) + " + 0,7 ≈ " + t("vb")],
      vc: ["V_CC − R_C · I_C", kisa(d.vcc) + " − " + kisa(d.rc) + " · " + sayi(h.ic, 2) + " ≈ " + t("vc")],
      vbc: ["V_B − V_C", sayi(h.vb, 2) + " − " + sayi(h.vc, 2) + " ≈ " + t("vbc")]
    }[k];
  }

  /* ---- Sayı girişi ---- */
  var CARPAN = { "V": 1, "mV": 1e-3, "A": 1e3, "mA": 1, "µA": 1e-3, "kΩ": 1, "Ω": 1e-3 };
  // "40,1", "40.1 µA", "−13,27 V" okunur. Birim yazılmazsa kutunun yanındaki birim sayılır.
  function oku(s, birim) {
    var m = s.trim().replace(/[−–]/g, "-").replace(/\s+/g, "").match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))([a-zµμωΩ]*)$/i);
    if (!m) return null;
    var v = parseFloat(m[1].replace(",", "."));
    if (!m[2]) return v;
    var b = m[2].toLowerCase().replace("ohm", "ω").replace("\u03bc", "µ").replace(/^u/, "µ");
    var ad = Object.keys(CARPAN).filter(function (a) { return a.toLowerCase() === b; })[0];
    if (!ad || ad.slice(-1) !== birim.slice(-1)) return null;
    return v * CARPAN[ad] / CARPAN[birim];
  }
  function yakin(a, b, oran) { return Math.abs(a - b) <= Math.abs(b) * oran + 1e-9; }

  // Sık yapılan yanlışlar: [yanlış sonuç, açıklama]
  function tuzaklar(k, d, h) {
    var payda = d.rb + (d.beta + 1) * d.re, ib = h.ib / 1000;
    return {
      ib: (d.re ? [[1000 * (d.vcc - VBE) / d.rb, "R_E'yi unutmuşsun. Paydaya (β + 1) · R_E de girer."], [1000 * (d.vcc - VBE) / (d.rb + d.re), "R_E'yi (β + 1) ile çarpmayı unutmuşsun."]] : [])
        .concat([[1000 * d.vcc / payda, "0,7 V'u kaynaktan çıkarmayı unutmuşsun."], [1000 * (d.vcc + VBE) / payda, "0,7 V toplanmaz, kaynaktan çıkarılır."]]),
      ic: [[h.ie, "Bu I_E. I_C için β ile çarp, β + 1 ile değil."]],
      ie: [[h.ic, "Bu I_C. I_E için β + 1 ile çarp."], [h.ic - ib, "I_B çıkarılmaz, eklenir: I_E = I_C + I_B."]],
      vce: d.re ? [[h.vc, "Bu V_C. V_CE için R_E · I_E'yi de çıkar."], [h.vc + h.ve, "R_E · I_E de çıkarılır, eklenmez."]] : [],
      ve: [],
      vb: [[h.ve - VBE, "0,7 V eklenir: baz, emiterden yüksektedir."], [h.ve, "Bu V_E. Üstüne 0,7 V ekle."]],
      vc: [[d.rc * h.ic, "Bu, R_C'nin üstündeki gerilim. V_CC'den çıkar."], [d.vcc + d.rc * h.ic, "R_C · I_C kaynaktan çıkarılır, eklenmez."]],
      vbc: []
    }[k];
  }
  function satir(k, d) {
    var h = hesap(d), y = yol(k, d, h);
    // Gerilimlerde I_E yerine I_C alınması da kabul edilir (tahtadaki gibi).
    var tol = k[0] === "i" ? 0.006 * h[k] : 0.02 + 0.005 * Math.abs(h[k]) + (k === "vc" ? 0 : h.ib / 1000 * d.re);
    return { ad: AD[k], birim: birimi(k), deger: h[k], tol: tol, formul: y[0], sayili: y[1], tuzak: tuzaklar(k, d, h) };
  }
  function tersSatir(t) {
    var ib = t.ic / t.beta, ie = (t.beta + 1) * ib, rb = (t.vcc - VBE - t.re * ie) / ib;
    return { ad: "R_B", birim: "kΩ", deger: rb, tol: rb * 0.01, formul: "(V_CC − V_BE − R_E · I_E) / I_B",
      sayili: "I_B = " + kisa(t.ic) + " mA / " + t.beta + " = " + kisa(ib * 1000) + " µA, I_E = " + (t.beta + 1) + " · " + kisa(ib * 1000) + " µA = " + kisa(ie) + " mA, R_B = (" + kisa(t.vcc) + " − 0,7 − " + kisa(t.re * ie) + ") V / " + kisa(ib) + " mA = " + kisa(rb) + " kΩ",
      tuzak: [[(t.vcc - VBE) / ib, "R_E üzerindeki gerilimi de çıkarman gerekir."], [t.vcc / ib, "V_BE'yi ve R_E üzerindeki gerilimi çıkarmayı unutmuşsun."]] };
  }

  /* Sayı kutuları: boş bırakılanlar beklenir, yanlışın nedeni söylenir. */
  function girisler(liste, altta, bitince) {
    var kutular = liste.map(function (x, i) {
      var mesaj = el("p", { class: "satir-mesaj", id: "m-" + i }), yolu = el("div", { class: "satir-yol" });
      var g = el("input", { type: "text", inputmode: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-describedby": "m-" + i, oninput: function () { this.classList.remove("dogru", "yanlis"); this.removeAttribute("aria-invalid"); mesaj.textContent = ""; },
        onkeydown: function (o) { if (o.key !== "Enter") return; o.preventDefault(); bak(true); } });
      var goster = el("button", { class: "duz", type: "button", "aria-expanded": "false", onclick: function () {
        var acik = yolu.childNodes.length > 0;
        koy(yolu, acik ? [] : [el("p", { class: "formul" }, yazi(formulMu("=" + x.formul) ? x.ad + " = " + x.formul : x.formul)), x.sayili ? el("p", {}, yazi(x.sayili)) : null]);
        this.textContent = acik ? "Nasıl?" : "Gizle"; this.setAttribute("aria-expanded", String(!acik));
      } }, "Nasıl?");
      return { x: x, g: g, m: mesaj, d: el("div", { class: "giris-satir" }, [el("label", {}, [el("span", {}, yazi(x.ad)), el("span", { class: "giris-kutu" }, [g, el("span", { class: "birim" }, x.birim)])]), goster, mesaj, yolu]) };
    });
    function neden(x, v) {
      var t = (x.tuzak || []).filter(function (t) { return Math.abs(v - t[0]) <= Math.max(Math.abs(t[0]) * 0.004, x.birim === "V" ? x.tol : 0) && Math.abs(t[0]) > 1e-6; })[0];
      if (t) return t[1];
      if (x.deger && yakin(-v, x.deger, 0.006)) return "Sayı doğru, işareti ters.";
      if ([1e3, 1e-3, 1e6, 1e-6].some(function (c) { return x.deger && yakin(v, x.deger * c, 0.006); })) return "Sayı doğru, birimi " + x.birim + " olacak.";
      if (x.deger && yakin(v, x.deger, 0.03)) return "Çok yakın. Ara sonuçları daha az yuvarla.";
      return "Doğru değil. Takılırsan \"Nasıl?\" düğmesine bas.";
    }
    function bak(ilerle) {
      var n = 0, dolu = 0, ilkEksik = null;
      kutular.forEach(function (k) {
        var bos = !k.g.value.trim(), v = bos ? null : oku(k.g.value, k.x.birim), ok = v !== null && Math.abs(v - k.x.deger) <= k.x.tol + 1e-9;
        k.g.classList.toggle("dogru", ok); k.g.classList.toggle("yanlis", !bos && !ok);
        if (!bos && !ok) k.g.setAttribute("aria-invalid", "true"); else k.g.removeAttribute("aria-invalid");
        koy(k.m, bos || ok ? [] : yazi(v === null ? "Yalnız sayı yaz, örneğin 2,01." : neden(k.x, v)));
        if (ok) n++; if (!bos) dolu++; if (!ok && !ilkEksik) ilkEksik = k.g;
      });
      if (n === kutular.length) { koy(altta, dogruMesaj(kutular.length > 1 ? "Hepsini buldun." : null)); bitince(); }
      else koy(altta, dolu && kutular.length === 1 ? [] : dolu ? el("p", n === dolu ? {} : { class: "yanlis-mesaj" }, kutular.length + " sonuçtan " + n + " tanesi doğru.") : el("p", {}, "Önce bulduğun sonuçları yaz."));
      if (ilerle && ilkEksik) ilkEksik.focus();
    }
    return [el("div", { class: "girisler" }, kutular.map(function (k) { return k.d; })), el("div", { class: "dugmeler sol" }, dugme("Kontrol et", function () { bak(false); }, true))];
  }

  /* ---- Çizimler ---- */
  function simge(x, y, s, oz) {
    var m = s.match(/^([IVR])_(\w+)$/);
    return '<text x="' + x + '" y="' + y + '"' + (oz || "") + ">" + (m ? m[1] + '<tspan dy="4" font-size="11">' + m[2] + "</tspan>" : s) + "</text>";
  }
  function direnc(x, y) { return "M" + x + " " + y + "v4l7 3.5l-14 7l14 7l-14 7l14 7l-14 7l7 3.5v4"; }
  function ok(x, y) { return '<path class="uc" d="M' + (x - 5) + " " + (y - 5) + "h10l-5 9z" + '"/>'; }
  function svg(genis, yuksek, etiket, ic) {
    var k = el("div", { class: "devre", role: "img", "aria-label": etiket });
    k.innerHTML = '<svg viewBox="0 0 ' + genis + " " + yuksek + '" aria-hidden="true">' + ic + "</svg>";
    return k;
  }
  // Emiter ucu ve gövde: devrede ve tek başına çizimde aynı.
  function govdeCiz(x, y) {
    return '<path class="kalin" d="M' + x + " " + (y - 26) + "v52" + '"/><path d="M' + x + " " + (y - 11) + "l55 -27M" + x + " " + (y + 11) + "l55 27" + '"/><path class="uc" d="M0 -5.5L11 0L0 5.5z" transform="translate(' + (x + 36) + " " + (y + 28.7) + ') rotate(26)"/>';
  }
  function devre(d, halka) {
    var re = d.re > 0, r = function (v) { return v ? kisa(v) + " kΩ" : "?"; }, son = ' text-anchor="end"';
    var yolu = halka === 1 ? "M150 27V48H80V205H165V216L220 243V342" : "M150 27V48H220V167L165 194V216L220 243V342";
    var ic = (halka ? '<path class="yol" d="' + yolu + '"/>' + '<text class="yol-ad" x="150" y="78" text-anchor="middle">' + (halka === 1 ? "I" : "II") + " nolu</text>" + '<text class="yol-ad" x="150" y="95" text-anchor="middle">yol</text>' : "")
      + '<path d="M150 27V48M80 95V48H220V75' + direnc(80, 95) + "V205H165" + direnc(220, 75) + "V167M220 243V" + (re ? "278" + direnc(220, 278) + "V342" : "342") + 'M206 342h28M211 347h18M216 352h8"/>'
      + govdeCiz(165, 205)
      + '<circle class="acik" cx="150" cy="24" r="3.5"/>' + [[125, 205], [220, 156], [220, 251]].map(function (p) { return '<circle class="uc" cx="' + p[0] + '" cy="' + p[1] + '" r="3"/>'; }).join("")
      + simge(161, 24, kisa(d.vcc) + " V") + simge(66, 116, "R_B", son) + simge(66, 134, r(d.rb), son) + simge(236, 96, "R_C") + simge(236, 114, r(d.rc))
      + (re ? simge(236, 299, "R_E") + simge(236, 317, r(d.re)) : "")
      + ok(80, 172) + simge(91, 177, "I_B") + ok(220, 138) + simge(231, 143, "I_C") + ok(220, 266) + simge(231, 273, "I_E")
      + simge(125, 197, "B", ' text-anchor="middle"') + simge(231, 163, "C") + simge(231, 253, "E") + simge(66, 262, "β = " + d.beta, son);
    return svg(300, 360, "Transistör devresi. Kaynak " + kisa(d.vcc) + " volt, baz direnci " + (d.rb ? kisa(d.rb) + " kiloohm" : "bilinmiyor") + ", kollektör direnci " + kisa(d.rc) + " kiloohm, " + (re ? "emiter direnci " + kisa(d.re) + " kiloohm" : "emiter doğrudan toprağa bağlı") + ", beta " + d.beta + "." + (halka ? " " + (halka === 1 ? "Birinci" : "İkinci") + " yol işaretli." : ""), ic);
  }
  function transistor() {
    return svg(300, 230, "npn transistör: solda baz, üstte kollektör, altta emiter. Emiterin oku dışarı bakar.",
      '<path d="M50 115H125M180 77V30M180 153V200"/>' + govdeCiz(125, 115) + ok(180, 50) + ok(180, 180) + '<path class="uc" d="M80 110v10l9 -5z"/>'
      + simge(192, 57, "I_C") + simge(192, 187, "I_E") + simge(74, 104, "I_B") + simge(180, 20, "Kollektör (C)", ' text-anchor="middle"') + simge(180, 220, "Emiter (E)", ' text-anchor="middle"') + simge(42, 120, "Baz", ' text-anchor="end"') + simge(42, 137, "(B)", ' text-anchor="end"'));
  }

  /* ---- Notlar ve hocanın sorusu ---- */
  function notMaddesi(n) {
    var sekil = n.halka === undefined ? null : n.halka ? devre(V.hoca, n.halka) : transistor();
    return el("article", { class: "ders-notu" + (sekil ? "" : " kodsuz") }, [
      el("div", {}, [el("h3", {}, yazi(n.b))].concat(paragraflar(n.p), n.not ? el("p", { class: "ipucu" }, yazi(n.not)) : null)), sekil]);
  }
  function notCiz() { koy(govde, V.notlar.map(notMaddesi)); }

  function tablo(basliklar, satirlar) {
    return el("table", { class: "sonuc-tablo" }, [el("thead", {}, el("tr", {}, basliklar.map(function (b) { return el("th", { scope: "col" }, b); }))),
      el("tbody", {}, satirlar.map(function (s) { return el("tr", s.farkli ? { class: "farkli" } : {}, s.h.map(function (h, i) { return i ? el("td", {}, h) : el("th", { scope: "row" }, yazi(h)); })); }))]);
  }
  function hocaCiz() {
    var h = hesap(V.hoca), altta = el("div", { class: "yigin sonuc-alani", role: "status" }), x = SORULAR.coz[1];
    koy(govde, el("div", { class: "hoca-soru" }, [
      el("article", { class: "ders-notu" }, [el("div", {}, [
        el("h2", {}, "Tahtadaki soru"),
        el("p", {}, yazi("Şekilde verilen emiter beslemeli konfigürasyon için I_B, I_C, V_CE, V_C, V_E, V_B ve V_BC değerlerini bulun.")),
        el("p", { class: "formul" }, yazi("V_CC = 20 V, R_B = 430 kΩ, R_C = 2 kΩ, R_E = 1 kΩ, β = 50")),
        el("p", { class: "ipucu" }, "Önce kâğıda çöz, sonra sonuçlarını aşağıya yaz.")]), devre(V.hoca)]),
      el("div", { class: "yigin hoca-alt" }, [
        ac("Sonuçlarımı kontrol et", el("div", { class: "yigin" }, girisler(HEPSI.map(function (k) { return satir(k, V.hoca); }), altta, function () { cozdu(x); }).concat(altta))),
        el("h3", {}, "Tahtadaki çözüm")
      ].concat(V.cozum.map(function (n) {
        return ac(yazi(n.b), el("div", { class: n.halka ? "iki" : "yigin" }, [el("div", { class: "yigin" }, paragraflar(n.p).concat(n.not ? el("p", { class: "ipucu" }, yazi(n.not)) : null)), n.halka ? devre(V.hoca, n.halka) : null]));
      }), ac("Sonuçlar yan yana", [tablo(["", "Tahtada", "Tam hesap"], HEPSI.map(function (k) { return { h: [AD[k], V.tahta[k], degerYaz(k, h[k])] }; })), el("p", { class: "ipucu" }, yazi(V.fark))]),
      el("h3", {}, "Hoca bunu değiştirirse?"), V.degisirse.map(function (q) {
        var d = Object.assign({}, V.hoca, q.d), y = hesap(d);
        return ac(yazi(q.s), [el("p", {}, yazi(q.a)), tablo(["", "Şimdi", "Değişince"], HEPSI.map(function (k) {
          var a = degerYaz(k, h[k]), b = degerYaz(k, y[k]); return { h: [AD[k], a, b], farkli: a !== b };
        }))]);
      })))]));
  }

  /* ---- Etkinlikler ---- */
  function secenek(l) { return l[Math.floor(Math.random() * l.length)]; }
  function rastgeleDevre() {
    var d, h;
    do {
      d = { vcc: secenek([12, 15, 16, 18, 20, 24]), rb: secenek([220, 270, 330, 390, 430, 470, 510, 560]), rc: secenek([1, 1.5, 1.8, 2, 2.2, 2.7]), re: secenek([0.5, 0.68, 1, 1.2, 1.5]), beta: secenek([50, 60, 80, 100, 120]) };
      h = hesap(d);
    } while (h.vce < 3 || h.vce > 0.75 * d.vcc);
    return d;
  }
  F.elektronikDevre = rastgeleDevre;

  function cozCiz(x, altta) {
    if (x.ters) {
      var t = x.ters;
      return [el("p", {}, yazi("Şekildeki devrede I_C = " + kisa(t.ic) + " mA olsun isteniyor. R_B kaç kΩ olmalı?")), el("div", { class: "iki" }, [el("div", { class: "yigin" }, girisler([tersSatir(t)], altta, function () { cozdu(x); })), devre({ vcc: t.vcc, rb: 0, rc: t.rc, re: t.re, beta: t.beta })])];
    }
    var alan = el("div", { class: "yigin" });
    function kur(d, bitince) {
      koy(altta, []);
      koy(alan, el("div", { class: "iki" }, [el("div", { class: "yigin" }, girisler(HEPSI.map(function (k) { return satir(k, d); }), altta, bitince)), el("div", { class: "yigin" }, [devre(d), el("div", { class: "dugmeler" }, dugme("Yeni sayılar ver", function () { kur(rastgeleDevre(), function () {}); odak(".giris-satir input"); }))])]));
    }
    kur(x.d, function () { cozdu(x); });
    return [el("p", {}, yazi("Şekildeki devrenin bütün değerlerini bul. Virgül de nokta da olur.")), alan];
  }

  function denklemCiz(x, altta) {
    var terimler = karistir(x.d.concat(x.x)), secili = [], bitti = false;
    var satirK = el("p", { class: "formul denklem", "aria-live": "polite" }), dug;
    function yaz() {
      var s = secili.map(function (t, i) { return i ? t : t.replace(/^\+ /, "").replace(/^− /, "−"); }).join(" ") || "…";
      koy(satirK, yazi([x.sol, s, x.sag].filter(Boolean).join(" ")));
    }
    function kontrol() {
      if (!secili.length) { koy(altta, el("p", {}, "Önce terimleri seç.")); return; }
      var fazla = secili.filter(function (t) { return x.d.indexOf(t) < 0; }), eksik = x.d.length - (secili.length - fazla.length);
      dug.forEach(function (b, i) { b.classList.toggle("yanlis", fazla.indexOf(terimler[i]) > -1); });
      if (!fazla.length && !eksik) { bitti = true; cozdu(x); dug.forEach(function (b, i) { if (secili.indexOf(terimler[i]) > -1) b.classList.add("dogru"); }); koy(altta, dogruMesaj()); return; }
      koy(altta, yanlisMesaj([fazla.length ? fazla.length + " terim buraya ait değil. " : "", eksik ? eksik + " terim eksik." : ""].join("")));
    }
    dug = terimler.map(function (t) {
      return el("button", { class: "parca terim", type: "button", "aria-pressed": "false", onclick: function () {
        if (bitti) return;
        var i = secili.indexOf(t); if (i < 0) secili.push(t); else secili.splice(i, 1);
        this.setAttribute("aria-pressed", String(i < 0)); this.classList.remove("yanlis"); koy(altta, []); yaz();
      } }, yazi(t));
    });
    yaz();
    var parca = el("div", { class: "yigin" }, [el("p", {}, yazi(x.g)), satirK, el("div", { class: "terimler", role: "group", "aria-label": "Terimler" }, dug), el("div", { class: "dugmeler sol" }, [
      dugme("Kontrol et", kontrol, true),
      dugme("Cevabı göster", function () { bitti = true; secili = x.d.slice(); dug.forEach(function (b, i) { var d = x.d.indexOf(terimler[i]) > -1; b.classList.remove("yanlis"); b.classList.toggle("dogru", d); b.setAttribute("aria-pressed", String(d)); }); yaz(); koy(altta, []); })])]);
    return x.halka ? [el("div", { class: "iki" }, [parca, devre(V.hoca, x.halka)])] : [parca];
  }

  function hataCiz(x, altta) {
    var bitti = false, dug;
    function cevap(bildi) {
      bitti = true; if (bildi) cozdu(x);
      dug.forEach(function (d, i) { d.setAttribute("aria-disabled", "true"); if (i === x.y) { d.classList.add("yanlis"); d.lastChild.textContent = "Hata burada"; } });
      koy(altta, [bildi ? dogruMesaj(yazi(x.a)) : el("p", {}, yazi(x.a)), el("p", { class: "formul" }, yazi(x.dogru))]);
    }
    dug = x.l.map(function (s, i) {
      return el("button", { class: "sik", type: "button", onclick: function () {
        if (bitti) return;
        if (i === x.y) return cevap(true);
        this.lastChild.textContent = "Doğru satır"; koy(altta, yanlisMesaj((i + 1) + ". satırda sorun yok. Bir daha bak."));
      } }, [el("b", {}, String(i + 1)), el("span", {}, yazi(s)), el("i", {})]);
    });
    var parca = el("div", { class: "yigin" }, [el("p", {}, yazi("Verilenler: " + x.v + ". Çözümdeki yanlış satıra dokun.")), el("div", { class: "siklar tek" }, dug), el("div", { class: "dugmeler sol" }, dugme("Cevabı göster", function () { if (!bitti) cevap(false); }))]);
    return x.d ? [el("div", { class: "iki" }, [parca, devre(x.d)])] : [parca];
  }

  function birimSorulari() {
    var r = function (l, b) { return +secenek(l).toFixed(b); };
    var ma = r([1.25, 2.4, 3.12, 0.85, 4.05], 2), ua = r([25, 40, 47.1, 31.2, 60], 1), ua2 = r([2010, 3650, 940, 5200], 0), k = r([1, 1.5, 2.2, 3.3], 1), i = r([1.2, 2, 2.5, 3], 1), rb = r([400, 480, 500, 600], 0), b = secenek([50, 80, 100]);
    return [
      { ad: kisa(ma) + " mA =", birim: "µA", deger: ma * 1000, formul: "mA'den µA'e geçerken 1000 ile çarp", sayili: kisa(ma) + " · 1000 = " + kisa(ma * 1000) + " µA" },
      { ad: ua2 + " µA =", birim: "mA", deger: ua2 / 1000, formul: "µA'den mA'e geçerken 1000'e böl", sayili: ua2 + " / 1000 = " + kisa(ua2 / 1000) + " mA" },
      { ad: kisa(k) + " kΩ · " + kisa(i) + " mA =", birim: "V", deger: k * i, formul: "kΩ ile mA'in çarpımı doğrudan volttur", sayili: kisa(k) + " · " + kisa(i) + " = " + kisa(k * i) + " V" },
      { ad: "19,3 V / " + rb + " kΩ =", birim: "µA", deger: 19300 / rb, formul: "V bölü kΩ mA verir, µA için 1000 ile çarp", sayili: "19,3 / " + rb + " = " + String((19.3 / rb).toFixed(4)).replace(".", ",") + " mA ≈ " + sayi(19300 / rb, 1) + " µA" },
      { ad: b + " · " + kisa(ua) + " µA =", birim: "mA", deger: b * ua / 1000, formul: "Önce çarp, sonra 1000'e böl", sayili: b + " · " + kisa(ua) + " = " + kisa(b * ua) + " µA = " + kisa(b * ua / 1000) + " mA" }
    ].map(function (x) { x.tol = x.deger * 0.006; return x; });
  }
  function birimOyna() {
    var altta = el("div", { class: "yigin sonuc-alani", role: "status" });
    sahne("Birim çevir", "5 soru", [el("div", { class: "calisma yigin birimler" }, [el("p", {}, "Sonucu yandaki birimle yaz.")].concat(girisler(birimSorulari(), altta, function () {}), altta)), el("div", { class: "dugmeler" }, dugme("Yeni sorular", birimOyna)), donus()]);
    odak("h2");
  }

  function kartOyna(liste) {
    var tum = liste || V.kartlar, kuyruk = karistir(tum), tekrar = [], bilinen = 0, kart;
    function sonraki(bildi) {
      var k = kuyruk.shift();
      if (bildi) bilinen++; else { if (tekrar.indexOf(k) < 0) tekrar.push(k); kuyruk.splice(Math.min(3, kuyruk.length), 0, k); }
      ciz();
    }
    function yuzler() { var c = kart.classList.contains("cevrik"); kart.querySelector(".on").setAttribute("aria-hidden", String(c)); kart.querySelector(".arka").setAttribute("aria-hidden", String(!c)); }
    function ciz() {
      if (!kuyruk.length) {
        A.tusBirak();
        sahne("Kartlar bitti", tum.length + " kart", [el("div", { class: "sonuc" }, [el("p", {}, tekrar.length ? tekrar.length + " kartta takıldın." : "Hepsini ilk görüşte bildin."),
          el("div", { class: "dugmeler" }, tekrar.length ? [dugme("Takıldıklarımı tekrarla", function () { kartOyna(tekrar); }, true), dugme("Baştan başla", function () { kartOyna(); })] : dugme("Baştan başla", function () { kartOyna(); }, true))]), donus()], 1);
        odak("h2"); return;
      }
      var k = kuyruk[0];
      kart = el("button", { class: "kart formul-kart", type: "button", onclick: function () { kart.classList.toggle("cevrik"); yuzler(); } }, el("span", { class: "kart-ic" }, [
        el("span", { class: "yuz on" }, [el("span", { class: "kart-soz" }, yazi(k[0])), el("span", { class: "soluk" }, "Çevirmek için dokun")]),
        el("span", { class: "yuz arka" }, el("span", { class: "kart-soz" }, yazi(k[1])))]));
      yuzler();
      sahne("Formül kartları", bilinen + " / " + tum.length + " bilindi", [kart, el("div", { class: "dugmeler" }, [dugme("Tekrar sor", function () { sonraki(false); }), dugme("Biliyorum", function () { sonraki(true); }, true)]), donus()], bilinen / tum.length);
      odak(".kart");
    }
    A.tusBirak(function (o) { if (o.key === "ArrowRight") sonraki(true); else if (o.key === "ArrowLeft") sonraki(false); });
    ciz();
  }

  function esleOyna() {
    var l = karistir(V.kartlar).slice(0, 6), ilk = null, bekle = false, hamle = 0, bulunan = 0;
    var sayac = el("span", {}, "0 hamle"), haber = el("p", { class: "gizli-metin", role: "status" }), alt = el("div", { class: "bos dar" }, donus());
    var taslar = karistir(l.reduce(function (d, k) { return d.concat([{ k: k, m: k[0] }, { k: k, m: k[1] }]); }, []));
    taslar.forEach(function (t) { t.d = el("button", { class: "tas", type: "button", onclick: function () { sec(t); } }, yazi(t.m)); });
    function sec(t) {
      if (bekle || t.bitti) return;
      if (ilk === t) { t.d.classList.remove("secili"); ilk = null; return; }
      if (!ilk) { ilk = t; t.d.classList.add("secili"); return; }
      var a = ilk; ilk = null; a.d.classList.remove("secili"); sayac.textContent = ++hamle + " hamle";
      if (a.k === t.k) {
        [a, t].forEach(function (x) { x.bitti = true; x.d.classList.add("eslesti"); x.d.setAttribute("aria-disabled", "true"); }); haber.textContent = "Eşleşti.";
        if (++bulunan === l.length) { koy(alt, [el("p", {}, "Tüm çiftleri " + hamle + " hamlede buldun."), el("div", { class: "dugmeler" }, dugme("Yeni formüllerle oyna", esleOyna, true)), donus()]); odak(".dugme.ana"); }
      } else {
        bekle = true; haber.textContent = "Eşleşmedi."; [a, t].forEach(function (x) { x.d.classList.add("hatali"); });
        setTimeout(function () { [a, t].forEach(function (x) { x.d.classList.remove("hatali"); }); bekle = false; }, 500);
      }
    }
    sahne("Formül eşleştir", sayac, [el("div", { class: "taslar" }, taslar.map(function (t) { return t.d; })), haber, alt]);
    odak("h2");
  }

  // Deneme sınavına her seferinde yeni sayılarla eklenen sorular. Yanlış şıklar sık yapılan hatalardan gelir.
  function uretilen() { var l; do { l = uret(); } while (l.some(function (q) { return !q; })); return l.filter(function (q) { return duzey === "hepsi" || q.z === duzey; }); }
  function uret() {
    function soru(z, s, dogru, yanlis, a, d) {
      var l = [dogru]; yanlis.forEach(function (y) { if (l.indexOf(y) < 0 && l.length < 4) l.push(y); });
      return l.length === 4 ? { z: z, s: s, sik: l, a: a, d: d } : null;
    }
    var b = secenek([60, 80, 120]), ib = secenek([20, 25, 30, 45]), ma = function (v) { return sayi(v, 2) + " mA"; }, volt = function (v) { return sayi(v, 2) + " V"; };
    var ic = b * ib / 1000, ie = (b + 1) * ib / 1000, vcc = secenek([12, 15, 18]), rc = secenek([1.5, 2, 2.2]), i2 = secenek([1.5, 2.4, 3]), re = secenek([0.5, 1.2, 1.5]), i3 = secenek([1.8, 2.2, 2.6]);
    var d1 = rastgeleDevre(), h1 = hesap(d1), d2 = rastgeleDevre(), h2 = hesap(d2), t1 = tuzaklar("ib", d1, h1), ua = function (v) { return degerYaz("ib", v); };
    return [
      soru("temel", "β = " + b + " ve I_B = " + ib + " µA ise I_C kaçtır?", ma(ic), [ma(ie), ma(ic * 10), ma(ic / 10)], "β · I_B = " + b + " · " + ib + " µA = " + ma(ic) + "."),
      soru("temel", "I_C = " + ma(ic) + " ve I_B = " + ib + " µA ise I_E kaçtır?", ma(ie), [ma(ic - ib / 1000), ma(ic + ib), ma(ic + ib / 100)], ib + " µA = " + kisa(ib / 1000) + " mA. İkisini topla: " + ma(ie) + "."),
      soru("orta", "V_CC = " + vcc + " V, R_C = " + kisa(rc) + " kΩ ve I_C = " + kisa(i2) + " mA ise V_C kaçtır?", volt(vcc - rc * i2), [volt(rc * i2), volt(vcc + rc * i2), volt(vcc - rc * i2 - VBE), volt(vcc - i2)], "V_C = " + vcc + " − " + kisa(rc) + " · " + kisa(i2) + " = " + volt(vcc - rc * i2) + "."),
      soru("orta", "R_E = " + kisa(re) + " kΩ ve I_E = " + kisa(i3) + " mA ise V_B kaçtır?", volt(re * i3 + VBE), [volt(re * i3), volt(re * i3 - VBE), volt(re * i3 + 2 * VBE)], "V_E = " + volt(re * i3) + ". V_B bundan 0,7 V fazladır."),
      soru("sinav", "Şekildeki devrede I_B kaçtır?", ua(h1.ib), [ua(t1[0][0]), ua(t1[1][0]), ua(t1[2][0]), ua(t1[3][0])], yol("ib", d1, h1)[1] + ".", d1),
      soru("sinav", "Şekildeki devrede V_CE kaçtır?", volt(h2.vce), [volt(h2.vc), volt(h2.vce + 2 * h2.ve), volt(d2.rc * h2.ic), volt(d2.vcc - h2.ve)], "I_C ≈ " + ma(h2.ic) + ", I_E ≈ " + ma(h2.ie) + ". V_CE = " + yol("vce", d2, h2)[1] + ".", d2)
    ];
  }
  F.elektronikUretilen = uretilen;

  /* ---- Etkinlik listesi ---- */
  var CIZIM = {
    test: A.CIZIM.test, deneme: A.CIZIM.deneme, hata: A.CIZIM.hata,
    coz: '<path d="M6 24h12l4-8 7 16 7-16 7 16 7-16 7 16 4-8h12" fill="none" stroke="var(--kenar)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="44" width="42" height="20" rx="4" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><path d="M33 51h12M33 57h12" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>',
    denklem: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="6" y="25" width="22" height="22" rx="4"/><rect x="62" y="25" width="22" height="22" rx="4" stroke-dasharray="4 3"/></g><path d="M38 36h14M45 29v14" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>',
    birim: '<path d="M14 24h56M60 14l10 10-10 10" fill="none" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 50H20M30 40L20 50l10 10" fill="none" stroke="var(--kenar)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    kart: '<rect x="12" y="8" width="52" height="40" rx="4" fill="var(--ikinci)" stroke="var(--kenar)"/><rect x="24" y="22" width="54" height="42" rx="4" fill="var(--kagit)" stroke="var(--vurgu)"/><path d="M35 38h32M35 48h20" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>',
    esle: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="6" y="8" width="26" height="22" rx="4" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><rect x="6" y="42" width="26" height="22" rx="4"/><rect x="58" y="8" width="26" height="22" rx="4"/><rect x="58" y="42" width="26" height="22" rx="4" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/></g><path d="M34 21l22 30" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>'
  };
  var ETKINLIK = [
    ["Devre çözme", [["coz", "Devreyi çöz", "Bütün akım ve gerilimleri bul. İstersen yeni sayılar al."], ["denklem", "Denklemi kur", "Doğru terimleri seçip denklemi yaz."], ["hata", "Hatayı bul", "Çözümdeki yanlış satıra dokun."]]],
    ["Testler", [["test", "Şıklı sorular", "Cevabı ve nedenini hemen gör."], ["deneme", "Deneme sınavı", "Her seferinde yeni sayılar da gelir, puanın en sonda."]]],
    ["Ezber ve hız", [["kart", "Formül kartları", "Formülü söyle, kartı çevir.", V.kartlar.length + " kart"], ["esle", "Formül eşleştir", "Adı ile formülünü bul.", "6 çift"], ["birim", "Birim çevir", "mA, µA, kΩ ve V arasında gidip gel.", "Her seferinde 5 yeni soru"]]]
  ];
  function listeCiz() {
    var gruplar = el("div", { class: "oyun-gruplari" });
    function doldur() {
      koy(gruplar, ETKINLIK.map(function (g) {
        return el("section", {}, [el("h2", {}, g[0]), el("div", { class: "oyunlar" }, g[1].map(function (e) {
          var l = e[3] ? null : sorular(e[0] === "test" || e[0] === "deneme" ? "testler" : e[0]);
          var yazisi = e[3] || (e[0] === "deneme" ? Math.min(A.denemeSayisi, l.length + uretilen().length) + " soru" : l.length + " soru, " + l.filter(function (x) { return cozulen.has(x.id); }).length + " çözüldü");
          return A.kart(CIZIM[e[0]], e[1], e[2], yazisi, function () { git("calis", e[0]); });
        }))]);
      }));
    }
    doldur();
    koy(govde, [A.duzeySecici(duzey, function (d) { duzey = d; F.yaz("elektronik.duzey", d); doldur(); }), gruplar]);
  }

  /* ---- Panel ---- */
  function panelCiz() {
    A.tusBirak();
    var etkin = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.o : null;
    govde = el("div", { class: "yaprak bosluklu" });
    koy(kok, [
      el("div", {}, [
        el("h1", { tabindex: "-1" }, "Elektronik Devreler"),
        tur ? null : el("p", { class: "sinav-bilgi" }, ["Sınav " + F.gunYaz(ders) + ", ", F.bitisik(F.saatYaz(ders)), ", ", F.bitisik(ders.sinif + "."), " ", F.kalan(ders).basladi ? null : "Kalan süre: ", el("strong", {}, F.kalanSpan(ders))]),
        tur ? null : el("p", { class: "not" }, "Tahtadaki soru ve çözümü hocanındır. Notlar, testler ve etkinlikler o soruya bakılarak hazırlandı.")]),
      tur ? null : el("nav", { class: "bolumler", "aria-label": "Bölümler" }, [["notlar", "Çalışma notları"], ["hoca", "Hocanın sorusu"], ["calis", "Test ve devre çözme"]].map(function (b) {
        return el("button", { class: "dugme", type: "button", "data-o": b[0], "aria-current": bolum === b[0] ? "page" : null, onclick: function () { git(b[0]); } }, b[1]);
      })), govde]);
    if (etkin) { var d = kok.querySelector('[data-o="' + etkin + '"]'); if (d) d.focus({ preventScroll: true }); }
    if (bolum === "notlar") notCiz();
    else if (bolum === "hoca") hocaCiz();
    else if (!tur) listeCiz();
    else if (tur === "test") A.testOyna();
    else if (tur === "deneme") A.denemeOyna();
    else if (tur === "coz") A.etkinlik(sorular("coz"), "Devreyi çöz", cozCiz);
    else if (tur === "denklem") A.etkinlik(sorular("denklem"), "Denklemi kur", denklemCiz);
    else if (tur === "hata") A.etkinlik(sorular("hata"), "Hatayı bul", hataCiz);
    else if (tur === "kart") kartOyna();
    else if (tur === "esle") esleOyna();
    else birimOyna();
  }
  F.ekranlar.elektronik = function (kap, yolu, d) {
    var eski = bolum + "/" + tur;
    kok = kap; ders = d; document.title = "Elektronik Devreler | Final Defteri";
    bolum = yolu[0] === "hoca" || yolu[0] === "calis" ? yolu[0] : "notlar";
    tur = bolum === "calis" && CIZIM[yolu[1]] ? yolu[1] : null;
    panelCiz();
    if (eski !== bolum + "/" + tur) window.scrollTo(0, 0);
  };
})();
