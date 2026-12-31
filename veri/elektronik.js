/* Elektronik Devreler: emiter dirençli transistör devresinin DC çözümü.
   Kaynak: hocanın tahtada çözdüğü örnek.
   I_B gibi yazılanlar ekranda alt indisli görünür.
   Devre değerleri: vcc V, rb / rc / re kΩ, beta. re 0 ise emiter direnci yoktur.
   Testlerde ilk şık doğru cevaptır, ekranda karıştırılır. */
window.ELEKTRONIK = {
  hoca: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 50 },

  // Tahtada yazan sonuçlar. I_E'nin sonucu tahtada boş bırakılmış.
  tahta: { ib: "40,1 µA", ic: "2,01 mA", ie: "boş", vce: "13,97 V", ve: "2,01 V", vb: "2,71 V", vc: "15,98 V", vbc: "−13,27 V" },

  notlar: [
    { b: "Transistörün üç ucu", halka: 0, p: [
      "Baz (B), kollektör (C) ve emiter (E). Şekildeki npn transistörde emiterin oku dışarı bakar, akım emiterden dışarı çıkar.",
      "Baz akımı çok küçüktür (µA). Kollektör ve emiter akımları ondan çok daha büyüktür (mA)."] },
    { b: "Üç akım, tek bilinmeyen", p: [
      "I_C = β · I_B",
      "I_E = I_C + I_B = (β + 1) · I_B",
      "Yani I_B'yi bulunca diğer iki akım hemen çıkar. Çözüme bu yüzden hep I_B ile başlanır."],
      not: "β = 50 ise I_C, I_B'nin 50 katı; I_E ise 51 katıdır." },
    { b: "V_BE = 0,7 V", p: [
      "Transistör çalışırken baz ile emiter arasında yaklaşık 0,7 V vardır (silisyum). Soruda verilmese de bunu kullanırsın.",
      "V_BE = V_B − V_E olduğu için baz, emiterden hep 0,7 V yukarıdadır."] },
    { b: "I nolu yol: I_B'yi bulur", halka: 1, p: [
      "Kaynaktan başla, R_B'den, bazdan, emiterden ve R_E'den geçip toprağa in. Yoldaki gerilimlerin toplamı sıfırdır:",
      "−V_CC + R_B · I_B + V_BE + R_E · I_E = 0",
      "I_E yerine (β + 1) · I_B yaz, I_B'yi yalnız bırak:",
      "I_B = (V_CC − V_BE) / (R_B + (β + 1) · R_E)"],
      not: "R_E'nin önündeki (β + 1)'i unutma. R_E'den I_B değil I_E geçer." },
    { b: "II nolu yol: V_CE'yi bulur", halka: 2, p: [
      "Kaynaktan başla, bu kez R_C'den, kollektörden, emiterden ve R_E'den geç:",
      "−V_CC + R_C · I_C + V_CE + R_E · I_E = 0",
      "V_CE = V_CC − R_C · I_C − R_E · I_E"],
      not: "İkinci yola R_B girmez, birinci yola R_C girmez." },
    { b: "Tek harfli gerilimler", p: [
      "V_E, V_B ve V_C o noktanın toprağa göre gerilimidir. İki harfli olanlar iki nokta arasındaki farktır.",
      "V_E = R_E · I_E",
      "V_B = V_E + 0,7",
      "V_C = V_CC − R_C · I_C",
      "V_CE = V_C − V_E",
      "V_BC = V_B − V_C"],
      not: "V_BC'nin eksi çıkması normaldir: kollektör bazdan daha yüksek gerilimdedir." },
    { b: "Birimlerde kolay yol", p: [
      "kΩ ile mA çarpılırsa sonuç doğrudan V olur: 2 kΩ · 2,01 mA = 4,02 V",
      "V, kΩ'a bölünürse sonuç mA olur: 19,3 V / 481 kΩ = 0,0401 mA = 40,1 µA",
      "1 mA = 1000 µA"],
      not: "Tahtadaki 10^3 ve 10^−6 yazımı da aynı sonucu verir. Hangisini seçersen soru boyunca onu kullan." },
    { b: "R_E ne işe yarar?", p: [
      "β değeri transistörden transistöre değişir. R_E, bu değişimin devreyi çok etkilemesini önler.",
      "Hocanın devresinde β 50'den 100'e çıkarsa I_C 2,01 mA'den 3,63 mA'e çıkar, yani iki katına çıkmaz. R_E olmasaydı 2,24 mA'den 4,49 mA'e, tam iki katına çıkardı."] }
  ],

  // Tahtadaki çözüm, aynı sırayla.
  cozum: [
    { b: "1. Akımları birbirine bağla", p: ["I_C = β · I_B", "I_E = I_C + I_B = β · I_B + I_B = I_B · (β + 1)"] },
    { b: "2. I nolu denklemden I_B'yi bul", halka: 1, p: [
      "−20 V + R_B · I_B + V_BE + I_E · R_E = 0",
      "−20 V + 430 kΩ · I_B + 0,7 V + (β + 1) · I_B · 1 kΩ = 0",
      "−20 + 430 · 10^3 · I_B + 0,7 + 51 · I_B · 10^3 = 0",
      "481 · 10^3 · I_B = 19,3",
      "I_B = 40,1 µA"], not: "481 · 10^3 satırı tahtada yok, arada ne yapıldığı görünsün diye eklendi: 430 + 51 = 481 ve 20 − 0,7 = 19,3." },
    { b: "3. I_C ve I_E", p: ["I_C = β · I_B = 50 · 40,1 · 10^−6 = 2,01 mA", "I_E = (β + 1) · I_B = 51 · 40,1 · 10^−6 = 2,05 mA"], not: "I_E'nin sonucu tahtada boş bırakılmış, 2,05 mA burada hesaplandı." },
    { b: "4. II nolu denklemden V_CE'yi bul", halka: 2, p: [
      "−20 V + R_C · I_C + V_CE + R_E · I_E = 0",
      "−20 + 2 · 10^3 · 2,01 · 10^−3 + V_CE + 1 · 10^3 · 51 · 40,1 · 10^−6 = 0",
      "V_CE = 13,97 V"] },
    { b: "5. Kalan gerilimler", p: ["V_E = R_E · I_E = 2,01 V", "V_B = V_E + V_BE = 2,01 + 0,7 = 2,71 V", "V_C = V_CE + V_E = 13,97 + 2,01 = 15,98 V", "V_BC = V_B − V_C = 2,71 − 15,98 = −13,27 V"] }
  ],
  fark: "Tahtada V_E 2,01 V yazıyor. Yazılan çarpım (1 kΩ · 51 · 40,1 µA) ise 2,05 V eder. 2,01 V, I_E yerine I_C alınınca çıkar. İkisi birbirine çok yakındır. V_CE, V_B, V_C ve V_BC de bu yüzden birkaç yüzdelik oynar. Bu sayfadaki kontroller iki sonucu da doğru sayar.",

  // "Hoca bunu değiştirirse?" soruları. Sonuçlar ekranda bu değerlerden hesaplanır.
  degisirse: [
    { s: "β = 100 olursa?", d: { beta: 100 }, a: "I_B azalır ama I_C artar. V_CE düşer." },
    { s: "R_C = 3 kΩ olursa?", d: { rc: 3 }, a: "R_C birinci yolda olmadığı için I_B, I_C ve I_E değişmez. Yalnız V_C, V_CE ve V_BC değişir." },
    { s: "R_E çıkarılırsa (emiter doğrudan toprakta)?", d: { re: 0 }, a: "Payda yalnız R_B kalır, V_E = 0 ve V_B = 0,7 V olur." },
    { s: "Kaynak 12 V olursa?", d: { vcc: 12 }, a: "Bütün akımlar azalır. Yol aynı, yalnız 20 yerine 12 yazarsın." }
  ],

  benzer: [
    { b: "Kolay başlangıç: R_E yok", d: { vcc: 12, rb: 240, rc: 2.2, re: 0, beta: 50 } },
    { b: "Aynı devre, yeni sayılar", d: { vcc: 16, rb: 390, rc: 2, re: 1, beta: 100 } },
    { b: "Kesirli dirençler", d: { vcc: 18, rb: 470, rc: 2.2, re: 1.2, beta: 80 } }
  ],
  ters: { b: "Tersten soru: R_B kaç olmalı?", vcc: 20, rc: 2, re: 1, beta: 50, ic: 2 },

  testler: [
    { z: "temel", s: "Transistörün üç ucu hangileridir?", sik: ["Baz, kollektör, emiter", "Anot, katot, baz", "Artı, eksi, toprak", "Giriş, çıkış, direnç"], a: "Kısaca B, C ve E." },
    { z: "temel", s: "I_C ile I_B arasındaki bağıntı hangisidir?", sik: ["I_C = β · I_B", "I_B = β · I_C", "I_C = I_B + β", "I_C = I_B / β"], a: "Kollektör akımı baz akımının β katıdır." },
    { z: "temel", s: "I_E için hangisi doğrudur?", sik: ["I_E = I_C + I_B", "I_E = I_C − I_B", "I_E = I_C · I_B", "I_E = I_B − I_C"], a: "Baz ve kollektörden giren akımlar emiterden birlikte çıkar." },
    { z: "temel", s: "Çalışan bir silisyum transistörde V_BE yaklaşık kaç volttur?", sik: ["0,7 V", "7 V", "0 V", "20 V"], a: "Soruda yazmasa da 0,7 V alırsın." },
    { z: "temel", s: "V_E nasıl bulunur?", sik: ["R_E · I_E", "R_C · I_C", "R_B · I_B", "V_CC − R_E"], a: "R_E'nin alt ucu toprakta olduğu için V_E, direncin üstündeki gerilimdir." },
    { z: "temel", s: "40,1 µA kaç mA eder?", sik: ["0,0401 mA", "0,401 mA", "4,01 mA", "40100 mA"], a: "1 mA = 1000 µA. µA'den mA'e geçerken 1000'e bölersin." },

    { z: "orta", s: "I_B'yi bulmak için kurulan I nolu yol nerelerden geçer?", d: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 50 }, sik: ["R_B, baz-emiter arası ve R_E", "R_C, kollektör-emiter arası ve R_E", "R_B ve R_C", "Yalnız R_E"], a: "Bu yolda V_BE = 0,7 V bilindiği için tek bilinmeyen I_B kalır." },
    { z: "orta", s: "β = 100 ve I_B = 30 µA ise I_E kaçtır?", sik: ["3,03 mA", "3 mA", "2,97 mA", "30,3 mA"], a: "(β + 1) · I_B = 101 · 30 µA = 3030 µA = 3,03 mA. 3 mA ise I_C'dir." },
    { z: "orta", s: "V_E = 2 V ise V_B kaçtır?", sik: ["2,7 V", "1,3 V", "0,7 V", "2 V"], a: "V_B = V_E + V_BE = 2 + 0,7." },
    { z: "orta", s: "V_CC = 20 V, R_C = 3 kΩ, I_C = 2 mA ise V_C kaçtır?", sik: ["14 V", "6 V", "26 V", "17 V"], a: "V_C = V_CC − R_C · I_C = 20 − 6. 6 V ise direncin üstündeki gerilimdir." },
    { z: "orta", s: "I nolu denklemde R_E neden (β + 1) ile çarpılır?", sik: ["R_E'den I_E geçer ve I_E = (β + 1) · I_B'dir", "R_E, R_B'den küçük olduğu için", "V_BE 0,7 V olduğu için", "Kaynak 20 V olduğu için"], a: "Denklemde tek bilinmeyen kalsın diye I_E, I_B cinsinden yazılır." },
    { z: "orta", s: "V_C = 12 V ve V_E = 3 V ise V_CE kaçtır?", sik: ["9 V", "15 V", "−9 V", "4 V"], a: "V_CE = V_C − V_E. İlk harften ikinciyi çıkarırsın." },

    { z: "sinav", s: "Şekildeki devrede I_B kaçtır?", d: { vcc: 16, rb: 390, rc: 2, re: 1, beta: 100 }, sik: ["31,2 µA", "39,2 µA", "32,6 µA", "31,2 mA"], a: "I_B = (16 − 0,7) / (390 + 101 · 1) = 15,3 / 491 = 0,0312 mA. 39,2 µA, R_E unutulunca; 32,6 µA, 0,7 V unutulunca çıkar." },
    { z: "sinav", s: "Şekildeki devrede V_CE kaçtır?", d: { vcc: 16, rb: 390, rc: 2, re: 1, beta: 100 }, sik: ["6,62 V", "9,77 V", "12,85 V", "3,15 V"], a: "I_C = 3,12 mA, I_E = 3,15 mA. V_CE = 16 − 2 · 3,12 − 1 · 3,15 ≈ 6,62 V (yuvarlamadan). 9,77 V, R_E unutulunca çıkar." },
    { z: "sinav", s: "Hocanın devresinde yalnız β, 50'den 100'e çıkarsa I_C ne olur?", d: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 100 }, sik: ["Artar ama iki katına çıkmaz", "Tam iki katına çıkar", "Yarıya iner", "Hiç değişmez"], a: "β büyüyünce paydadaki (β + 1) · R_E de büyür ve I_B azalır. I_C 2,01 mA'den 3,63 mA'e çıkar." },
    { z: "sinav", s: "Transistör aktif bölgede kalmak şartıyla yalnız R_C büyütülürse ne olur?", sik: ["I_B aynı kalır, V_CE azalır", "I_B azalır, V_CE artar", "I_B artar, V_CE aynı kalır", "İkisi de aynı kalır"], a: "R_C, I nolu yolda yok, akımlar değişmez. R_C üzerindeki gerilim büyüdüğü için V_CE küçülür." },
    { z: "sinav", s: "V_BC = −13,27 V çıkması ne anlatır?", sik: ["Kollektör, bazdan 13,27 V daha yüksek gerilimdedir", "Hesap yanlıştır, gerilim eksi olamaz", "Transistör bozuktur", "Baz, kollektörden daha yüksek gerilimdedir"], a: "V_BC = V_B − V_C = 2,71 − 15,98. Baz-kollektör arası ters kutupludur, transistör aktif bölgededir." },
    { z: "sinav", s: "R_B kopar, yani o koldan akım geçmezse V_C kaç volt olur?", d: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 50 }, sik: ["20 V", "0 V", "15,98 V", "0,7 V"], a: "I_B = 0 olunca I_C = 0 olur, transistör kesime girer. R_C üzerinde gerilim düşmez, V_C kaynağa eşit kalır." }
  ],

  // Yanlış satırın sırası "y" (0'dan başlar), "dogru" düzeltilmiş hali.
  hata: [
    { z: "temel", b: "Baz akımından kollektör akımı", v: "β = 100, I_B = 20 µA", l: ["I_C = β · I_B", "I_C = 100 · 20 µA = 2000 µA", "I_C = 0,2 mA"], y: 2, dogru: "I_C = 2 mA", a: "2000 µA'yi 1000'e bölersin, 2 mA eder." },
    { z: "temel", b: "Emiter akımı", v: "I_C = 3 mA, I_B = 0,03 mA", l: ["I_E = I_C − I_B", "I_E akımı emiterden dışarı akar", "I_E, I_C'ye çok yakın çıkar"], y: 0, dogru: "I_E = I_C + I_B = 3,03 mA", a: "Emiter akımı en büyük akımdır, diğer ikisinin toplamıdır." },
    { z: "orta", b: "I nolu denklem", v: "V_CC = 20 V, R_B = 430 kΩ, R_E = 1 kΩ, β = 50", d: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 50 }, l: ["−20 + 430 · I_B + 0,7 + 1 · I_E = 0", "I_E = β · I_B = 50 · I_B", "I_B'li terimleri topla, 20 − 0,7 = 19,3'ü bu toplama böl", "Direnç kΩ olduğu için I_B mA çıkar"], y: 1, dogru: "I_E = (β + 1) · I_B = 51 · I_B", a: "β · I_B, I_C'dir. I_E için 51 kullanılır, payda 481 kΩ olur." },
    { z: "orta", b: "Kollektör gerilimi", v: "V_CC = 20 V, R_C = 2 kΩ, I_C = 2 mA", l: ["R_C üzerindeki gerilim = 2 kΩ · 2 mA = 4 V", "V_C = V_CC + 4 V = 24 V", "V_C toprağa göre ölçülür"], y: 1, dogru: "V_C = V_CC − 4 V = 16 V", a: "Akım dirençten geçerken gerilim düşer. V_C kaynaktan büyük olamaz." },
    { z: "sinav", b: "Hocanın sorusu, II nolu denklem", v: "V_CC = 20 V, R_C = 2 kΩ, R_E = 1 kΩ, I_C = 2,01 mA, I_E = 2,05 mA", d: { vcc: 20, rb: 430, rc: 2, re: 1, beta: 50 }, l: ["−20 + R_C · I_C + V_CE + R_E · I_E = 0", "R_C · I_C = 2 · 2,01 = 4,02 V", "R_E · I_E = 1 · 2,05 = 2,05 V", "V_CE = 20 − 4,02 + 2,05 = 18,03 V"], y: 3, dogru: "V_CE = 20 − 4,02 − 2,05 = 13,93 V", a: "İki direncin gerilimi de kaynaktan çıkarılır. (Akımlar yuvarlandığı için sonuç 13,94 yerine 13,93 çıkar.)" },
    { z: "sinav", b: "Baz-kollektör gerilimi", v: "V_E = 2 V, V_C = 16 V", l: ["V_B = V_E + 0,7 = 2,7 V", "V_CE = V_C − V_E = 14 V", "V_BC = V_C − V_B = 13,3 V"], y: 2, dogru: "V_BC = V_B − V_C = −13,3 V", a: "İlk harf B olduğu için V_B'den V_C çıkarılır, sonuç eksidir." }
  ],

  // "d" doğru terimler, "x" çeldiriciler. Sıra önemli değil.
  denklem: [
    { z: "temel", b: "Emiter akımı", g: "I_E hangi akımların toplamıdır?", sol: "I_E =", d: ["+ I_C", "+ I_B"], x: ["− I_B", "+ β", "+ V_BE"] },
    { z: "temel", b: "Baz gerilimi", g: "V_B'yi V_E'den yararlanarak yaz.", sol: "V_B =", d: ["+ V_E", "+ V_BE"], x: ["− V_BE", "+ V_CE", "+ V_CC"] },
    { z: "orta", b: "I nolu denklem", g: "Kaynaktan R_B, baz ve emiter üzerinden toprağa in.", halka: 1, sag: "= 0", d: ["− V_CC", "+ R_B · I_B", "+ V_BE", "+ R_E · I_E"], x: ["+ R_C · I_C", "+ V_CE", "+ R_E · I_B"] },
    { z: "orta", b: "II nolu denklem", g: "Kaynaktan R_C, kollektör ve emiter üzerinden toprağa in.", halka: 2, sag: "= 0", d: ["− V_CC", "+ R_C · I_C", "+ V_CE", "+ R_E · I_E"], x: ["+ R_B · I_B", "+ V_BE", "+ R_C · I_B"] },
    { z: "sinav", b: "I_B formülünün paydası", g: "I_B = (V_CC − V_BE) / payda. Paydada neler toplanır?", halka: 1, sol: "payda =", d: ["+ R_B", "+ (β + 1) · R_E"], x: ["+ R_C", "+ β · R_C", "+ R_E", "+ V_BE"] },
    { z: "sinav", b: "V_CE'yi yalnız bırak", g: "II nolu denklemden V_CE'yi çek. İşaretlere dikkat.", halka: 2, sol: "V_CE =", d: ["+ V_CC", "− R_C · I_C", "− R_E · I_E"], x: ["+ R_C · I_C", "+ R_E · I_E", "− V_BE", "− V_CC"] }
  ],

  kartlar: [
    ["I_C", "β · I_B"], ["I_E (I_B cinsinden)", "(β + 1) · I_B"], ["I_E (iki akımın toplamı)", "I_C + I_B"], ["V_BE", "0,7 V"],
    ["I nolu denklem", "−V_CC + R_B · I_B + V_BE + R_E · I_E = 0"], ["II nolu denklem", "−V_CC + R_C · I_C + V_CE + R_E · I_E = 0"],
    ["I_B formülü", "(V_CC − V_BE) / (R_B + (β + 1) · R_E)"], ["V_CE formülü", "V_CC − R_C · I_C − R_E · I_E"],
    ["V_E", "R_E · I_E"], ["V_B", "V_E + 0,7 V"], ["V_C", "V_CC − R_C · I_C"], ["V_BC", "V_B − V_C"]
  ]
};
