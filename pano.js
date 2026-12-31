/* Yönetici panosu: girenlerin adı, son girişi, geçirdiği süre, kişiye düşülen not ve engelleme. Şifreyi ve yetkiyi sunucu denetler. */
(function () {
  "use strict";
  var SUNUCU = window.AYAR && window.AYAR.sunucu, kok = document.getElementById("pano"), YENILE = 30000;
  var jeton = null, veri = null, sorulan = null, notAcik = null, mesgul = false, arama = "", siralama = "son", hataYazi, listeKutu, ozetYazi;
  try { jeton = localStorage.getItem("final.pano"); } catch (e) {}

  // Adlar hep textContent ile yazılır; ad kutusuna yazılan HTML çalışmaz.
  function el(etiket, oz, cocuk) {
    var d = document.createElement(etiket);
    Object.keys(oz || {}).forEach(function (k) {
      var v = oz[k]; if (v === false || v === null || v === undefined) return;
      if (k.slice(0, 2) === "on") d.addEventListener(k.slice(2), v); else if (k === "value") d.value = v; else d.setAttribute(k, v === true ? "" : v);
    });
    [].concat(cocuk === undefined ? [] : cocuk).forEach(function (c) { if (c !== null && c !== undefined && c !== false) d.append(c); });
    return d;
  }
  function koy(kap, c) { kap.replaceChildren.apply(kap, [].concat(c).filter(Boolean)); }
  function dugme(ad, is, sinif, oz) { return el("button", Object.assign({ class: "dugme" + (sinif ? " " + sinif : ""), type: "button", onclick: is }, oz), ad); }
  function jetonYaz(j) { jeton = j; try { if (j) localStorage.setItem("final.pano", j); else localStorage.removeItem("final.pano"); } catch (e) {} }

  var HATA = { sifre: "Şifre yanlış.", "cok-istek": "Çok fazla deneme oldu. Bir dakika sonra yeniden dene.", "sifre-yok": "Sunucuda pano şifresi ayarlanmamış ya da 10 karakterden kısa.", jeton: "Oturumun bitti, yeniden giriş yap." };
  function cagir(yontem, yol, govde) {
    return fetch(SUNUCU + yol, { method: yontem, headers: jeton ? { Authorization: "Bearer " + jeton } : {}, body: govde ? JSON.stringify(govde) : undefined }).catch(function () { throw new Error("Sunucuya ulaşılamadı. İnternetini kontrol et."); }).then(function (y) {
      return y.json().catch(function () { return {}; }).then(function (c) {
        if (y.ok) return c;
        if (c.hata === "jeton") { jetonYaz(null); girisCiz(HATA.jeton); }
        throw new Error(HATA[c.hata] || "Bir sorun oldu, yeniden dene.");
      });
    });
  }

  function sureYaz(sn) {
    var dk = Math.floor(sn / 60), sa = Math.floor(dk / 60);
    return sa ? sa + " saat" + (dk % 60 ? " " + dk % 60 + " dakika" : "") : dk ? dk + " dakika" : "1 dakikadan az";
  }
  function gunBasi(ms) { var d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function zamanYaz(ms) {
    var d = new Date(ms), gun = Math.round((gunBasi(veri.simdi) - gunBasi(ms)) / 86400000);
    var saat = ("0" + d.getHours()).slice(-2) + "." + ("0" + d.getMinutes()).slice(-2);
    return (gun === 0 ? "Bugün" : gun === 1 ? "Dün" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })) + " " + saat;
  }
  function burada(k) { return !k.yasak && veri.simdi - k.son < 180000; }

  function girisCiz(mesaj) {
    veri = null; sorulan = null; notAcik = null;
    var hata = el("p", { class: "pano-hata", role: "alert", id: "sifre-hata" }, mesaj || "");
    var kutu = el("input", { class: "pano-kutu", type: "password", autocomplete: "current-password", "aria-describedby": "sifre-hata" });
    var gonder = el("button", { class: "dugme ana", type: "submit" }, "Panoyu aç");
    koy(kok, el("form", { class: "pano-giris", novalidate: true, onsubmit: function (o) {
      o.preventDefault();
      if (!kutu.value) { hata.textContent = "Şifreni yaz."; kutu.focus(); return; }
      gonder.disabled = true; hata.textContent = "";
      cagir("POST", "/pano/giris", { sifre: kutu.value }).then(function (c) { jetonYaz(c.jeton); panoCiz(); }).catch(function (e) { hata.textContent = e.message; gonder.disabled = false; kutu.select(); });
    } }, [el("h1", {}, "Pano"), el("p", { class: "soluk" }, "Bu sayfa yalnız siteyi hazırlayan kişi içindir."), el("label", {}, ["Şifre", kutu]), hata, gonder]));
    kutu.focus();
  }

  function panoCiz() {
    hataYazi = el("p", { class: "pano-hata", role: "alert" });
    ozetYazi = el("p", { class: "soluk" }, "Yükleniyor");
    listeKutu = el("div", {});
    var sirala = el("select", { class: "pano-kutu", onchange: function () { siralama = this.value; listeCiz(); } }, [el("option", { value: "son" }, "Son giren önce"), el("option", { value: "sure" }, "En çok kalan önce"), el("option", { value: "ad" }, "Ada göre")]);
    sirala.value = siralama;
    koy(kok, [
      el("div", { class: "pano-ust" }, [el("div", {}, [el("h1", {}, "Siteye girenler"), ozetYazi]), dugme("Çıkış yap", function () { jetonYaz(null); girisCiz(); })]),
      el("div", { class: "pano-arac" }, [
        el("label", { class: "pano-ara" }, ["İsim ya da not ara", el("input", { class: "pano-kutu", type: "search", value: arama, oninput: function () { arama = this.value; listeCiz(); } })]),
        el("label", { class: "pano-ara" }, ["Sıralama", sirala])]),
      hataYazi, listeKutu]);
    yenile();
  }
  function yenile() {
    if (!jeton || mesgul) return;
    cagir("GET", "/pano").then(function (c) { if (mesgul || !jeton) return; veri = c; hataYazi.textContent = ""; if (!notAcik) listeCiz(); }).catch(function (e) { if (jeton) hataYazi.textContent = e.message; }); // not yazılırken liste yerinden oynamaz
  }
  function ayarla(k, degisen) {
    if (mesgul) return;
    mesgul = true; sorulan = null; listeCiz();
    cagir("POST", "/pano", Object.assign({ anahtar: k.anahtar }, degisen)).then(function (c) { veri = c; hataYazi.textContent = ""; if ("not" in degisen) notAcik = null; }).catch(function (e) { if (jeton) hataYazi.textContent = e.message; })
      .then(function () { mesgul = false; if (jeton && veri) { listeCiz(); if (!notOdakla()) odakla(("not" in degisen ? "not:" : "") + k.anahtar); } });
  }
  function odakla(a) { var d = Array.from(listeKutu.querySelectorAll("[data-o]")).find(function (x) { return x.dataset.o === a; }); if (d) d.focus({ preventScroll: true }); }

  function notOdakla() { var g = listeKutu.querySelector(".pano-not input"); if (g) { g.focus({ preventScroll: true }); g.setSelectionRange(g.value.length, g.value.length); } return !!g; }
  function notAc(k) { sorulan = null; notAcik = { anahtar: k.anahtar, metin: k.not || "" }; listeCiz(); notOdakla(); }
  function notKapat(k) { notAcik = null; listeCiz(); odakla("not:" + k.anahtar); }
  function notSatiri(k) {
    return el("tr", { class: "pano-not" }, el("td", { colspan: "6" }, el("form", { onsubmit: function (o) { o.preventDefault(); ayarla(k, { not: notAcik.metin }); }, onkeydown: function (o) { if (o.key === "Escape") notKapat(k); } }, [
      el("label", {}, [k.ad + " kim?", el("input", { class: "pano-kutu", type: "text", maxlength: "200", autocomplete: "off", value: notAcik.metin, oninput: function () { notAcik.metin = this.value; } })]),
      el("div", { class: "pano-is" }, [dugme("Vazgeç", function () { notKapat(k); }), el("button", { class: "dugme ana", type: "submit", disabled: mesgul }, "Notu kaydet")])])));
  }

  function satir(k) {
    var acik = notAcik && notAcik.anahtar === k.anahtar;
    var is = k.yasak ? dugme("Engeli kaldır", function () { ayarla(k, { yasak: false }); }, "", { "data-o": k.anahtar, disabled: mesgul, "aria-label": k.ad + " için engeli kaldır" })
      : sorulan === k.anahtar ? [dugme("Vazgeç", function () { sorulan = null; listeCiz(); odakla(k.anahtar); }), dugme("Evet, engelle", function () { ayarla(k, { yasak: true }); }, "tehlike", { "data-o": k.anahtar, "aria-label": k.ad + " engellensin" })]
      : dugme("Engelle", function () { sorulan = k.anahtar; listeCiz(); odakla(k.anahtar); }, "", { "data-o": k.anahtar, disabled: mesgul, "aria-label": k.ad + " kişisini engelle" });
    return [el("tr", { class: acik ? "not-acik" : null }, [
      el("th", { scope: "row" }, [k.ad, k.yasak ? el("small", { class: "engelli" }, "Engelli") : k.cihaz > 1 ? el("small", {}, k.cihaz + " cihazdan girdi") : null,
        k.not ? el("small", { class: "not-metni" }, k.not) : null,
        acik ? null : el("button", { class: "duz", type: "button", "data-o": "not:" + k.anahtar, "aria-label": k.ad + (k.not ? " için notu düzenle" : " için not ekle"), onclick: function () { notAc(k); } }, k.not ? "Notu düzenle" : "Not ekle")]),
      el("td", { "data-b": "Geçirdiği süre", class: "pano-sure" }, sureYaz(k.sure)),
      el("td", { "data-b": "Son görülme", class: burada(k) ? "burada" : null }, burada(k) ? "Şu an sitede" : zamanYaz(k.son)),
      el("td", { "data-b": "İlk giriş" }, zamanYaz(k.ilk)),
      el("td", { "data-b": "Giriş sayısı" }, String(k.giris)),
      el("td", {}, el("div", { class: "pano-is" }, is))]), acik ? notSatiri(k) : null];
  }
  function listeCiz() {
    if (!veri) return;
    var tum = veri.kisiler, etkin = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.o : null;
    var simdi = tum.filter(burada).length, engelli = tum.filter(function (k) { return k.yasak; }).length, a = arama.trim().toLocaleLowerCase("tr");
    ozetYazi.textContent = tum.length + " kişi girdi, " + simdi + " kişi şu an sitede" + (engelli ? ", " + engelli + " kişi engelli." : ".");
    var l = tum.filter(function (k) { return !a || k.ad.toLocaleLowerCase("tr").includes(a) || k.anahtar.includes(a) || (k.not || "").toLocaleLowerCase("tr").includes(a); }).sort(function (x, y) { return siralama === "sure" ? y.sure - x.sure : siralama === "ad" ? x.ad.localeCompare(y.ad, "tr") : y.son - x.son; });
    if (!l.length) { koy(listeKutu, el("p", { class: "pano-bos" }, tum.length ? "Buna uyan kimse yok." : "Henüz kimse girmedi. Siteyi paylaşınca girenler burada görünür.")); return; }
    koy(listeKutu, el("table", { class: "pano-tablo" }, [
      el("thead", {}, el("tr", {}, ["Ad", "Geçirdiği süre", "Son görülme", "İlk giriş", "Giriş sayısı"].map(function (b) { return el("th", { scope: "col" }, b); }).concat(el("td", {})))),
      el("tbody", {}, l.reduce(function (d, k) { return d.concat(satir(k)); }, []))]));
    if (etkin) odakla(etkin);
  }

  setInterval(function () { if (veri && !document.hidden) yenile(); }, YENILE);
  document.addEventListener("visibilitychange", function () { if (veri && !document.hidden) yenile(); });
  if (!SUNUCU) koy(kok, el("div", { class: "pano-giris" }, [el("h1", {}, "Pano"), el("p", {}, "Pano henüz bir sunucuya bağlı değil. Sunucu yayına alınıp adresi veri/ayar.js dosyasına yazılınca burada girenleri göreceksin.")]));
  else if (jeton) panoCiz(); else girisCiz();
})();
