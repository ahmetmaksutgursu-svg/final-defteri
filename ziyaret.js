/* Ziyaret kaydı: ad ve sitede geçen süre sunucuya gider, engellenen kişi siteyi göremez.
   veri/ayar.js içindeki adres boşsa hiçbir şey gönderilmez. Sunucuya ulaşılamazsa site çalışmaya devam eder. */
F.ziyaret = (function () {
  "use strict";
  var SUNUCU = window.AYAR && window.AYAR.sunucu, ARALIK = 120, BOSTA = 5 * 60 * 1000;
  var basladi = false, birikenMs = 0, sonTik = Date.now(), sonHareket = Date.now(), dinle = function () {};

  function kimlik() {
    var k = F.oku("kimlik");
    if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); F.yaz("kimlik", k); }
    return k;
  }
  function gonder(yol, veri) {
    veri.kimlik = kimlik();
    return fetch(SUNUCU + yol, { method: "POST", body: JSON.stringify(veri), keepalive: true }).then(function (y) { return y.ok ? y.json() : {}; }).catch(function () { return {}; });
  }
  function sonuc(c) {
    if (typeof c.yasak !== "boolean") return;
    var eski = F.oku("yasak") === "1";
    if (c.yasak !== eski) { F.yaz("yasak", c.yasak ? "1" : ""); dinle(); }
  }
  function giris() { if (!SUNUCU || !F.oku("ad")) return; basladi = true; gonder("/giris", { ad: F.oku("ad") }).then(sonuc); }

  // Sekme önde ve son beş dakikada bir hareket varsa süre işler.
  function tik() {
    var simdi = Date.now(), gecen = simdi - sonTik; sonTik = simdi;
    if (!document.hidden && gecen > 0 && gecen < 15000 && simdi - sonHareket < BOSTA) birikenMs += gecen;
  }
  function nabiz() {
    var sn = Math.floor(birikenMs / 1000);
    if (!basladi || !sn || F.oku("yasak") === "1") return;
    birikenMs -= sn * 1000;
    gonder("/nabiz", { sn: sn }).then(function (c) { if (c.yok) giris(); else sonuc(c); });
  }
  if (SUNUCU) {
    ["pointerdown", "pointermove", "keydown", "scroll", "wheel"].forEach(function (o) { window.addEventListener(o, function () { sonHareket = Date.now(); }, { passive: true, capture: true }); });
    setInterval(function () { tik(); if (birikenMs >= ARALIK * 1000) nabiz(); }, 5000);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { var d = Date.now() - sonTik; if (d > 0 && d < 15000 && Date.now() - sonHareket < BOSTA) birikenMs += d; sonTik = Date.now(); nabiz(); }
      else { sonTik = sonHareket = Date.now(); }
    });
  }
  return { acik: !!SUNUCU, giris: giris, engelli: function () { return !!SUNUCU && F.oku("yasak") === "1"; }, degisince: function (f) { dinle = f; } };
})();
