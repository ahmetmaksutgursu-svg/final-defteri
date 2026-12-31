/* Ders listesi, sınav sırasına göre. Yeni ders açmak için "durum" değerini değiştirin:
   "acik"         defter tıklanınca ders sayfası açılır
   "hazirlaniyor" hocanın notu var, siteye henüz işlenmedi
   "bekleniyor"   hoca henüz bilgi vermedi, uyarı çıkar
   gun: "yıl-ay-gün". gun / bas / bit / sinif bilinmiyorsa boş bırakın.
   Kaynak: 2026-2027 Güz Dönemi Final Sınav Programı, 2. sınıf. */
window.DERSLER = [
  { id: "mesleki", ad: "Mesleki Yabancı Dil", gun: "2027-01-18", bas: "08:30", bit: "10:00", sinif: "F-301", durum: "acik" },
  { id: "olasilik", ad: "Olasılık ve İstatistik", gun: "2027-01-19", bas: "10:30", bit: "12:00", sinif: "F-301, F-201", durum: "bekleniyor" },
  { id: "nesne", ad: "Nesne Yönelimli Programlama", gun: "2027-01-20", bas: "13:00", bit: "14:30", sinif: "F-301", durum: "acik" },
  { id: "elektronik", ad: "Elektronik Devreler", gun: "2027-01-22", bas: "11:00", bit: "12:00", sinif: "F-301, F-201", durum: "acik" },
  { id: "yazilim", ad: "Yazılım Tasarımı ve Mimarisi", gun: "2027-01-25", bas: "13:00", bit: "14:30", sinif: "F-301", durum: "bekleniyor" },
  { id: "web", ad: "Web", gun: "2027-01-27", bas: "13:00", bit: "14:30", sinif: "", durum: "bekleniyor", ek: "Linux ve Unix Temelleri sınavıyla aynı gün, aynı saatte." },
  { id: "isg", ad: "İş Sağlığı ve Güvenliği", gun: "", bas: "", bit: "", sinif: "", durum: "bekleniyor" }
];
