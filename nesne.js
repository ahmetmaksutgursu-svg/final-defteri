/* Nesne Yönelimli Programlama: notlar, lab soruları ve etkinlikler */
(function () {
  "use strict";
  var el = F.el, koy = F.koy, V = window.NESNE;
  var DUZEY = { temel: "Temel", orta: "Orta", lab: "Lab tarzı" }, SIRA = ["temel", "orta", "lab"];
  var BASLANGIC = "#include <iostream>\nusing namespace std;\n\n\n\nint main() {\n    \n    return 0;\n}";
  var kok, ders, hafta, bolum, tur, govde;
  var duzey = F.oku("nesne.duzey"); if (!DUZEY[duzey]) duzey = "hepsi";
  var cozulen; try { cozulen = new Set(JSON.parse(F.oku("nesne.cozulen") || "[]")); } catch (e) { cozulen = new Set(); }

  V.forEach(function (h) {
    ["testler", "bosluk", "cikti", "hata", "sirala", "yaz"].forEach(function (t) { h[t].forEach(function (x, i) { x.id = t + ":" + h.no + ":" + i; }); });
  });
  function cozdu(x) { cozulen.add(x.id); F.yaz("nesne.cozulen", JSON.stringify(Array.from(cozulen))); }
  function haftalar() { return V.filter(function (h) { return hafta === "tumu" || String(h.no) === hafta; }); }
  function sorular(t) {
    var l = haftalar().reduce(function (d, h) { return d.concat(h[t]); }, []).filter(function (x) { return duzey === "hepsi" || x.z === duzey; });
    return l.sort(function (a, b) { return SIRA.indexOf(a.z) - SIRA.indexOf(b.z); });
  }
  function git(h, b, t) { location.hash = ["nesne", h, b, t].filter(Boolean).join("/"); }
  var A = F.araclar({
    govde: function () { return govde; }, testler: function () { return sorular("testler"); }, ek: function (q) { return q.kod ? kodBlok(q.kod, true) : null; },
    duzeyAd: DUZEY, cozdu: cozdu, cozuldu: function (x) { return cozulen.has(x.id); }, don: function () { git(hafta, "calis"); }
  });
  var karistir = A.karistir, odak = A.odak, dugme = A.dugme, yazi = A.yazi, ac = A.ac, dogruMesaj = A.dogruMesaj, sahne = A.sahne, donus = A.donus;

  /* ---- Kod gösterimi ---- */
  var RENK = /(\/\/[^\n]*|\/\*[^]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#\w+[^\n]*)|\b(class|public|private|protected|virtual|const|void|int|float|double|char|bool|long|string|return|if|else|for|while|new|delete|template|typename|operator|this|try|throw|catch|enum|using|namespace|true|false|do)\b|\b(\d[\w.]*)/gm;
  function renkli(s) {
    var d = [], son = 0;
    s.replace(RENK, function (m, yorum, metin, on, anahtar, sayi, yer) {
      if (yer > son) d.push(s.slice(son, yer));
      d.push(el("span", { class: yorum ? "k-yorum" : metin ? "k-metin" : on ? "k-on" : anahtar ? "k-anahtar" : "k-sayi" }, m)); son = yer + m.length; return m;
    });
    d.push(s.slice(son)); return d;
  }
  function kopyala(metin) {
    var b = dugme("Kopyala", function () {
      function bitti(m) { b.textContent = m; setTimeout(function () { b.textContent = "Kopyala"; }, 1500); }
      function eski() { var t = el("textarea", { "aria-hidden": "true", style: "position:fixed;opacity:0" }); t.value = metin(); document.body.append(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); b.focus(); bitti(ok ? "Kopyalandı" : "Kopyalanamadı"); }
      if (navigator.clipboard) navigator.clipboard.writeText(metin()).then(function () { bitti("Kopyalandı"); }, eski); else eski();
    });
    b.classList.add("kucuk"); return b;
  }
  function kodBlok(kod, sayili) {
    var satir = kod.split("\n");
    return el("div", { class: "kod" + (sayili ? " sayili" : ""), tabindex: "0", role: "group", "aria-label": "Kod" }, [
      sayili ? el("pre", { class: "kod-no", "aria-hidden": "true" }, satir.map(function (_, i) { return i + 1; }).join("\n")) : null,
      el("pre", {}, el("code", {}, renkli(kod)))]);
  }
  function ekran(metin, baslik) { return el("div", { class: "ekran" }, [el("p", {}, baslik || "Ekrana yazılan"), el("pre", {}, metin)]); }
  function ekranlar(x, baslik) {
    if (!x.girdi) return [ekran(x.cikti, baslik)];
    return x.girdi.map(function (g, i) { return ekran(x.cikti[i], "Klavyeden " + g + " girilirse"); });
  }
  /* ---- Notlar ve lab ---- */
  function adi(h) { return h.ad || h.no + ". Hafta"; }
  function pdfBag(h, sayfa, ad) { return el("a", { class: "pdf-bag", href: h.pdf + (sayfa ? "#page=" + sayfa : ""), target: "_blank", rel: "noopener" }, ad); }
  function slayt(h, sy) { return sy ? pdfBag(h, sy[0], "PDF'te " + (sy[0] === sy[1] ? sy[0] + ". sayfa" : sy[0] + "–" + sy[1] + ". sayfalar")) : null; }
  function haftaBasi(h) {
    return el("div", { class: "hafta-basi" }, [el("div", {}, [el("h2", {}, h.konu), el("p", { class: "soluk" }, (h.ad || h.no + ". hafta, " + h.tarih + " labı") + ". " + h.ozet + ".")]),
      h.pdf ? el("a", { class: "dugme pdf-ac", href: h.pdf, target: "_blank", rel: "noopener" }, "Hocanın PDF'ini aç (" + h.sayfa + " sayfa)") : null]);
  }
  function tabloCiz(t) {
    return el("div", { class: "tablo", tabindex: "0", role: "group", "aria-label": "Tablo" }, el("table", {}, [
      el("thead", {}, el("tr", {}, t.bas.map(function (b) { return el(b ? "th" : "td", b ? { scope: "col" } : {}, b); }))),
      el("tbody", {}, t.sat.map(function (s) { return el("tr", {}, s.map(function (h, i) { return el(i ? "td" : "th", i ? {} : { scope: "row" }, h); })); }))]));
  }
  function notCiz() {
    koy(govde, haftalar().reduce(function (d, h) {
      return d.concat(haftaBasi(h), h.notlar.map(function (n) {
        return el("article", { class: "ders-notu" + (n.kod ? "" : n.tablo ? " tablolu" : " kodsuz") }, [
          el("div", {}, [el("h3", {}, n.b)].concat(n.p.map(function (p) { return el("p", {}, yazi(p)); }), n.not ? el("p", { class: "ipucu" }, yazi(n.not)) : null, slayt(h, n.sy))),
          n.tablo ? tabloCiz(n.tablo) : n.kod ? el("div", { class: "yigin" }, [kodBlok(n.kod), n.cikti ? ekran(n.cikti) : null]) : null]);
      }));
    }, []));
  }
  function labCiz() {
    koy(govde, haftalar().reduce(function (d, h) {
      return d.concat(haftaBasi(h), h.lab.map(function (x) {
        var sonuc = el("div", { class: "yigin" }, [el("p", {}, "Önce çıktıyı kâğıda yaz, sonra aç."), el("div", {}, dugme("Çıktıyı göster", function () { koy(sonuc, ekranlar(x)); sonuc.tabIndex = -1; sonuc.focus({ preventScroll: true }); }, true))]);
        return el("details", { class: "lab" }, [
          el("summary", {}, [el("strong", {}, x.ad), el("span", { class: "soluk" }, x.hoca ? (h.pdf ? "Hocanın ders örneği" : "Hocanın lab sorusu") : "Benzer kod")]),
          el("div", { class: "yigin" }, [
            x.uyari ? el("p", { class: "ipucu" }, yazi(x.uyari)) : null,
            el("div", { class: "kod-ust" }, [slayt(h, x.sy), kopyala(function () { return x.kod; })]),
            kodBlok(x.kod, true), sonuc,
            ac("Adım adım açıklama", el("dl", { class: "adimlar" }, x.adimlar.map(function (a) { return el("div", {}, [el("dt", {}, yazi(a[0])), el("dd", {}, yazi(a[1]))]); }))),
            x.degisirse ? el("div", { class: "yigin" }, [el("h3", {}, "Hoca bunu değiştirirse?")].concat(x.degisirse.map(function (q) { return ac(yazi(q[0]), el("p", {}, yazi(q[1]))); }))) : null])]);
      }));
    }, []));
  }

  /* ---- Etkinlik listesi ---- */
  var CIZIM = {
    test: A.CIZIM.test,
    deneme: A.CIZIM.deneme,
    cikti: '<rect x="8" y="10" width="74" height="52" rx="4" fill="var(--murekkep)"/><path d="M18 26l8 7-8 7" fill="none" stroke="var(--kagit)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 42h18" stroke="var(--kagit)" stroke-width="3" stroke-linecap="round"/>',
    hata: A.CIZIM.hata,
    bosluk: '<g stroke="var(--kenar)" stroke-width="3" stroke-linecap="round"><path d="M10 16h66M10 36h14M66 36h12M10 56h48"/></g><path d="M30 38h30" stroke="var(--vurgu)" stroke-width="3"/>',
    sirala: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="20" y="8" width="60" height="14" rx="3"/><rect x="28" y="29" width="52" height="14" rx="3" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><rect x="20" y="50" width="60" height="14" rx="3"/></g><path d="M11 58V14M6 20l5-7 5 7" fill="none" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    yaz: '<path d="M26 18L10 36l16 18M64 18l16 18-16 18" fill="none" stroke="var(--kenar)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M51 12L39 60" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>'
  };
  var ETKINLIK = [
    ["Testler", [["test", "Şıklı sorular", "Cevabı ve nedenini hemen gör.", "testler"], ["deneme", "Deneme sınavı", "En çok 20 soru, puanın en sonda.", null]]],
    ["Kod okuma", [["cikti", "Çıktıyı yaz", "Programın ekrana ne yazacağını bul.", "cikti"], ["hata", "Hatayı bul", "Yanlış satıra dokun.", "hata"]]],
    ["Kod yazma", [["bosluk", "Boşluk doldur", "Kodun eksik yerlerini tamamla.", "bosluk"], ["sirala", "Kodu sırala", "Karışık parçaları doğru sıraya koy.", "sirala"], ["yaz", "Sıfırdan yaz", "Görevi oku, programı baştan yaz.", "yaz"]]]
  ];
  function listeCiz() {
    var gruplar = el("div", { class: "oyun-gruplari" });
    function doldur() {
      koy(gruplar, ETKINLIK.map(function (g) {
        return el("section", {}, [el("h2", {}, g[0]), el("div", { class: "oyunlar" }, g[1].map(function (e) {
          var l = sorular(e[3] || "testler"), n = l.filter(function (x) { return cozulen.has(x.id); }).length;
          return A.kart(CIZIM[e[0]], e[1], e[2], !l.length ? "Bu düzeyde soru yok" : e[3] ? l.length + " soru, " + n + " çözüldü" : Math.min(A.denemeSayisi, l.length) + " soru", l.length ? function () { git(hafta, "calis", e[0]); } : null);
        }))]);
      }));
    }
    doldur();
    koy(govde, [A.duzeySecici(duzey, function (d) { duzey = d; F.yaz("nesne.duzey", d); doldur(); }), gruplar]);
  }

  function etkinlik(t, baslik, ciz) {
    A.etkinlik(sorular(t), baslik, ciz, function (x) { return hafta === "tumu" ? ", " + V.filter(function (h) { return String(h.no) === x.id.split(":")[1]; }).map(adi)[0] : ""; });
  }
  function ciktiCiz(x, altta) {
    var n = x.cikti.split("\n");
    var kutu = el("textarea", { class: "yazi-alani", rows: String(Math.max(3, n.length + 1)), spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Ekrana yazılanlar" });
    function kontrol() {
      var y = kutu.value.replace(/\s+$/, "").split("\n").map(function (s) { return s.trim().replace(/\s+/g, " "); });
      if (y.length === 1 && !y[0]) { koy(altta, el("p", {}, "Önce tahminini yaz.")); kutu.focus(); return; }
      var ilk = n.findIndex(function (s, i) { return s.trim() !== (y[i] || ""); });
      if (ilk < 0 && y.length === n.length) { cozdu(x); koy(altta, [dogruMesaj(), el("p", {}, yazi(x.a))]); return; }
      koy(altta, el("p", { class: "yanlis-mesaj" }, ilk < 0 ? "Satırların doğru ama fazladan satır yazmışsın." : ilk >= y.length ? "Buraya kadar doğru, devamı da var." : (ilk ? "İlk " + ilk + " satır doğru. " : "") + (ilk + 1) + ". satırda hata var."));
    }
    return [kodBlok(x.kod, true), el("label", { class: "yigin" }, ["Ekrana ne yazar? Her satırı ayrı yaz.", kutu]), el("div", { class: "dugmeler sol" }, [
      dugme("Karşılaştır", kontrol, true), dugme("Cevabı göster", function () { koy(altta, [ekran(x.cikti), el("p", {}, yazi(x.a))]); })])];
  }

  function hataCiz(x, altta) {
    var bitti = false, satirlar = x.kod.split("\n");
    function cevap(bildi) {
      bitti = true; if (bildi) cozdu(x);
      dug.forEach(function (d, i) { if (satirlar[i] === x.yanlis) d.classList.add("bulunan"); d.setAttribute("aria-disabled", "true"); });
      koy(altta, [bildi ? dogruMesaj(yazi(x.a)) : el("p", {}, yazi(x.a)), el("div", { class: "ekran" }, [el("p", {}, "Doğrusu"), el("pre", {}, x.tamir[1].trim())])]);
    }
    var dug = satirlar.map(function (s, i) {
      return el("button", { class: "kod-satir", type: "button", onclick: function () {
        if (bitti || !s.trim()) return;
        if (s === x.yanlis) return cevap(true);
        this.classList.add("temiz"); koy(altta, el("p", { class: "yanlis-mesaj" }, (i + 1) + ". satırda sorun yok. Bir daha bak."));
      } }, [el("span", { class: "no" }, String(i + 1)), el("code", {}, renkli(s || " "))]);
    });
    return [el("p", {}, x.ipucu || "Bu kod derlenmez. Hatalı satıra dokun."), el("div", { class: "kod satirli" }, el("div", {}, dug)), el("div", { class: "dugmeler sol" }, dugme("Cevabı göster", function () { if (!bitti) cevap(false); }))];
  }

  function boslukCiz(x, altta) {
    function sade(s) { return s.replace(/\s+/g, "").replace(/typename/g, "class"); }
    var girisler = [], parca = x.kod.split(/«([^»]*)»/);
    var kod = el("pre", {}, el("code", {}, parca.reduce(function (d, p, i) {
      if (i % 2 === 0) return d.concat(renkli(p));
      var c = p.split("|"), g = el("input", { class: "bosluk-kutu", type: "text", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", "aria-label": (girisler.length + 1) + ". boşluk", style: "width:" + Math.max(5, c[0].length + 2) + "ch", oninput: function () { this.classList.remove("dogru", "yanlis"); this.removeAttribute("aria-invalid"); }, onkeydown: function (o) { if (o.key === "Enter") kontrol(); } });
      girisler.push({ g: g, c: c }); return d.concat(g);
    }, [])));
    function kontrol() {
      var n = girisler.filter(function (k) {
        var ok = k.c.some(function (c) { return sade(c) === sade(k.g.value); });
        k.g.classList.toggle("dogru", ok); k.g.classList.toggle("yanlis", !ok && !!k.g.value.trim()); if (!ok) k.g.setAttribute("aria-invalid", "true"); return ok;
      }).length;
      if (n === girisler.length) { cozdu(x); koy(altta, [dogruMesaj("Program artık çalışır."), ekran(x.cikti)]); }
      else koy(altta, el("p", { class: "yanlis-mesaj" }, girisler.length + " boşluktan " + n + " tanesi doğru."));
    }
    return [el("p", {}, yazi(x.g)), el("div", { class: "kod", role: "group", "aria-label": "Boşluklu kod" }, kod), el("div", { class: "dugmeler sol" }, [
      dugme("Kontrol et", kontrol, true), dugme("Cevapları göster", function () { girisler.forEach(function (k) { k.g.value = k.c[0]; k.g.classList.remove("yanlis"); k.g.classList.add("dogru"); }); koy(altta, ekran(x.cikti)); })])];
  }

  function siralaCiz(x, altta) {
    var p = x.p, karisik, secili = [], bitti = false;
    do { karisik = karistir(p.map(function (_, i) { return i; })); } while (karisik.every(function (a, i) { return a === i; }));
    var cevap = el("div", { class: "parcalar cevap", role: "group", "aria-label": "Senin sıran" }), kaynak = el("div", { class: "parcalar", role: "group", "aria-label": "Kalan parçalar" });
    function parca(i, is, sinif) { return el("button", { class: "parca" + (sinif || ""), type: "button", "data-i": String(i), onclick: is }, el("code", {}, renkli(p[i]))); }
    function yenile(kontrol) {
      koy(cevap, secili.length ? secili.map(function (i, s) { return parca(i, function () { if (bitti) return; secili.splice(s, 1); koy(altta, []); yenile(); }, kontrol ? (i === s ? " dogru" : " yanlis") : ""); }) : el("p", { class: "soluk" }, "Parçalara doğru sırayla dokun, buraya dizilsin."));
      koy(kaynak, karisik.filter(function (i) { return !secili.includes(i); }).map(function (i) { return parca(i, function () { ekle(i); }); }));
      kaynak.hidden = secili.length === p.length;
    }
    function ekle(i) {
      secili.push(i);
      if (secili.length < p.length) { yenile(); odak(".parcalar:not(.cevap) .parca"); return; }
      var n = secili.filter(function (a, s) { return a === s; }).length;
      if (n === p.length) { bitti = true; cozdu(x); yenile(true); koy(altta, [dogruMesaj(), x.cikti ? ekran(x.cikti) : null]); }
      else { yenile(true); koy(altta, el("p", { class: "yanlis-mesaj" }, n + " parça yerinde. Yerinde olmayanlara dokunup geri al.")); }
    }
    yenile();
    return [el("p", {}, yazi(x.g)), cevap, kaynak, el("div", { class: "dugmeler sol" }, [
      dugme("Baştan dene", function () { if (bitti) return; secili = []; koy(altta, []); yenile(); }),
      dugme("Doğru sırayı göster", function () { bitti = true; secili = p.map(function (_, i) { return i; }); yenile(true); koy(altta, x.cikti ? ekran(x.cikti) : []); })])];
  }

  /* Kodu çalıştırmaz: yorumları ve boşlukları sadeleştirip gerekli parçaları arar. */
  function duz(s) {
    var r = "", i = 0;
    while (i < s.length) {
      var c = s[i], j;
      if (c === '"' || c === "'") { j = i + 1; while (j < s.length && s[j] !== c && s[j] !== "\n") j += s[j] === "\\" ? 2 : 1; r += s.slice(i, j + 1).replace(/ /g, "\u0001"); i = j + 1; }
      else if (s.startsWith("//", i)) { while (i < s.length && s[i] !== "\n") i++; }
      else if (s.startsWith("/*", i)) { j = s.indexOf("*/", i + 2); i = j < 0 ? s.length : j + 2; r += " "; }
      else r += s[i++];
    }
    return r.replace(/\s+/g, " ").replace(/ ?([^\w\s\u0001"']) ?/g, "$1").replace(/\u0001/g, " ").trim();
  }
  function genelDenet(kod) {
    var z = duz(kod), m = z.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
    function say(h) { return m.split(h).length - 1; }
    var sinifTamam = true, re = /class \w+(:[\w ,]+)?\{/g, e;
    while ((e = re.exec(m))) { var d = 1, i = re.lastIndex; while (i < m.length && d) { if (m[i] === "{") d++; if (m[i] === "}") d--; i++; } if (d || m[i] !== ";") sinifTamam = false; }
    return [["Süslü parantezler eşit", say("{") === say("}")], ["Normal parantezler eşit", say("(") === say(")")], ["Sınıfların sonunda ; var", sinifTamam], ["main fonksiyonu", /int main\(\)\{/.test(m)]];
  }
  function denetle(x, kod) { var z = duz(kod); return x.denet.map(function (d) { return [d[0], d[1].test(z)]; }).concat(genelDenet(kod)); }
  F.nesneDenet = denetle;

  function yazCiz(x, altta) {
    var anahtar = "nesne.taslak." + x.id, silinen = null;
    var kutu = el("textarea", { class: "yazi-alani editor", rows: "18", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", wrap: "off", "aria-label": "Kod editörü. Tab boşluk ekler, çıkmak için önce Esc sonra Tab.", value: F.oku(anahtar) || BASLANGIC });
    var cikis = false;
    function ekle(m) { kutu.setRangeText(m, kutu.selectionStart, kutu.selectionEnd, "end"); sakla(); }
    function sakla() { F.yaz(anahtar, kutu.value); }
    kutu.addEventListener("input", sakla);
    kutu.addEventListener("keydown", function (o) {
      if (o.key === "Escape") { cikis = true; return; }
      if (o.key === "Tab" && !o.shiftKey && !cikis) { o.preventDefault(); ekle("    "); }
      else if (o.key === "Enter" && !o.isComposing) {
        var once = kutu.value.slice(0, kutu.selectionStart), satir = once.slice(once.lastIndexOf("\n") + 1);
        o.preventDefault(); ekle("\n" + satir.match(/^\s*/)[0] + (/[{:]\s*$/.test(satir) ? "    " : ""));
      }
      if (o.key !== "Shift") cikis = false;
    });
    function kontrol() {
      var l = denetle(x, kutu.value), eksik = l.filter(function (d) { return !d[1]; });
      if (!eksik.length) cozdu(x);
      koy(altta, [
        eksik.length ? el("p", { class: "yanlis-mesaj" }, l.length + " maddeden " + (l.length - eksik.length) + " tanesi tamam.") : dogruMesaj("Gerekli parçaların hepsi var."),
        el("ul", { class: "denetim" }, l.map(function (d) { return el("li", { class: d[1] ? "tamam" : "eksik" }, [el("span", {}, d[0]), el("b", {}, d[1] ? "Var" : "Eksik")]); })),
        el("p", { class: "soluk" }, "Bu kontrol kodu çalıştırmaz, yalnız gerekli parçaları arar. Kodu kopyalayıp Dev-C++'ta çalıştır ve çıktıyı karşılaştır.")]);
    }
    var sil = dugme("Baştan başla", function () {
      if (silinen === null) { silinen = kutu.value; kutu.value = BASLANGIC; sil.textContent = "Geri al"; } else { kutu.value = silinen; silinen = null; sil.textContent = "Baştan başla"; }
      sakla(); koy(altta, []);
    });
    kutu.addEventListener("input", function () { if (silinen !== null) { silinen = null; sil.textContent = "Baştan başla"; } });
    var kop = kopyala(function () { return kutu.value; }); kop.classList.remove("kucuk");
    return [el("ol", { class: "gorev" }, x.g.map(function (g) { return el("li", {}, yazi(g)); }))].concat(ekranlar(x, "Program bunu yazmalı"), kutu,
      el("div", { class: "dugmeler sol" }, [dugme("Kontrol et", kontrol, true), kop, sil]),
      ac("İpucu", el("p", {}, yazi(x.ipucu))), ac("Çözümü göster", el("div", { class: "yigin" }, [el("p", {}, "Önce kendin dene. Farklı yazıp aynı çıktıyı alıyorsan seninki de doğrudur."), kodBlok(x.cozum, true)])));
  }

  /* ---- Panel ---- */
  function panelCiz() {
    A.tusBirak();
    var etkin = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.o : null;
    govde = el("div", { class: "yaprak" });
    koy(kok, [
      el("div", {}, [
        el("h1", { tabindex: "-1" }, "Nesne Yönelimli Programlama"),
        tur ? null : el("p", { class: "sinav-bilgi" }, ["Sınav " + F.gunYaz(ders) + ", ", F.bitisik(F.saatYaz(ders)), ", ", F.bitisik(ders.sinif + "."), " ", F.kalan(ders).basladi ? null : "Kalan süre: ", el("strong", {}, F.kalanSpan(ders))]),
        tur ? null : el("p", { class: "not" }, "Haftalarda hocanın 16, 23 ve 30 Aralık'ta labda sorduğu kodlar, Ders 5, 6 ve 7'de derste işlediği PDF'ler var. Benzer kodlar, testler ve etkinlikler bunlara bakılarak hazırlandı.")]),
      tur ? null : el("nav", { class: "bolumler", "aria-label": "Bölümler" }, [["notlar", "Çalışma notları"], ["lab", "Lab ve ders örnekleri"], ["calis", "Test ve kod yazma"]].map(function (b) {
        return el("button", { class: "dugme", type: "button", "data-o": b[0], "aria-current": bolum === b[0] ? "page" : null, onclick: function () { git(hafta, b[0]); } }, b[1]);
      })),
      el("div", { class: "haftalar iki-sira", role: "group", "aria-label": "Hafta ve ders seçimi" }, V.map(function (h) { return [String(h.no), adi(h)]; }).concat([["tumu", "Hepsi"]]).map(function (h) {
        return el("button", { class: "hafta", type: "button", "data-o": h[0], "aria-current": hafta === h[0] ? "true" : null, onclick: function () { if (h[0] !== hafta) git(h[0], bolum, tur); } }, h[1]);
      })), govde]);
    if (etkin) { var d = kok.querySelector('[data-o="' + etkin + '"]'); if (d) d.focus({ preventScroll: true }); }
    if (bolum === "notlar") notCiz();
    else if (bolum === "lab") labCiz();
    else if (!tur) listeCiz();
    else if (!sorular(tur === "test" || tur === "deneme" ? "testler" : tur).length) {
      koy(govde, el("div", { class: "bos" }, [el("p", {}, "Bu bölümde seçtiğin düzeyde soru yok."), dugme("Bütün düzeyleri göster", function () { duzey = "hepsi"; F.yaz("nesne.duzey", duzey); panelCiz(); }, true), donus()]));
    }
    else if (tur === "test") A.testOyna();
    else if (tur === "deneme") A.denemeOyna();
    else if (tur === "cikti") etkinlik("cikti", "Çıktıyı yaz", ciktiCiz);
    else if (tur === "hata") etkinlik("hata", "Hatayı bul", hataCiz);
    else if (tur === "bosluk") etkinlik("bosluk", "Boşluk doldur", boslukCiz);
    else if (tur === "sirala") etkinlik("sirala", "Kodu sırala", siralaCiz);
    else etkinlik("yaz", "Sıfırdan yaz", yazCiz);
  }
  F.ekranlar.nesne = function (kap, yol, d) {
    var eski = bolum + "/" + tur;
    kok = kap; ders = d; document.title = "Nesne Yönelimli Programlama | Final Defteri";
    hafta = yol[0] === "tumu" || V.some(function (h) { return String(h.no) === yol[0]; }) ? yol[0] : "1";
    bolum = yol[1] === "lab" || yol[1] === "calis" ? yol[1] : "notlar";
    tur = bolum === "calis" && CIZIM[yol[2]] ? yol[2] : null;
    panelCiz();
    if (eski !== bolum + "/" + tur) window.scrollTo(0, 0);
  };
})();
