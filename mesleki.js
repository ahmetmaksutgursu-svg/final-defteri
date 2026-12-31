/* Mesleki Yabancı Dil: kelime listesi ve çalışma modu */
(function () {
  "use strict";
  var el = F.el, koy = F.koy, V = window.MESLEKI;
  var HAFTALAR = [["1", "1. Hafta"], ["2", "2. Hafta"], ["3", "3. Hafta"], ["tumu", "Hepsi"]];
  var KART_SAYISI = 6, SORU_SAYISI = 10, DENEME_SAYISI = 20, KELIME_SAYISI = 8;
  var kapsam = F.oku("kapsam") === "tumu" ? "tumu" : "cizili";
  var gizli = F.oku("gizli") === "1";
  var yalnizKalan = false, arama = "";
  var bilinen; try { bilinen = new Set(JSON.parse(F.oku("bilinen") || "[]")); } catch (e) { bilinen = new Set(); }
  var kok, ders, hafta, bolum, oyun, govde, tus = null;

  function bil(id, evet) { if (evet) bilinen.add(id); else bilinen.delete(id); F.yaz("bilinen", JSON.stringify(Array.from(bilinen))); }
  function karistir(d) { d = d.slice(); for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
  function havuz(hepsiDahil) {
    return V.kelimeler.filter(function (k) {
      return (hafta === "tumu" || String(k.hafta) === hafta) && (kapsam === "tumu" || k.cizili) && (hepsiDahil || !yalnizKalan || !bilinen.has(k.id));
    });
  }
  function git(h, b, o) { location.hash = ["mesleki", h, b, o].filter(Boolean).join("/"); }

  function harfMi(c) { return !!c && /[A-Za-z]/.test(c); }
  // Kelimenin cümledeki yeri; başka bir kelimenin içine denk gelmesin.
  function yer(k) {
    var c = V.cumleler[k.cumle][0], i = c.indexOf(k.gecen);
    while (i > -1 && (harfMi(c[i - 1]) || harfMi(c[i + k.gecen.length]))) i = c.indexOf(k.gecen, i + 1);
    return i > -1 ? i : c.indexOf(k.gecen);
  }
  function cumle(k, bosluk) {
    var c = V.cumleler[k.cumle][0], i = yer(k), orta = bosluk
      ? el("span", { class: "bosluk", role: "img", "aria-label": "boşluk" }, "\u00a0")
      : el("mark", {}, k.gecen);
    return [c.slice(0, i), orta, c.slice(i + k.gecen.length)];
  }

  function dinleDugmesi(k) {
    if (!("speechSynthesis" in window)) return null;
    var b = el("button", { class: "dinle", type: "button", "aria-label": k.en + ", İngilizce dinle", title: "Dinle", onclick: function () {
      speechSynthesis.cancel(); var s = new SpeechSynthesisUtterance(k.en); s.lang = "en-US"; s.rate = .9; speechSynthesis.speak(s);
    } });
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
    return b;
  }

  /* ---- Kelime listesi ---- */
  function turkce(metin, sinif, ne) {
    var p = el("p", { class: "tr " + sinif, lang: "tr" }, metin);
    if (!gizli) return p;
    return el("button", { class: "ortu", type: "button", onclick: function () {
      p.tabIndex = -1; this.replaceWith(p); p.focus({ preventScroll: true });
    } }, ne);
  }
  function satir(k) {
    return el("li", { class: "kelime" }, [
      el("div", { class: "isaret" }, el("input", { type: "checkbox", checked: bilinen.has(k.id), "aria-label": k.en + ": öğrendim", title: "Öğrendim", onchange: function () { bil(k.id, this.checked); ozetle(); } })),
      el("div", {}, [
        el("div", { class: "en-satir" }, [el("p", { class: "en", lang: "en" }, k.en), dinleDugmesi(k)]),
        k.es ? el("p", { class: "es", lang: "en" }, "= " + k.es) : null,
        turkce(k.tr, "anlam", "Anlamını göster")
      ]),
      el("div", { class: "cumleler" }, [el("p", { class: "cumle", lang: "en" }, cumle(k)), turkce(V.cumleler[k.cumle][1], "", "Cümlenin Türkçesini göster")])
    ]);
  }
  var ozet;
  function ozetle() {
    var h = havuz(true), b = h.filter(function (k) { return bilinen.has(k.id); }).length;
    ozet.textContent = h.length + " kelime, " + b + " tanesi öğrenildi. Öğrendiğini kenardaki kutudan işaretle.";
  }
  function kapsamSecici(sonra) {
    return el("fieldset", { class: "secici" }, [el("legend", { class: "gizli-metin" }, "Hangi kelimeler")].concat([["cizili", "Altı çizililer"], ["tumu", "Tüm işaretliler"]].map(function (s) {
      return el("label", {}, [el("input", { type: "radio", name: "kapsam", checked: kapsam === s[0], onchange: function () { kapsam = s[0]; F.yaz("kapsam", kapsam); sonra(); } }), s[1]]);
    })));
  }
  function listeCiz() {
    var ul = el("ul", { class: "kelimeler" });
    ozet = el("p", { class: "ozet" });
    function doldur() {
      var a = arama.toLocaleLowerCase("tr").trim(), ai = arama.toLowerCase().trim();
      var l = havuz(true).filter(function (k) {
        return !a || k.en.toLowerCase().includes(ai) || (k.es || "").toLowerCase().includes(ai) || k.tr.toLocaleLowerCase("tr").includes(a);
      });
      koy(ul, l.length ? l.map(satir) : el("li", { class: "bos" }, [el("p", {}, "“" + arama + "” için kelime bulunamadı."),
        el("button", { class: "dugme", type: "button", onclick: function () { arama = ""; kutu.value = ""; doldur(); kutu.focus(); } }, "Aramayı temizle")]));
      ozetle();
    }
    var kutu = el("input", { class: "ara", type: "search", placeholder: "Kelime ara", "aria-label": "Kelime ara", value: arama, oninput: function () { arama = this.value; doldur(); } });
    var gizle = el("button", { class: "dugme", type: "button", "aria-pressed": String(gizli), onclick: function () {
      gizli = !gizli; F.yaz("gizli", gizli ? "1" : "0"); yazi(); doldur();
    } });
    function yazi() { gizle.textContent = gizli ? "Türkçeyi göster" : "Türkçeyi gizle"; gizle.setAttribute("aria-pressed", String(gizli)); }
    yazi(); doldur();
    koy(govde, [el("div", { class: "araclar" }, [kutu, kapsamSecici(doldur), gizle]), ozet, ul]);
  }

  /* ---- Çalışma modu ---- */
  var CIZIM = {
    kart: '<rect x="16" y="8" width="58" height="40" rx="4" transform="rotate(-7 45 28)" fill="var(--ikinci)" stroke="var(--kenar)"/><rect x="16" y="18" width="58" height="40" rx="4" fill="var(--kagit)" stroke="var(--kenar)"/><path d="M16 28h58" stroke="var(--marj)"/><path d="M30 41h30" stroke="var(--vurgu)" stroke-width="3"/>',
    esle: '<g stroke="var(--kenar)"><rect x="8" y="10" width="34" height="22" rx="4" fill="var(--vurgu-zemin)"/><rect x="48" y="10" width="34" height="22" rx="4" fill="var(--kagit)"/><rect x="8" y="40" width="34" height="22" rx="4" fill="var(--kagit)"/><rect x="48" y="40" width="34" height="22" rx="4" fill="var(--vurgu-zemin)"/></g><path d="M34 27l22 18" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"/>',
    test: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="8" y="8" width="74" height="15" rx="4"/><rect x="8" y="28" width="74" height="15" rx="4" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><rect x="8" y="48" width="74" height="15" rx="4"/></g><path d="M66 35l4 4 7-8" fill="none" stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    hafiza: '<rect x="10" y="12" width="32" height="48" rx="4" fill="var(--k-mesleki)"/><rect x="48" y="12" width="32" height="48" rx="4" fill="var(--kagit)" stroke="var(--kenar)"/><path d="M56 36h16" stroke="var(--vurgu)" stroke-width="3"/><path d="M17 22l18 28M17 36l10 16M25 20l10 16" stroke="var(--etiket)" stroke-opacity=".3"/>',
    deneme: '<rect x="18" y="4" width="54" height="64" rx="4" fill="var(--kagit)" stroke="var(--kenar)"/><g fill="none" stroke="var(--kenar)"><circle cx="30" cy="20" r="4"/><circle cx="30" cy="36" r="4" fill="var(--vurgu)" stroke="var(--vurgu)"/><circle cx="30" cy="52" r="4"/><path d="M42 20h20M42 36h20M42 52h14" stroke-width="3" stroke-linecap="round"/></g>',
    bul: '<g stroke="var(--vurgu)" stroke-width="3" stroke-linecap="round"><path d="M8 48h14M30 48h14M52 48h14M74 48h9"/></g><g fill="var(--murekkep)" font-family="var(--yazi)" font-weight="700" font-size="24" text-anchor="middle"><text x="15" y="40">p</text><text x="59" y="40">i</text></g>',
    sirala: '<g fill="var(--kagit)" stroke="var(--kenar)"><rect x="8" y="24" width="22" height="26" rx="4" transform="rotate(-8 19 37)"/><rect x="34" y="20" width="22" height="26" rx="4" transform="rotate(6 45 33)"/><rect x="60" y="26" width="22" height="26" rx="4" transform="rotate(-4 71 39)"/></g><g fill="var(--vurgu)" font-family="var(--yazi)" font-weight="700" font-size="18" text-anchor="middle"><text x="19" y="43">r</text><text x="45" y="39">p</text><text x="71" y="45">o</text></g>',
    avi: '<g fill="var(--soluk)" font-family="var(--yazi)" font-size="15" text-anchor="middle"><text x="18" y="20">k</text><text x="36" y="20">e</text><text x="54" y="20">s</text><text x="72" y="20">m</text><text x="18" y="60">t</text><text x="36" y="60">a</text><text x="54" y="60">r</text><text x="72" y="60">o</text></g><rect x="8" y="27" width="74" height="20" rx="10" fill="var(--vurgu-zemin)" stroke="var(--vurgu)"/><g fill="var(--murekkep)" font-family="var(--yazi)" font-weight="700" font-size="15" text-anchor="middle"><text x="18" y="42">l</text><text x="36" y="42">o</text><text x="54" y="42">g</text><text x="72" y="42">s</text></g>',
    bosluk: '<g stroke="var(--kenar)" stroke-width="3" stroke-linecap="round"><path d="M10 16h66M10 36h14M66 36h12M10 56h48"/></g><path d="M30 38h30" stroke="var(--vurgu)" stroke-width="3"/>'
  };
  var OYUNLAR = [
    ["Testler", [
      ["test", "Şıklı sorular", "10 soru, cevabı hemen gör."],
      ["bosluk", "Boşluk doldurma", "Ders metnindeki cümleyi tamamla."],
      ["deneme", "Deneme testi", "20 karışık soru, puanın en sonda."]]],
    ["Kelime oyunları", [
      ["bul", "Harf harf bul", "Türkçesinden kelimeyi tahmin et."],
      ["sirala", "Harfleri sırala", "Karışık harflerden kelimeyi kur."],
      ["avi", "Kelime avı", "Tabloda saklı kelimeleri bul."]]],
    ["Kart oyunları", [
      ["kart", "Kelime kartları", "Çevir, bilmediklerin yeniden gelsin."],
      ["esle", "Eşleştirme", "Kelimeyi Türkçesiyle eşleştir."],
      ["hafiza", "Hafıza kartları", "Kartlar kapalı, çiftleri aklında tut."]]]
  ];
  function oyunlarCiz() {
    var n = el("p", { class: "ozet", role: "status" });
    function say() { var h = havuz().length; n.textContent = h + " kelimeyle çalışacaksın."; }
    var kalan = el("button", { class: "dugme", type: "button", "aria-pressed": String(yalnizKalan), onclick: function () {
      yalnizKalan = !yalnizKalan; this.setAttribute("aria-pressed", String(yalnizKalan)); say();
    } }, "Yalnız öğrenmediklerim");
    say();
    koy(govde, [el("div", { class: "araclar" }, [kapsamSecici(say), kalan]), n,
      el("div", { class: "oyun-gruplari" }, OYUNLAR.map(function (g) {
        return el("section", {}, [el("h2", {}, g[0]), el("div", { class: "oyunlar" }, g[1].map(function (o) {
          var b = el("button", { class: "oyun", type: "button", onclick: function () { git(hafta, "calis", o[0]); } });
          b.innerHTML = '<svg viewBox="0 0 90 72" aria-hidden="true">' + CIZIM[o[0]] + "</svg>";
          b.append(el("span", {}, [el("strong", {}, o[1]), el("span", {}, o[2])]));
          return b;
        }))]);
      }))]);
  }
  function sahne(baslik, sayac, icerik, oran) {
    koy(govde, el("div", { class: "sahne" }, [
      el("div", { class: "sahne-ust" }, [el("h2", { tabindex: "-1" }, baslik), el("span", { class: "sayac" }, sayac)]),
      oran === undefined ? null : el("progress", { max: "1", value: oran, "aria-label": "İlerleme" })
    ].concat(icerik)));
  }
  function cikis() { return el("button", { class: "dugme", type: "button", onclick: function () { git(hafta, "calis"); } }, "Oyunlara dön"); }
  function odak(s) { var d = govde.querySelector(s); if (d) d.focus({ preventScroll: true }); }
  function sozluk(l) { return el("ul", {}, l.map(function (k) { return el("li", {}, [el("b", { lang: "en" }, k.en), el("span", {}, k.tr)]); })); }

  function kartOyna() {
    var tum = havuz(), kuyruk = karistir(tum), bilinenTur = 0, tekrar = new Set(), kart;
    function cevir() { kart.classList.toggle("cevrik"); durum(); }
    function durum() {
      var c = kart.classList.contains("cevrik");
      kart.querySelector(".on").setAttribute("aria-hidden", String(c)); kart.querySelector(".arka").setAttribute("aria-hidden", String(!c));
    }
    function sonraki(bildi) {
      var k = kuyruk.shift();
      if (bildi) { bilinenTur++; bil(k.id, true); } else { tekrar.add(k); bil(k.id, false); kuyruk.splice(Math.min(4, kuyruk.length), 0, k); }
      ciz();
    }
    function ciz() {
      if (!kuyruk.length) {
        tus = null;
        sahne("Kartlar bitti", tum.length + " kelime", el("div", { class: "sonuc" }, [
          el("p", {}, tekrar.size ? "Şu kelimelerde takıldın, bir tur daha bakmak iyi olur:" : "Hepsini ilk görüşte bildin."),
          tekrar.size ? sozluk(Array.from(tekrar)) : null,
          el("div", { class: "dugmeler" }, [el("button", { class: "dugme ana", type: "button", onclick: function () { kuyruk = karistir(tekrar.size ? Array.from(tekrar) : tum); tum = kuyruk.slice(); tekrar = new Set(); bilinenTur = 0; ciz(); } }, tekrar.size ? "Takıldıklarımı tekrarla" : "Baştan başla"), cikis()])
        ]), 1);
        odak("h2"); return;
      }
      var k = kuyruk[0];
      kart = el("button", { class: "kart", type: "button", onclick: cevir }, el("span", { class: "kart-ic" }, [
        el("span", { class: "yuz on" }, [el("span", { class: "kart-soz", lang: "en" }, k.en), el("span", { class: "soluk" }, "Çevirmek için dokun")]),
        el("span", { class: "yuz arka" }, [el("span", { class: "kart-soz" }, k.tr), el("span", { class: "cumle-orta", lang: "en" }, cumle(k))])
      ]));
      durum();
      sahne("Kelime kartları", bilinenTur + " / " + tum.length + " bilindi", [kart, el("div", { class: "dugmeler" }, [
        el("button", { class: "dugme", type: "button", onclick: function () { sonraki(false); } }, "Tekrar sor"),
        el("button", { class: "dugme ana", type: "button", onclick: function () { sonraki(true); } }, "Biliyorum")
      ]), cikisDuz()], bilinenTur / tum.length);
      odak(".kart");
    }
    tus = function (o) { if (o.key === "ArrowRight") sonraki(true); else if (o.key === "ArrowLeft") sonraki(false); };
    ciz();
  }
  function cikisDuz() { return el("button", { class: "duz", type: "button", onclick: function () { git(hafta, "calis"); } }, "Oyunlara dön"); }

  function esleOyna(kapaliOyna) {
    var adaylar = karistir(havuz()), secilen = [];
    adaylar.forEach(function (k) { if (secilen.length < KART_SAYISI && secilen.every(function (s) { return !yakin(s, k); })) secilen.push(k); });
    var taslar = karistir(secilen.reduce(function (d, k) { return d.concat([{ k: k, t: "en" }, { k: k, t: "tr" }]); }, []));
    var ilk = null, bekle = false, hamle = 0, bulunan = 0;
    var sayac = el("span", {}, "0 hamle"), alan = el("div", { class: "taslar" });
    var haber = el("p", { class: "gizli-metin", role: "status" });
    function goster(t, ac) {
      t.d.classList.toggle("kapali", !ac);
      t.d.textContent = ac ? t.k[t.t] : ""; if (ac) t.d.lang = t.t;
      if (ac) t.d.removeAttribute("aria-label"); else t.d.setAttribute("aria-label", "Kapalı kart");
    }
    taslar.forEach(function (t) {
      t.d = el("button", { class: "tas" + (t.t === "tr" ? " tr-tas" : ""), type: "button", onclick: function () { sec(t); } });
      goster(t, !kapaliOyna); alan.append(t.d);
    });
    function sec(t) {
      if (bekle || t.bitti) return;
      if (ilk === t) { if (!kapaliOyna) { t.d.classList.remove("secili"); ilk = null; } return; }
      if (kapaliOyna) goster(t, true);
      t.d.classList.add("secili");
      if (!ilk) { ilk = t; return; }
      var a = ilk; ilk = null; hamle++; sayac.textContent = hamle + " hamle";
      a.d.classList.remove("secili"); t.d.classList.remove("secili");
      if (a.k === t.k) {
        [a, t].forEach(function (x) { x.bitti = true; x.d.classList.add("eslesti"); x.d.setAttribute("aria-disabled", "true"); });
        haber.textContent = a.k.en + ", " + a.k.tr + ". Eşleşti.";
        if (++bulunan === secilen.length) bitir();
      } else {
        bekle = true; haber.textContent = "Eşleşmedi.";
        a.d.classList.add("hatali"); t.d.classList.add("hatali");
        setTimeout(function () {
          [a, t].forEach(function (x) { x.d.classList.remove("hatali"); if (kapaliOyna) goster(x, false); }); bekle = false;
        }, kapaliOyna ? 1100 : 500);
      }
    }
    function bitir() {
      koy(alt, [el("p", {}, "Tüm çiftleri " + hamle + " hamlede buldun."), el("div", { class: "dugmeler" }, [el("button", { class: "dugme ana", type: "button", onclick: function () { esleOyna(kapaliOyna); } }, "Yeni kelimelerle oyna"), cikis()])]);
      odak(".dugme.ana");
    }
    var alt = el("div", { class: "bos", style: "padding:0" }, cikis());
    sahne(kapaliOyna ? "Hafıza kartları" : "Eşleştirme", sayac, [alan, haber, alt]);
    odak("h2");
  }

  /* Şıklarda iki doğru cevap olmasın: anlamı yakın kelimeler aynı soruya girmez. */
  var YAKIN = [
    "concise brevity pithy", "expansive substantial further-reaching", "explore,exploratory prompts,investigation,discovery,digging deeper into",
    "crucial,crucially,essential,essentials of the case,particularly valuable", "diverse,range of forms,versatility,a slew of", "handle,tasked with",
    "illustrates,reveal,describe,elaborates on,sketches,extras to indicate,represents", "ambiguous,unclear,convoluted,abstract", "inaccurate,misspellings,incomplete",
    "verbose,overly wordy,overly long,waffled,convoluted,excessively,discursive", "leveraged,leveraging,employing,employed in NLP,token usage", "prior,previous interactions,the previous passage",
    "incorporating,introduces,counts toward,combining,involves", "separate,distinct", "analogous,comparative,comparison", "craft,re-crafted,curate", "unessential,merely,irrelevant,off-topic",
    "gauge,evaluate,measuring and optimizing,metrics", "break down,dividing,parse,manageable pieces,process of tokenizing text", "identify,identifying security needs", "tie into,correlates to,related to,relevant,links between words,depending on,closer to,contextual prompts",
    "impact,implications", "aligned,coherent,intelligible,clarity", "immediately,immediate,eventually,timelier", "optimize,measuring and optimizing,adjusts,course-correct", "brevity,concise", "granular,nuanced,sensitive,elaborates on", "imaginative,exercise imagination",
    "external,external sources,resources", "convey,deliver responses,elicit", "efficient,efficiency,efficient prompts", "seek,intent,purpose of the prompt,desirable,expectations", "struggle,tricky,frustrating", "sequential order,sequence-specific,procedural prompts", "guidelines,generating a list of instructions,high-level commands", "all input,the input of prompts,different modalities of input", "add up,drive up", "flexible,flexibility,versatility", "at the core of,constituent,atomic unit of text"
  ].map(function (g) { return g.split(g.includes(",") ? "," : " "); });
  function parcalar(s) { return s.toLocaleLowerCase("tr").replace(/\(.*?\)/g, "").split(/[^a-zçğıöşüâî]+/).filter(function (p) { return p.length > 3; }).map(function (p) { return p.slice(0, 5); }); }
  function yakin(a, b) {
    if (a.en === b.en) return true;
    if (YAKIN.some(function (g) { return g.includes(a.en) && g.includes(b.en); })) return true;
    var pa = parcalar(a.tr), ea = parcalar(a.en);
    return parcalar(b.tr).some(function (p) { return pa.includes(p); }) || parcalar(b.en).some(function (p) { return ea.includes(p); });
  }
  function celdirici(k) {
    var cs = V.cumleler[k.cumle][0].toLowerCase(), tek = !k.en.includes(" "), secilen = [];
    function dene(l) { karistir(l).forEach(function (x) { if (secilen.length < 3 && !yakin(x, k) && secilen.every(function (s) { return !yakin(s, x); }) && !cs.includes(x.gecen.toLowerCase())) secilen.push(x); }); }
    var ayni = V.kelimeler.filter(function (x) { return !x.en.includes(" ") === tek; });
    dene(ayni.filter(function (x) { return x.hafta === k.hafta; })); dene(ayni); dene(V.kelimeler);
    return secilen;
  }
  F.denetim = { yakin: yakin, celdirici: celdirici, yer: yer };

  function sikYazi(s, tip) { return el("span", { lang: tip === "en" ? "tr" : "en" }, tip === "en" ? s.tr : tip === "tr" ? s.en : s.gecen.toLowerCase() === s.en.toLowerCase() ? s.en : s.gecen); }
  function soruMetni(k, tip) {
    return tip === "bosluk"
      ? [el("p", { class: "soru-metin uzun", lang: "en", tabindex: "-1" }, cumle(k, true)), el("p", { class: "tr" }, V.cumleler[k.cumle][1])]
      : [el("p", { class: "soluk" }, tip === "en" ? "Türkçe karşılığı hangisi?" : "İngilizcesi hangisi?"), el("p", { class: "soru-metin", lang: tip === "en" ? "en" : "tr", tabindex: "-1" }, tip === "en" ? k.en : k.tr)];
  }

  /* Deneme: cevaplar değiştirilebilir, doğrular ancak bitince görünür. */
  function denemeOyna() {
    var sorular = karistir(havuz()).slice(0, DENEME_SAYISI).map(function (k, i) { return { k: k, tip: ["en", "tr", "bosluk"][i % 3], s: karistir([k].concat(celdirici(k))), c: null }; });
    var no = 0;
    function ciz(odakla) {
      var q = sorular[no], bos = sorular.filter(function (x) { return x.c === null; }).length, son = no === sorular.length - 1;
      function sec(i) { q.c = i; ciz(".sik[aria-pressed=true]"); }
      tus = function (o) { var i = "1234".indexOf(o.key); if (i < 0) i = "abcd".indexOf(o.key.toLowerCase()); if (o.key.length === 1 && i > -1 && i < q.s.length) sec(i); };
      sahne("Deneme testi", (no + 1) + " / " + sorular.length, [
        el("div", { class: "soru" }, soruMetni(q.k, q.tip).concat(el("div", { class: "siklar" }, q.s.map(function (s, i) {
          return el("button", { class: "sik", type: "button", "aria-pressed": String(q.c === i), onclick: function () { sec(i); } }, [el("b", {}, "ABCD"[i]), sikYazi(s, q.tip)]);
        })))),
        el("div", { class: "dugmeler" }, [
          no ? el("button", { class: "dugme", type: "button", onclick: function () { no--; ciz(".soru-metin"); } }, "Önceki") : null,
          el("button", { class: "dugme ana", type: "button", onclick: function () { if (son) bitir(); else { no++; ciz(".soru-metin"); } } }, son ? "Testi bitir" : "Sonraki")]),
        el("p", { class: "soluk" }, bos ? bos + " soru boş" : "Bütün soruları cevapladın."), cikisDuz()], (sorular.length - bos) / sorular.length);
      odak(odakla);
    }
    function bitir() {
      tus = null;
      var kacan = sorular.filter(function (q) { return q.c === null || q.s[q.c] !== q.k; }), dogru = sorular.length - kacan.length, bos = kacan.filter(function (q) { return q.c === null; }).length;
      sahne("Puanın " + Math.round(100 * dogru / sorular.length), dogru + " doğru, " + (kacan.length - bos) + " yanlış, " + bos + " boş", el("div", { class: "sonuc" }, [
        el("p", {}, kacan.length ? "Bir daha bakman gereken kelimeler:" : "Hepsi doğru."),
        kacan.length ? sozluk(kacan.map(function (q) { return q.k; })) : null,
        el("div", { class: "dugmeler" }, [
          kacan.length ? el("button", { class: "dugme ana", type: "button", onclick: function () { testOyna("test", kacan.map(function (q) { return q.k; })); } }, "Bunları tekrar sor") : null,
          el("button", { class: "dugme" + (kacan.length ? "" : " ana"), type: "button", onclick: denemeOyna }, "Yeni deneme"), cikis()])
      ]), 1);
      odak("h2");
    }
    ciz(".soru-metin");
  }

  /* ---- Kelime oyunları ---- */
  function harf(o) { return o.key.length === 1 ? o.key.toLocaleLowerCase("tr").replace("ı", "i") : ""; }
  function tekKelime(enUzun) { return havuz().filter(function (k) { return /^[a-z]+$/.test(k.en) && k.en.length > 3 && k.en.length <= enUzun; }); }
  function azKelime(oyna) {
    koy(govde, el("div", { class: "bos" }, [el("p", {}, "Bu seçimde oyun için yeterli kelime yok. Haftadaki bütün kelimelerle oynayabilirsin."),
      el("div", { class: "dugmeler" }, [el("button", { class: "dugme ana", type: "button", onclick: function () { kapsam = "tumu"; F.yaz("kapsam", kapsam); yalnizKalan = false; oyna(); } }, "Bütün kelimelerle oyna"), cikis()])]));
    odak(".dugme.ana");
  }
  function turSonu(ad, toplam, kacan, tekrar) {
    tus = null;
    sahne(ad + " bitti", toplam + " kelimede " + (toplam - kacan.length) + " doğru", el("div", { class: "sonuc" }, [
      el("p", {}, kacan.length ? "Bulamadıkların:" : "Hepsini buldun."), kacan.length ? sozluk(kacan) : null,
      el("div", { class: "dugmeler" }, [el("button", { class: "dugme ana", type: "button", onclick: function () { tekrar(); } }, "Yeni kelimelerle oyna"), cikis()])]), 1);
    odak("h2");
  }
  function cevapSatiri(k, bildi, sonraki) {
    return [el("p", {}, [el("strong", {}, bildi ? "Doğru. " : "Kelime: "), el("span", { lang: "en" }, k.en), ": " + k.tr]),
      el("p", { class: "cumle", lang: "en" }, cumle(k)), el("p", { class: "tr" }, V.cumleler[k.cumle][1]),
      el("div", {}, el("button", { class: "dugme ana", type: "button", onclick: sonraki }, "Devam et"))];
  }

  function bulOyna() {
    var HAK = 6, tur = karistir(havuz().filter(function (k) { return k.en.length < 24; })).slice(0, KELIME_SAYISI), no = 0, kacan = [];
    if (!tur.length) return azKelime(bulOyna);
    function ciz() {
      if (no === tur.length) return turSonu("Harf harf bul", tur.length, kacan, bulOyna);
      var k = tur[no], soz = k.en.toLowerCase(), denenen = new Set(), hak = HAK, bitti = false;
      var kutular = el("p", { class: "harfler", lang: "en" }), haklar = el("p", { class: "haklar" }), altta = el("div", { class: "geri", role: "status" }), tuslar = {};
      function yenile() {
        koy(kutular, soz.split(" ").map(function (p) {
          return el("span", { class: "harf-kelime" }, p.split("").map(function (h) {
            var acik = !/[a-z]/.test(h) || denenen.has(h) || bitti;
            return el("span", { class: /[a-z]/.test(h) ? "harf" + (bitti && !denenen.has(h) ? " kacan" : "") : null }, acik ? h : "\u00a0");
          }));
        }));
        kutular.setAttribute("aria-label", soz.split("").map(function (h) { return !/[a-z]/.test(h) || denenen.has(h) || bitti ? h : "boş"; }).join(" "));
        koy(haklar, [el("span", {}, hak + " yanlış hakkın var"), el("span", { class: "yapraklar", "aria-hidden": "true" }, Array.from({ length: HAK }, function (_, i) { return el("span", { class: i < hak ? null : "kopuk" }); }))]);
      }
      function dene(h) {
        if (bitti || !tuslar[h] || denenen.has(h)) return;
        denenen.add(h); var var_ = soz.includes(h);
        tuslar[h].classList.add(var_ ? "dogru" : "yanlis"); tuslar[h].setAttribute("aria-disabled", "true");
        if (!var_) hak--;
        var bildi = soz.split("").every(function (x) { return !/[a-z]/.test(x) || denenen.has(x); });
        if (bildi || !hak) {
          bitti = true; if (!bildi) kacan.push(k);
          klavye.hidden = true; koy(altta, cevapSatiri(k, bildi, function () { no++; ciz(); }));
        }
        yenile(); if (bitti) odak(".geri .dugme");
      }
      var klavye = el("div", { class: "klavye", role: "group", "aria-label": "Harfler" }, "abcdefghijklmnopqrstuvwxyz".split("").map(function (h) {
        return (tuslar[h] = el("button", { class: "harf-tus", type: "button", lang: "en", onclick: function () { dene(h); } }, h));
      }));
      tus = function (o) { dene(harf(o)); };
      yenile();
      sahne("Harf harf bul", (no + 1) + " / " + tur.length, [el("div", { class: "soru orta" }, [el("p", { class: "soru-metin", tabindex: "-1" }, k.tr), kutular, haklar, klavye, altta]), cikisDuz()], no / tur.length);
      odak(".soru-metin");
    }
    ciz();
  }

  function siralaOyna() {
    var tur = karistir(tekKelime(13)).slice(0, KELIME_SAYISI), no = 0, kacan = [];
    if (tur.length < 3) return azKelime(siralaOyna);
    function ciz() {
      if (no === tur.length) return turSonu("Harfleri sırala", tur.length, kacan, siralaOyna);
      var k = tur[no], soz = k.en, bitti = false, dizi = soz.split(""), secili = [];
      do { dizi = karistir(dizi); } while (dizi.join("") === soz);
      var cevap = el("div", { class: "sira cevap", role: "group", "aria-label": "Kurduğun kelime" }), kaynak = el("div", { class: "sira", role: "group", "aria-label": "Harfler" }), altta = el("div", { class: "geri", role: "status" });
      function tas(i, tikla) { return el("button", { class: "harf-tas", type: "button", lang: "en", "data-i": String(i), onclick: tikla }, dizi[i]); }
      function yenile() {
        koy(cevap, secili.map(function (i, s) { return tas(i, function () { if (!bitti) { secili.splice(s, 1); yenile(); odak('.sira:not(.cevap) [data-i="' + i + '"]'); } }); })
          .concat(Array.from({ length: soz.length - secili.length }, function () { return el("span", { class: "harf-yer", "aria-hidden": "true" }); })));
        koy(kaynak, dizi.map(function (_, i) { return secili.includes(i) ? el("span", { class: "harf-yer dolu", "aria-hidden": "true" }) : tas(i, function () { ekle(i); }); }));
      }
      function ekle(i) {
        if (bitti || secili.includes(i)) return;
        secili.push(i); yenile();
        if (secili.length < soz.length) { odak(".sira:not(.cevap) .harf-tas"); return; }
        if (secili.map(function (x) { return dizi[x]; }).join("") === soz) return kapat(true);
        cevap.classList.remove("hatali"); void cevap.offsetWidth; cevap.classList.add("hatali");
        koy(altta, el("p", {}, "Olmadı. Harflere dokunup geri al ya da baştan dene."));
      }
      function kapat(bildi) {
        bitti = true; if (!bildi) { kacan.push(k); secili = []; var kalanlar = dizi.map(function (_, i) { return i; }); soz.split("").forEach(function (h) { var j = kalanlar.findIndex(function (i) { return dizi[i] === h; }); secili.push(kalanlar.splice(j, 1)[0]); }); yenile(); }
        cevap.classList.remove("hatali"); cevap.classList.add("tamam"); kaynak.hidden = true; yardim.hidden = true;
        koy(altta, cevapSatiri(k, bildi, function () { no++; ciz(); })); odak(".geri .dugme");
      }
      var yardim = el("div", { class: "dugmeler" }, [
        el("button", { class: "dugme", type: "button", onclick: function () {
          // Baştan itibaren doğru olan harfleri tutar, bir sonrakini ekler.
          var d = 0; while (d < secili.length && dizi[secili[d]] === soz[d]) d++;
          secili = secili.slice(0, d); koy(altta, []);
          ekle(dizi.findIndex(function (h, i) { return h === soz[d] && !secili.includes(i); }));
        } }, "Bir harf ver"),
        el("button", { class: "dugme", type: "button", onclick: function () { secili = []; koy(altta, []); yenile(); } }, "Baştan dene"),
        el("button", { class: "dugme", type: "button", onclick: function () { kapat(false); } }, "Cevabı göster")]);
      tus = function (o) {
        if (bitti) return;
        if (o.key === "Backspace") { secili.pop(); yenile(); return; }
        var h = harf(o); if (h) { var i = dizi.findIndex(function (x, j) { return x === h && !secili.includes(j); }); if (i > -1) ekle(i); }
      };
      yenile();
      sahne("Harfleri sırala", (no + 1) + " / " + tur.length, [el("div", { class: "soru orta" }, [el("p", { class: "soru-metin", tabindex: "-1" }, k.tr), cevap, kaynak, yardim, altta]), cikisDuz()], no / tur.length);
      odak(".soru-metin");
    }
    ciz();
  }

  function aviKur(kelimeler, N) {
    var YON = [[0, 1], [1, 0], [1, 1]], g, tamam = false;
    for (var deneme = 0; deneme < 200 && !tamam; deneme++) {
      g = Array.from({ length: N * N }, function () { return ""; });
      tamam = kelimeler.every(function (w) {
        for (var t = 0; t < 80; t++) {
          var y = YON[Math.floor(Math.random() * 3)], u = w.length - 1;
          var s = Math.floor(Math.random() * (N - y[0] * u)), c = Math.floor(Math.random() * (N - y[1] * u));
          var yerler = w.split("").map(function (_, i) { return (s + y[0] * i) * N + c + y[1] * i; });
          if (yerler.every(function (p, i) { return !g[p] || g[p] === w[i]; })) { yerler.forEach(function (p, i) { g[p] = w[i]; }); return true; }
        }
        return false;
      });
    }
    return tamam ? g.map(function (h) { return h || "abcdefghiklmnoprstuvy"[Math.floor(Math.random() * 21)]; }) : null;
  }
  function aviOyna() {
    var N = 10, liste = karistir(tekKelime(N)).reduce(function (d, k) {
      return d.length < 6 && d.every(function (x) { return !x.en.includes(k.en) && !k.en.includes(x.en); }) ? d.concat(k) : d;
    }, []);
    if (liste.length < 4) return azKelime(aviOyna);
    var g = aviKur(liste.map(function (k) { return k.en; }).sort(function (a, b) { return b.length - a.length; }), N);
    if (!g) return aviOyna();
    var bulunan = new Set(), bas = null, surukle = false, sayac = el("span", {}, "0 / " + liste.length + " bulundu"), haber = el("p", { class: "gizli-metin", role: "status" });
    var hucre = g.map(function (h, i) { return el("button", { class: "hucre", type: "button", lang: "en", "data-i": String(i), tabindex: i ? "-1" : "0" }, h); });
    var tablo = el("div", { class: "avi", role: "group", "aria-label": "Harf tablosu, ok tuşlarıyla gez, Enter ile ilk ve son harfi seç" }, hucre);
    var ipuclari = liste.map(function (k) { return el("li", {}, [el("span", {}, k.tr), el("b", { lang: "en" }, k.en.length + " harf")]); });
    function hat(a, b) {
      var s = Math.floor(b / N) - Math.floor(a / N), c = b % N - a % N, u = Math.max(Math.abs(s), Math.abs(c));
      if (s && c && Math.abs(s) !== Math.abs(c)) return [a];
      return Array.from({ length: u + 1 }, function (_, i) { return a + i * (Math.sign(s) * N + Math.sign(c)); });
    }
    function boya(l) { hucre.forEach(function (d, i) { d.classList.toggle("secili", l.includes(i)); }); }
    function bak(b) {
      var l = hat(bas, b), s = l.map(function (i) { return g[i]; }).join(""), t = s.split("").reverse().join("");
      var j = liste.findIndex(function (k) { return !bulunan.has(k) && (k.en === s || k.en === t); });
      bas = null; boya([]);
      if (j < 0) return;
      bulunan.add(liste[j]); l.forEach(function (i) { hucre[i].classList.add("bulundu"); });
      ipuclari[j].classList.add("bulundu"); ipuclari[j].lastChild.textContent = liste[j].en;
      sayac.textContent = bulunan.size + " / " + liste.length + " bulundu"; haber.textContent = liste[j].en + ", " + liste[j].tr + ". Bulundu.";
      if (bulunan.size === liste.length) {
        koy(alt, [el("p", {}, "Bütün kelimeleri buldun."), el("div", { class: "dugmeler" }, [el("button", { class: "dugme ana", type: "button", onclick: aviOyna }, "Yeni kelimelerle oyna"), cikis()])]);
        odak(".dugme.ana");
      }
    }
    function hangi(o) { var d = document.elementFromPoint(o.clientX, o.clientY); return d && d.classList.contains("hucre") && tablo.contains(d) ? Number(d.dataset.i) : null; }
    tablo.addEventListener("pointerdown", function (o) {
      var i = hangi(o); if (i === null) return;
      if (bas !== null) { bak(i); return; }
      bas = i; surukle = true; boya([i]); try { tablo.setPointerCapture(o.pointerId); } catch (e) {}
    });
    tablo.addEventListener("pointermove", function (o) { if (surukle && bas !== null) { var i = hangi(o); if (i !== null) boya(hat(bas, i)); } });
    // Aynı harfte bırakılırsa o harf başlangıç kalır, ikinci dokunuş kelimeyi bitirir.
    tablo.addEventListener("pointerup", function (o) { if (!surukle) return; surukle = false; var i = hangi(o); if (bas !== null && i !== null && i !== bas) bak(i); });
    tablo.addEventListener("pointercancel", function () { surukle = false; bas = null; boya([]); });
    tablo.addEventListener("keydown", function (o) {
      var i = Number(o.target.dataset.i), y = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[o.key];
      if (y) { o.preventDefault(); var h = i + y; if (h < 0 || h >= N * N || (Math.abs(y) === 1 && Math.floor(h / N) !== Math.floor(i / N))) return; hucre[i].tabIndex = -1; hucre[h].tabIndex = 0; hucre[h].focus(); if (bas !== null) boya(hat(bas, h)); }
      else if (o.key === "Enter" || o.key === " ") { o.preventDefault(); if (bas === null) { bas = i; boya([i]); } else bak(i); }
      else if (o.key === "Escape") { bas = null; boya([]); }
    });
    var alt = el("div", { class: "bos dar" }, el("div", { class: "dugmeler" }, [el("button", { class: "dugme", type: "button", onclick: function () {
      var k = liste.find(function (x) { return !bulunan.has(x); }); if (!k) return;
      ipuclari[liste.indexOf(k)].lastChild.textContent = k.en;
    } }, "Bir kelimeyi göster"), cikis()]));
    sahne("Kelime avı", sayac, [el("div", { class: "avi-alan" }, [tablo, el("div", {}, [el("p", { class: "soluk" }, "Türkçesi verilen kelimeyi tabloda bul. İlk harfinden son harfine sürükle ya da ikisine sırayla dokun."), el("ul", { class: "ipuclari" }, ipuclari)])]), haber, alt]);
    odak("h2");
  }
  F.denetim.aviKur = aviKur;

  function testOyna(tur, liste) {
    var sorular = (liste ? karistir(liste) : karistir(havuz())).slice(0, SORU_SAYISI), no = 0, dogru = 0, yanlislar = [], ad = tur === "test" ? "Şıklı sorular" : "Boşluk doldurma";
    function ciz() {
      if (no === sorular.length) return bitir();
      var k = sorular[no], tip = tur === "bosluk" ? "bosluk" : (no % 2 ? "tr" : "en"), cevap = false;
      var secenek = karistir([k].concat(celdirici(k)));
      var altta = el("div", { class: "geri", role: "status" });
      var dugmeler = secenek.map(function (s, i) {
        return el("button", { class: "sik", type: "button", onclick: function () { isaretle(s, i); } }, [
          el("b", {}, "ABCD"[i]), sikYazi(s, tip), el("i", {})]);
      });
      function isaretle(s, i) {
        if (cevap) return; cevap = true;
        var ok = s === k; if (ok) dogru++; else yanlislar.push(k);
        dugmeler.forEach(function (d, j) {
          d.disabled = true;
          if (secenek[j] === k) { d.classList.add("dogru"); d.lastChild.textContent = "Doğru"; }
          else if (j === i) { d.classList.add("yanlis"); d.lastChild.textContent = "Senin seçimin"; }
        });
        koy(altta, [
          el("p", {}, [el("strong", {}, ok ? "Doğru. " : "Yanlış. "), el("span", { lang: "en" }, k.en), ": " + k.tr]),
          tip === "bosluk" ? null : el("p", { class: "cumle", lang: "en" }, cumle(k)),
          tip === "bosluk" ? null : el("p", { class: "tr" }, V.cumleler[k.cumle][1]),
          el("div", {}, el("button", { class: "dugme ana", type: "button", onclick: function () { no++; ciz(); } }, no + 1 === sorular.length ? "Sonucu gör" : "Sonraki soru"))
        ]);
        odak(".geri .dugme");
      }
      var metin = soruMetni(k, tip);
      tus = function (o) { var i = "1234".indexOf(o.key); if (i < 0) i = "abcd".indexOf(o.key.toLowerCase()); if (o.key.length === 1 && i > -1 && i < secenek.length) isaretle(secenek[i], i); };
      sahne(ad, (no + 1) + " / " + sorular.length, [el("div", { class: "soru" }, metin.concat([el("div", { class: "siklar" }, dugmeler), altta])), cikisDuz()], no / sorular.length);
      odak(".soru-metin");
    }
    function bitir() {
      tus = null;
      sahne("Sonuç", sorular.length + " soruda " + dogru + " doğru", el("div", { class: "sonuc" }, [
        el("p", {}, yanlislar.length ? "Yanlış yaptığın kelimeler:" : "Hepsi doğru."), yanlislar.length ? sozluk(yanlislar) : null,
        el("div", { class: "dugmeler" }, [
          yanlislar.length ? el("button", { class: "dugme ana", type: "button", onclick: function () { testOyna(tur, yanlislar); } }, "Yanlışlarımı tekrar sor") : null,
          el("button", { class: "dugme" + (yanlislar.length ? "" : " ana"), type: "button", onclick: function () { testOyna(tur); } }, "Yeni sorular"), cikis()])
      ]), 1);
      odak("h2");
    }
    ciz();
  }

  document.addEventListener("keydown", function (o) {
    if (!tus || !kok || !kok.isConnected || o.ctrlKey || o.metaKey || o.altKey || o.target.matches("input[type=search],input[type=text]")) return;
    tus(o);
  });

  /* ---- Panel ---- */
  function bosHavuz() {
    koy(govde, el("div", { class: "bos" }, [el("p", {}, "Bu bölümde öğrenmediğin kelime kalmadı."),
      el("button", { class: "dugme ana", type: "button", onclick: function () { yalnizKalan = false; panelCiz(); } }, "Hepsiyle çalış")]));
  }
  function panelCiz() {
    tus = null;
    var etkin = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.o : null;
    var gecis = function (h) { return function () { if (h !== hafta) { arama = ""; git(h, bolum, oyun); } }; };
    govde = el("div", { class: "yaprak" });
    koy(kok, [
      el("div", {}, [
        el("h1", { tabindex: "-1" }, "Mesleki Yabancı Dil"),
        oyun ? null : el("p", { class: "sinav-bilgi" }, ["Sınav " + F.gunYaz(ders) + ", ", F.bitisik(F.saatYaz(ders)), ", ", F.bitisik(ders.sinif + "."), " ", F.kalan(ders).basladi ? null : "Kalan süre: ", el("strong", {}, F.kalanSpan(ders))]),
        oyun ? null : el("p", { class: "not" }, "Buradaki kelimeler vizeden sonra işlenen kelimelerdir.")
      ]),
      oyun ? null : el("nav", { class: "bolumler", "aria-label": "Bölümler" }, [["kelimeler", "Kelimeler"], ["calis", "Çalışma modu: test ve oyunlar"]].map(function (b) {
        return el("button", { class: "dugme", type: "button", "data-o": b[0], "aria-current": bolum === b[0] ? "page" : null, onclick: function () { git(hafta, b[0]); } }, b[1]);
      })),
      el("div", { class: "haftalar", role: "group", "aria-label": "Hafta seçimi" }, HAFTALAR.map(function (h) {
        return el("button", { class: "hafta", type: "button", "data-o": h[0], "aria-current": hafta === h[0] ? "true" : null, onclick: gecis(h[0]) }, h[1]);
      })),
      govde
    ]);
    if (etkin) { var d = kok.querySelector('[data-o="' + etkin + '"]'); if (d) d.focus({ preventScroll: true }); }
    if (bolum === "kelimeler") listeCiz();
    else if (!oyun) oyunlarCiz();
    else if (!havuz().length) bosHavuz();
    else if (oyun === "kart") kartOyna();
    else if (oyun === "esle" || oyun === "hafiza") esleOyna(oyun === "hafiza");
    else if (oyun === "deneme") denemeOyna();
    else if (oyun === "bul") bulOyna();
    else if (oyun === "sirala") siralaOyna();
    else if (oyun === "avi") aviOyna();
    else testOyna(oyun);
  }
  F.ekranlar.mesleki = function (kap, yol, d) {
    kok = kap; ders = d; document.title = "Mesleki Yabancı Dil | Final Defteri";
    var eski = bolum + "/" + oyun;
    hafta = HAFTALAR.some(function (h) { return h[0] === yol[0]; }) ? yol[0] : "1";
    bolum = yol[1] === "calis" ? "calis" : "kelimeler";
    oyun = bolum === "calis" && CIZIM[yol[2]] ? yol[2] : null;
    panelCiz();
    if (eski !== bolum + "/" + oyun) window.scrollTo(0, 0);
  };
})();
