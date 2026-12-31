/* Nesne Yönelimli Programlama. Bütün kodlar g++ ile derlenip çalıştırıldı; "cikti" alanları gerçek program çıktısıdır.
   z: "temel" | "orta" | "lab". Boşluklar « » arasında. Testlerde ilk şık doğru cevaptır, ekranda karıştırılır. */
(function () {
var K = String.raw;
window.NESNE = [
  {
    no: 1,
    tarih: "16 Aralık",
    konu: "Kalıtım",
    ozet: "Sınıftan sınıf türetme, isim gizleme, kurucu sırası, kopyalama ve atama",
    notlar: [
      {
        b: "Kalıtım nedir?",
        p: [
          "Bir sınıf başka bir sınıftan türetilince onun üyelerini yeniden yazmadan kullanır. `class B : public A` yazarsan A taban (base) sınıf, B türemiş (derived) sınıf olur.",
          "B nesnesinin içinde bir A parçası da vardır. A'nın değişkenleri B nesnesinde de yer kaplar."
        ],
        kod: `class Hayvan {
public:
    void ye() { cout << "Yiyor" << endl; }
};

class Kedi : public Hayvan {
public:
    void miyavla() { cout << "Miyav" << endl; }
};

int main() {
    Kedi k;
    k.ye();        // Hayvan'dan geldi
    k.miyavla();   // Kedi'nin kendisinin
    return 0;
}`,
        cikti: `Yiyor
Miyav`
      },
      {
        b: "private, protected, public",
        p: [
          "`private` üyeye yalnızca sınıfın kendisi erişir. Türemiş sınıf bile erişemez.",
          "`protected` üyeye sınıfın kendisi ve türemiş sınıflar erişir, `main` erişemez.",
          "`public` üyeye herkes erişir. Bir sınıfta hiçbir şey yazmazsan üyeler `private` olur."
        ],
        kod: `class A {
private:   int x;   // yalnız A
protected: int y;   // A ve türemişleri
public:    int z;   // herkes
};

class B : public A {
public:
    void f() {
        // x = 1;   hata: x private
        y = 2;   // olur
        z = 3;   // olur
    }
};`
      },
      {
        b: "İsim gizleme",
        p: [
          "Türemiş sınıfta tabandakiyle aynı isimde bir üye yazarsan tabandaki gizlenir, silinmez. Parametreleri farklı olsa bile gizlenir.",
          "Gizlenen üyeye `::` ile ulaşırsın: `b.A::f();`"
        ],
        not: "16 Aralık'taki 1. lab sorusu tamamen bunun üzerine. Kapalı satır olan b.fa1(); açılırsa kod derlenmez.",
        kod: `class A {
public:
    int n;
    void f() { cout << "A::f" << endl; }
};

class B : public A {
public:
    float n;                 // A::n gizlendi
    void f(int i) { cout << "B::f " << i << endl; }
};

int main() {
    B b;
    b.f(5);        // B::f
    b.A::f();      // A::f
    b.n = 2.5;     // B'deki float
    b.A::n = 1;    // A'daki int
    // b.f();      hata: B'de parametresiz f yok
    cout << b.n << " " << b.A::n << endl;
    return 0;
}`,
        cikti: `B::f 5
A::f
2.5 1`
      },
      {
        b: "Kurucu ve yıkıcı sırası",
        p: [
          "Nesne oluşurken önce taban, sonra türemiş kurucu çalışır. Yok olurken sıra tersine döner: önce türemiş, sonra taban yıkıcı.",
          "Ev gibi düşün: temel önce atılır, ama yıkmaya çatıdan başlanır."
        ],
        kod: `class A {
public:
    A()  { cout << "A kuruldu" << endl; }
    ~A() { cout << "A yikildi" << endl; }
};

class B : public A {
public:
    B()  { cout << "B kuruldu" << endl; }
    ~B() { cout << "B yikildi" << endl; }
};

int main() {
    B b;
    return 0;
}`,
        cikti: `A kuruldu
B kuruldu
B yikildi
A yikildi`
      },
      {
        b: "Taban kurucusuna değer göndermek",
        p: [
          "Tabanın parametreli kurucusunu, türemiş kurucunun iki noktadan sonraki listesinden çağırırsın.",
          "Tabanda parametresiz kurucu yoksa bu çağrı zorunludur, yoksa kod derlenmez."
        ],
        kod: `class Kisi {
protected:
    string ad;
public:
    Kisi(string a) { ad = a; }
};

class Ogrenci : public Kisi {
    int no;
public:
    Ogrenci(string a, int n) : Kisi(a) { no = n; }
    void yaz() { cout << ad << " " << no << endl; }
};

int main() {
    Ogrenci o("Elif", 42);
    o.yaz();
    return 0;
}`,
        cikti: "Elif 42"
      },
      {
        b: "Kopya kurucu mu, atama mı?",
        p: [
          "Yeni bir nesne oluşuyorsa kopya kurucu çalışır: `Metin b = a;` ya da `Metin b(a);`",
          "Nesne zaten varsa atama operatörü çalışır: `b = a;`",
          "Sınıfta `new` ile alınmış bellek varsa üçünü de kendin yazmalısın: kopya kurucu, atama operatörü, yıkıcı. Yazmazsan iki nesne aynı belleği gösterir ve bellek iki kez silinir."
        ],
        kod: `class Metin {
    char *p;
public:
    Metin(const char *s) { p = new char[strlen(s) + 1]; strcpy(p, s); }
    Metin(const Metin &m) {
        cout << "kopya kurucu" << endl;
        p = new char[strlen(m.p) + 1]; strcpy(p, m.p);
    }
    const Metin& operator=(const Metin &m) {
        cout << "atama" << endl;
        if (this != &m) {
            delete [] p;
            p = new char[strlen(m.p) + 1]; strcpy(p, m.p);
        }
        return *this;
    }
    ~Metin() { delete [] p; }
};

int main() {
    Metin a("elma"), c("armut");
    Metin b = a;   // kopya kurucu
    c = a;         // atama
    return 0;
}`,
        cikti: `kopya kurucu
atama`
      },
      {
        b: "Türemiş sınıfta kopyalama",
        p: [
          "Kopya kurucuda taban parçasını listede kopyala: `String2(const String2 &x) : String(x)`",
          "Atamada taban parçasını ilk satırda kopyala: `String::operator=(x);`",
          "Buraya `String2::operator=(x);` yazarsan fonksiyon kendini sonsuza kadar çağırır ve program çöker."
        ],
        not: "Final için ezberlenecek kalıp: listede taban kopya kurucusu, atamada taban atama operatörü."
      }
    ],
    lab: [
      {
        id: "1a",
        ad: "İsim gizleme: fa1, fa2, ia1",
        hoca: true,
        kod: `#include <iostream>
using namespace std;

class A {
public:
    int ia1, ia2;
    void fa1();
    int fa2(int);
};

class B : public A {
public:
    float ia1;
    float fa1(float);
};

void A::fa1() {
    cout << "fa1 of A has been called" << endl;
}

int A::fa2(int i) {
    cout << "fa2 of A has been called" << endl;
    return i;
}

float B::fa1(float f) {
    cout << "fa1 of B has been called" << endl;
    return f;
}

int main() {
    B b;
    int j = b.fa2(1);
    b.ia1 = 4;
    b.ia2 = 3;
    float y = b.fa1(3.14);
    //b.fa1();
    b.A::fa1();
    b.A::ia1 = 1;

    A a;
    a.fa1(); // Veya tekrar b.A::fa1();

    cout << "B sinifindaki ia1: " << b.ia1 << endl;
    cout << "A sinifindaki ia1: " << b.A::ia1 << endl;
    cout << "A sinifindaki ia2: " << b.ia2 << endl;
    cout << "j: " << j << endl;
    cout << "y: " << y << endl;

    return 0;
}`,
        adimlar: [
          ["`b.fa2(1)`", "B'de `fa2` yok, A'dakini kullanır. 1 döndürür, j = 1 olur."],
          ["`b.ia1 = 4;`", "B'nin kendi `float ia1` değişkenine yazar. A'daki `int ia1` gizlidir."],
          ["`b.ia2 = 3;`", "`ia2` yalnız A'da var, oraya yazar."],
          ["`b.fa1(3.14)`", "B'deki `fa1(float)` çalışır ve 3.14 döndürür."],
          ["`b.A::fa1();`", "`A::` yazıldığı için A'daki parametresiz `fa1` çalışır."],
          ["`b.A::ia1 = 1;`", "B nesnesinin içindeki A'ya ait `ia1` değişir. B'deki 4 olarak kalır."]
        ],
        degisirse: [
          [
            "`//b.fa1();` satırının başındaki // silinirse?",
            "Derlenmez. B'deki fa1(float), A'daki parametresiz fa1'i gizler ve B'ninki bir değer ister."
          ],
          [
            "`b.A::ia1 = 1;` silinirse?",
            "A'daki ia1'e hiç değer verilmemiş olur, ekrana rastgele bir sayı yazılır."
          ],
          [
            "B'deki `float ia1;` silinirse?",
            "Artık tek ia1 vardır. Önce 4, sonra 1 yazılır; iki satırda da 1 görünür."
          ]
        ],
        cikti: `fa2 of A has been called
fa1 of B has been called
fa1 of A has been called
fa1 of A has been called
B sinifindaki ia1: 4
A sinifindaki ia1: 1
A sinifindaki ia2: 3
j: 1
y: 3.14`
      },
      {
        id: "1b",
        ad: "String ve String2: kopyalama, atama, yıkıcı",
        hoca: true,
        kod: `#include <iostream>
#include <cstring>
using namespace std;

class String {
protected:
    int size;
    char *contents;
public:
    String();
    String(const char*);
    String(const String &);
    const String& operator=(const String&);
    void print() const;
    ~String();
};

String::String() {
    cout << "Default constructor of String has been invoked" << endl;
    size = 0; 
    contents = new char[1];
    strcpy(contents, "");
}

String::String(const char *in_data) {
    cout << "Constructor of String has been invoked" << endl;
    size = strlen(in_data);
    contents = new char[size + 1];
    strcpy(contents, in_data);
}

String::String(const String &in_object) {
    cout << "Copy constructor of String has been invoked" << endl;
    size = in_object.size; 
    contents = new char[size + 1];
    strcpy(contents, in_object.contents);
}

const String& String::operator=(const String &in_object) {
    cout << "Assignment operator of String has been invoked" << endl;
    delete [] contents;
    size = in_object.size;
    contents = new char[size + 1];
    strcpy(contents, in_object.contents);
    return *this;
}

void String::print() const {
    cout << contents << " " << size << endl;
}

String::~String() {
    cout << "Destructor of String has been invoked" << endl;
    delete [] contents;
}

class String2 : public String {
    int size2;
    char *contents2;
public:
    String2();
    String2(const char*, const char*);
    String2(const String2&);
    const String2& operator=(const String2&);
    void print() const;
    ~String2();
};

String2::String2() {
    cout << "Default constructor of String2 has been invoked" << endl;
    size2 = 0; 
    contents2 = new char[1];
    strcpy(contents2, "");
}

String2::String2(const char *in_data1, const char *in_data2)
    : String(in_data1) {
    cout << "Constructor of String2 has been invoked" << endl;
    size2 = strlen(in_data2);
    contents2 = new char[size2 + 1];
    strcpy(contents2, in_data2);
}

String2::String2(const String2 &in_object) : String(in_object) {
    cout << "Copy constructor of String2 has been invoked" << endl;
    size2 = in_object.size2; 
    contents2 = new char[size2 + 1];
    strcpy(contents2, in_object.contents2);
}

const String2& String2::operator=(const String2 &in_object) {
    String2::operator=(in_object);
    cout << "Assignment operator of String2 has been invoked" << endl;
    size2 = in_object.size2;
    delete [] contents2;
    contents2 = new char[size2 + 1];
    strcpy(contents2, in_object.contents2);
    return *this;
}

void String2::print() const {
    String::print();
    cout << contents2 << " " << size2 << endl;
}

String2::~String2() {
    cout << "Destructor of String2" << endl;
    delete [] contents2;
}

int main() {
    String2 my_String("String A", "String B");
    my_String.print();
    String2 other = my_String;
    other.print();
    String2 more;
    more = my_String;
    more.print();
    return 0;
}`,
        uyari: "Dosyadaki kodda String2::operator= içinde String2::operator=(in_object); yazıyor. Fonksiyon kendini çağırıp durduğu için program more = my_String; satırında çöker. Doğrusu String::operator=(in_object); olmalı. Aşağıdaki çıktı düzeltilmiş haline ait.",
        duzelt: ["    String2::operator=(in_object);", "    String::operator=(in_object);"],
        adimlar: [
          [
            "`String2 my_String(\"String A\", \"String B\");`",
            "Önce String kurucusu, sonra String2 kurucusu çalışır."
          ],
          [
            "`my_String.print();`",
            "String2'nin print'i önce `String::print()` çağırır. \"String A\" 8 karakterdir, boşluk da sayılır."
          ],
          [
            "`String2 other = my_String;`",
            "Yeni nesne oluşuyor, yani kopya kurucu: önce String'inki, sonra String2'ninki."
          ],
          ["`String2 more;`", "Parametre yok: önce String'in, sonra String2'nin varsayılan kurucusu."],
          [
            "`more = my_String;`",
            "more zaten var, yani atama operatörü: önce String'inki, sonra String2'ninki."
          ],
          [
            "`return 0;`",
            "Üç nesne sırayla yok olur. Her birinde önce String2, sonra String yıkıcısı yazar: 3 kez, toplam 6 satır."
          ]
        ],
        degisirse: [
          [
            "`: String(in_object)` kopya kurucudan silinirse?",
            "Taban parçası kopyalanmaz. String'in varsayılan kurucusu çalışır, other'ın ilk yazısı boş ve uzunluğu 0 olur."
          ],
          [
            "String2'nin yıkıcısı yazılmazsa?",
            "contents2 için ayrılan bellek geri verilmez, bellek sızıntısı olur. Program yine de çalışır."
          ],
          [
            "`delete [] contents;` satırları neden gerekli?",
            "Atamadan önce eski bellek geri verilmezse kaybolur. Önce eskisi silinir, sonra yenisi ayrılır."
          ]
        ],
        cikti: `Constructor of String has been invoked
Constructor of String2 has been invoked
String A 8
String B 8
Copy constructor of String has been invoked
Copy constructor of String2 has been invoked
String A 8
String B 8
Default constructor of String has been invoked
Default constructor of String2 has been invoked
Assignment operator of String has been invoked
Assignment operator of String2 has been invoked
String A 8
String B 8
Destructor of String2
Destructor of String has been invoked
Destructor of String2
Destructor of String has been invoked
Destructor of String2
Destructor of String has been invoked`
      },
      {
        id: "1c",
        ad: "Benzer: Hesap ve VadeliHesap",
        kod: `#include <iostream>
using namespace std;

class Hesap {
public:
    int tutar;
    Hesap() { tutar = 100; }
    void goster() { cout << "Hesap: " << tutar << endl; }
    int ekle(int m) { tutar += m; return tutar; }
};

class VadeliHesap : public Hesap {
public:
    float tutar;
    VadeliHesap() { tutar = 1.5; }
    void goster(int ay) { cout << "Vadeli: " << tutar * ay << endl; }
};

int main() {
    VadeliHesap v;
    int s = v.ekle(50);
    v.goster(2);
    v.Hesap::goster();
    v.Hesap::tutar = 10;
    cout << v.tutar << " " << v.Hesap::tutar << endl;
    cout << "s: " << s << endl;
    return 0;
}`,
        adimlar: [
          ["`v.ekle(50)`", "ekle Hesap'ta tanımlı, bu yüzden Hesap'ın tutar'ını artırır: 100 + 50 = 150."],
          ["`v.goster(2)`", "VadeliHesap'taki goster: 1.5 * 2 = 3."],
          ["`v.Hesap::goster()`", "Hesap'taki goster, Hesap'ın tutar'ı: 150."],
          ["`v.Hesap::tutar = 10;`", "Yalnız taban parçasındaki tutar değişir. s değişmez, 150 kalır."]
        ],
        cikti: `Vadeli: 3
Hesap: 150
1.5 10
s: 150`
      },
      {
        id: "1d",
        ad: "Benzer: Kutu ve RenkliKutu ile kopyalama",
        kod: `#include <iostream>
using namespace std;

class Kutu {
protected:
    int *en;
public:
    Kutu(int e = 1) { en = new int(e); cout << "Kutu kurucu" << endl; }
    Kutu(const Kutu &k) { en = new int(*k.en); cout << "Kutu kopya" << endl; }
    const Kutu& operator=(const Kutu &k) {
        *en = *k.en;
        cout << "Kutu atama" << endl;
        return *this;
    }
    ~Kutu() { delete en; cout << "Kutu yikici" << endl; }
};

class RenkliKutu : public Kutu {
    char renk;
public:
    RenkliKutu(int e, char r) : Kutu(e), renk(r) { cout << "Renkli kurucu" << endl; }
    RenkliKutu(const RenkliKutu &k) : Kutu(k), renk(k.renk) { cout << "Renkli kopya" << endl; }
    const RenkliKutu& operator=(const RenkliKutu &k) {
        Kutu::operator=(k);
        renk = k.renk;
        cout << "Renkli atama" << endl;
        return *this;
    }
    void yaz() const { cout << *en << renk << endl; }
};

int main() {
    RenkliKutu a(5, 'K');
    RenkliKutu b = a;
    RenkliKutu c(9, 'M');
    c = b;
    c.yaz();
    return 0;
}`,
        adimlar: [
          ["`RenkliKutu b = a;`", "Yeni nesne: Kutu kopya, sonra Renkli kopya."],
          ["`c = b;`", "c zaten var: Kutu atama, sonra Renkli atama."],
          ["`c.yaz();`", "b'nin değerleri c'ye geçti: 5K."],
          [
            "Program biterken",
            "Üç nesne yok olur. RenkliKutu'nun yazdıran yıkıcısı yok, yalnız Kutu yikici 3 kez yazılır."
          ]
        ],
        cikti: `Kutu kurucu
Renkli kurucu
Kutu kopya
Renkli kopya
Kutu kurucu
Renkli kurucu
Kutu atama
Renkli atama
5K
Kutu yikici
Kutu yikici
Kutu yikici`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "`class B : public A` satırı ne anlatır?",
        sik: ["B, A'dan türemiştir", "A, B'den türemiştir", "B, A'nın içinde bir nesnedir", "A ve B aynı sınıftır"],
        a: "İki noktanın sağındaki taban, solundaki türemiş sınıftır."
      },
      {
        z: "temel",
        s: "Taban sınıfın `private` üyesine türemiş sınıfın fonksiyonundan erişilebilir mi?",
        sik: [
          "Hayır, yalnız taban sınıfın kendisi erişir",
          "Evet, türemiş sınıf her üyeye erişir",
          "Evet, ama yalnız public kalıtımda",
          "Evet, ama yalnız okuyabilir"
        ],
        a: "private üyeler türemiş nesnede yer kaplar ama türemiş sınıf onlara doğrudan erişemez. Erişsin istiyorsan protected yaz."
      },
      {
        z: "temel",
        s: "`protected` üyeye nereden erişilir?",
        sik: [
          "Sınıfın kendisinden ve türemiş sınıflardan",
          "Her yerden",
          "Yalnız main'den",
          "Yalnız sınıfın kendisinden"
        ],
        a: "protected, private ile public arasındadır: aile içi açık, dışarıya kapalı."
      },
      {
        z: "temel",
        s: "Türemiş sınıftan bir nesne oluşturulunca hangi kurucu önce çalışır?",
        sik: ["Taban sınıfın kurucusu", "Türemiş sınıfın kurucusu", "İkisi aynı anda", "Yalnız türemiş olan çalışır"],
        a: "Önce taban, sonra türemiş. Yıkıcılarda tam tersi."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    A()  { cout << "A "; }
    ~A() { cout << "~A "; }
};
class B : public A {
public:
    B()  { cout << "B "; }
    ~B() { cout << "~B "; }
};
int main() {
    B b;
    return 0;
}`,
        c: 1,
        sik: ["A B ~B ~A", "B A ~A ~B", "A B ~A ~B", "B ~B"],
        a: "Kurucular tabandan türemişe, yıkıcılar türemişten tabana doğru çalışır."
      },
      {
        z: "orta",
        s: "Bu kod için hangisi doğru?",
        kod: `class A {
public:
    A(int x) { cout << x; }
};
class B : public A {
public:
    B() { cout << "B"; }
};
int main() {
    B b;
    return 0;
}`,
        x: 1,
        sik: ["Derlenmez, A'nın parametresiz kurucusu yok", "Ekrana B yazar", "Ekrana 0B yazar", "Ekrana B0 yazar"],
        a: "B() önce A()'yı çağırmak ister, ama A'nın yalnız A(int) kurucusu var. Çözüm: B() : A(5) { ... }"
      },
      {
        z: "orta",
        s: "`Metin b = a;` satırında hangi fonksiyon çalışır?",
        sik: ["Kopya kurucu", "Atama operatörü", "Varsayılan kurucu", "Yıkıcı"],
        a: "Eşittir işareti var ama b yeni oluşuyor. Yeni nesne varsa kopya kurucu, nesne zaten varsa atama çalışır."
      },
      {
        z: "orta",
        s: "Sınıfta `new` ile alınan bir işaretçi var ama kopya kurucu yazılmamış. Nesne kopyalanırsa ne olur?",
        sik: [
          "İki nesne aynı belleği gösterir, bellek iki kez silinir",
          "Kod derlenmez",
          "Kopya boş olur",
          "Hiçbir sorun olmaz"
        ],
        a: "Hazır gelen kopya kurucu yalnız adresi kopyalar (sığ kopya). İçeriği kopyalamak için derin kopyayı kendin yazmalısın."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    int n;
    A() { n = 1; }
    void f() { cout << "A::f "; }
};
class B : public A {
public:
    float n;
    B() { n = 2.5; }
    void f(int) { cout << "B::f "; }
};
int main() {
    B b;
    b.f(3);
    b.A::f();
    cout << b.n << " " << b.A::n;
    return 0;
}`,
        c: 1,
        sik: ["B::f A::f 2.5 1", "A::f A::f 2.5 1", "B::f A::f 2.5 2.5", "B::f B::f 1 2.5"],
        a: "b.f ve b.n B'dekilerdir. A:: yazılanlar tabandakilerdir."
      },
      {
        z: "lab",
        s: "Lab'daki `b.fa1();` satırı neden kapatılmış?",
        sik: [
          "B'deki fa1(float), A'daki fa1'i gizlediği için derlenmez",
          "A'daki fa1 private olduğu için",
          "fa1 değer döndürmediği için",
          "Aynı fonksiyon iki kez çağrılamadığı için"
        ],
        a: "İsim gizleme parametrelere bakmaz. A'dakini istiyorsan b.A::fa1(); yaz."
      },
      {
        z: "lab",
        s: "String2'nin atama operatöründe `String2::operator=(in_object);` yazılırsa ne olur?",
        sik: [
          "Fonksiyon kendini sonsuza kadar çağırır, program çöker",
          "Taban parçası doğru kopyalanır",
          "Derleyici hata verir",
          "Yalnız String2 parçası kopyalanır"
        ],
        a: "Taban için String::operator=(in_object); yazılmalı. Başındaki sınıf adına dikkat."
      },
      {
        z: "lab",
        s: "Lab'da `String2 other = my_String;` satırı ekrana sırayla ne yazar?",
        sik: [
          "String'in kopya kurucusu, sonra String2'nin kopya kurucusu",
          "String2'nin kopya kurucusu, sonra String'in kopya kurucusu",
          "String'in ataması, sonra String2'nin ataması",
          "String'in varsayılan kurucusu, sonra String2'nin kopya kurucusu"
        ],
        a: ": String(in_object) sayesinde önce taban parçası kopyalanır, sonra String2'nin gövdesi çalışır."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "Öğrenci bir kişidir",
        g: "Ogrenci sınıfını Kisi'den türet ve main'de her iki fonksiyonu da çağır.",
        kod: `class Kisi {
public:
    void selam() { cout << "Merhaba" << endl; }
};

class Ogrenci «:» «public» «Kisi» {
public:
    void calis() { cout << "Calisiyor" << endl; }
};

int main() {
    Ogrenci o;
    o.«selam»();
    o.«calis»();
    return 0;
}`,
        cikti: `Merhaba
Calisiyor`
      },
      {
        z: "orta",
        b: "Taban kurucusuna değer gönder",
        g: "Hızı Arac'a gönder, yaz fonksiyonunda önce tabandakini çağır.",
        kod: `class Arac {
«protected»:
    int hiz;
public:
    Arac(int h) { hiz = h; }
    void yaz() { cout << "Hiz: " << hiz << endl; }
};

class Araba : public Arac {
    int kapi;
public:
    Araba(int h, int k) : «Arac(h)» { kapi = k; }
    void yaz() {
        «Arac::yaz()»;
        cout << "Kapi: " << kapi << endl;
    }
    void hizlan() { hiz += 10; }
};

int main() {
    Araba a(90, 4);
    a.hizlan();
    a.yaz();
    return 0;
}`,
        cikti: `Hiz: 100
Kapi: 4`
      },
      {
        z: "lab",
        b: "String kopya kurucusu ve yıkıcısı",
        g: "Lab'daki String sınıfının derin kopya yapan hali. Sondaki '\\0' için de yer ayır.",
        kod: `class String {
    int size;
    char *contents;
public:
    String(const char *s) {
        size = «strlen»(s);
        contents = new char[ «size + 1|strlen(s) + 1» ];
        strcpy(contents, s);
    }
    String(«const String &»x) {
        size = x.size;
        contents = «new» char[size + 1];
        strcpy(«contents», x.contents);
    }
    void print() const { cout << contents << " " << size << endl; }
    ~String() { «delete []» contents; }
};

int main() {
    String a("Final");
    String b = a;
    b.print();
    return 0;
}`,
        cikti: "Final 5"
      },
      {
        z: "lab",
        b: "Türemiş sınıfın atama operatörü",
        g: "Taban parçasını tabanın operatörüyle ata, en sonda nesnenin kendisini döndür.",
        kod: `class Taban {
protected:
    int x;
public:
    Taban(int a) : x(a) {}
    const Taban& operator=(const Taban &t) {
        cout << "Taban atama" << endl;
        x = t.x;
        return «*this»;
    }
};

class Tureyen : public Taban {
    int y;
public:
    Tureyen(int a, int b) : «Taban(a)», y(b) {}
    const Tureyen& «operator=»(const Tureyen &t) {
        «Taban::operator=»(t);
        cout << "Tureyen atama" << endl;
        y = t.y;
        return *this;
    }
    void yaz() const { cout << x << " " << y << endl; }
};

int main() {
    Tureyen a(1, 2), b(3, 4);
    a = b;
    a.yaz();
    return 0;
}`,
        cikti: `Taban atama
Tureyen atama
3 4`
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "İlk türetme",
        kod: `class Sekil {
protected:
    int en;
public:
    void ayarla(int e) { en = e; }
};
class Kare : public Sekil {
public:
    int alan() { return en * en; }
};
int main() {
    Kare k;
    k.ayarla(4);
    cout << "Alan: " << k.alan() << endl;
    k.ayarla(5);
    cout << "Alan: " << k.alan() << endl;
    return 0;
}`,
        a: "ayarla tabandan gelir ve en'i değiştirir. 4*4 = 16, 5*5 = 25.",
        cikti: `Alan: 16
Alan: 25`
      },
      {
        z: "orta",
        b: "Üç katlı kurucu",
        kod: `class A {
public:
    A() { cout << "A" << endl; }
};
class B : public A {
public:
    B(int x) { cout << "B" << x << endl; }
};
class C : public B {
public:
    C() : B(7) { cout << "C" << endl; }
    ~C() { cout << "~C" << endl; }
};
int main() {
    C c;
    cout << "son" << endl;
    return 0;
}`,
        a: "En alttaki tabandan başlar: A, B7, C. main bitince yalnız C'nin yazdıran yıkıcısı var.",
        cikti: `A
B7
C
son
~C`
      },
      {
        z: "lab",
        b: "Aynı isimli değişkenler",
        kod: `class A {
public:
    int x;
    A() { x = 10; }
    void artir() { x++; }
};
class B : public A {
public:
    int x;
    B() { x = 20; }
};
int main() {
    B b;
    b.artir();
    b.x += 5;
    cout << b.x << endl;
    cout << b.A::x << endl;
    return 0;
}`,
        a: "artir A'nın içinde yazıldığı için A'daki x'i artırır: 11. b.x ise B'dekidir: 25.",
        cikti: `25
11`
      },
      {
        z: "lab",
        b: "Kopya mı, atama mı?",
        kod: `class N {
    int d;
public:
    N(int a) : d(a) { cout << "kurucu " << d << endl; }
    N(const N &n) : d(n.d) { cout << "kopya " << d << endl; }
    const N& operator=(const N &n) {
        d = n.d;
        cout << "atama " << d << endl;
        return *this;
    }
};
int main() {
    N a(1);
    N b = a;
    N c(3);
    b = c;
    return 0;
}`,
        a: "N b = a; yeni nesne, yani kopya. b = c; b zaten var, yani atama.",
        cikti: `kurucu 1
kopya 1
kurucu 3
atama 3`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "Erişim",
        kod: `class Hesap {
private:
    int para;
public:
    Hesap() { para = 100; }
};
class Banka : public Hesap {
public:
    void goster() {
        cout << para << endl;
    }
};
int main() {
    Banka b;
    b.goster();
    return 0;
}`,
        yanlis: "        cout << para << endl;",
        tamir: ["private:", "protected:"],
        a: "para private olduğu için Banka erişemez. Hesap'taki private: satırını protected: yaparsan düzelir."
      },
      {
        z: "orta",
        b: "Eksik taban kurucusu",
        kod: `class Kisi {
    string ad;
public:
    Kisi(string a) { ad = a; }
    void yaz() { cout << ad << endl; }
};
class Isci : public Kisi {
    int maas;
public:
    Isci(string a, int m) { maas = m; }
};
int main() {
    Isci i("Can", 500);
    i.yaz();
    return 0;
}`,
        yanlis: "    Isci(string a, int m) { maas = m; }",
        tamir: ["    Isci(string a, int m) { maas = m; }", "    Isci(string a, int m) : Kisi(a) { maas = m; }"],
        a: "Kisi'nin parametresiz kurucusu yok. Isci(string a, int m) : Kisi(a) { maas = m; } yazılmalı."
      },
      {
        z: "lab",
        b: "Gizlenen fonksiyon",
        kod: `class A {
public:
    void f() { cout << "A" << endl; }
};
class B : public A {
public:
    void f(float x) { cout << "B" << x << endl; }
};
int main() {
    B b;
    b.f(2.5);
    b.f();
    b.A::f();
    return 0;
}`,
        yanlis: "    b.f();",
        tamir: ["    b.f();", "    b.A::f();"],
        a: "B'deki f(float), A'daki f()'yi gizler. b.A::f(); yazılmalı."
      },
      {
        z: "lab",
        b: "Çöken atama",
        ipucu: "Bu kod derlenir ama çalışınca çöker.",
        cokme: 1,
        kod: `class A {
protected:
    int x;
public:
    A(int a) : x(a) {}
};
class B : public A {
    int y;
public:
    B(int a, int b) : A(a), y(b) {}
    B& operator=(const B &k) {
        B::operator=(k);
        y = k.y;
        return *this;
    }
    void yaz() { cout << x << y << endl; }
};
int main() {
    B p(1, 2), q(3, 4);
    p = q;
    p.yaz();
    return 0;
}`,
        yanlis: "        B::operator=(k);",
        tamir: ["        B::operator=(k);", "        A::operator=(k);"],
        a: "Fonksiyon kendini çağırıyor. Taban parçası için A::operator=(k); yazılmalı. Lab'daki String2'de de aynı hata var."
      }
    ],
    sirala: [
      {
        z: "temel",
        b: "Basit kalıtım programı",
        g: "Önce taban, sonra türemiş sınıf, en sonda main.",
        p: [
          `#include <iostream>
using namespace std;`,
          "class Kus {",
          `public:
    void uc() { cout << "Ucuyor" << endl; }
};`,
          "class Kartal : public Kus {",
          `public:
    void avlan() { cout << "Avlaniyor" << endl; }
};`,
          "int main() {",
          "    Kartal k;",
          `    k.uc();
    k.avlan();`,
          `    return 0;
}`
        ],
        cikti: `Ucuyor
Avlaniyor`
      },
      {
        z: "lab",
        b: "String'in atama operatörü",
        g: "Önce eski belleği geri ver, sonra yeni yer ayırıp kopyala.",
        p: [
          "const String& String::operator=(const String &x) {",
          "    delete [] contents;",
          `    size = x.size;
    contents = new char[size + 1];`,
          "    strcpy(contents, x.contents);",
          "    return *this;",
          "}"
        ]
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "Hayvan ve Kedi",
        g: [
          "`Hayvan` sınıfı yaz: public `ye()` fonksiyonu ekrana `Yiyor` yazsın.",
          "`Kedi` sınıfını Hayvan'dan public türet: `miyavla()` ekrana `Miyav` yazsın.",
          "main'de bir Kedi oluştur, önce `ye()`, sonra `miyavla()` çağır."
        ],
        ipucu: "Türetme satırı: class Kedi : public Hayvan {   Sınıfın sonundaki noktalı virgülü unutma.",
        denet: [
          ["Hayvan sınıfı", /class Hayvan\{/],
          ["ye() fonksiyonu", /void ye\(\)/],
          ["Kedi, Hayvan'dan public türemiş", /class Kedi:public Hayvan\{/],
          ["miyavla() fonksiyonu", /void miyavla\(\)/],
          ["Kedi nesnesi", /Kedi \w+;/],
          ["ye() ve miyavla() çağrısı", /\w+\.ye\(\);[^]*\w+\.miyavla\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Hayvan {
public:
    void ye() { cout << "Yiyor" << endl; }
};

class Kedi : public Hayvan {
public:
    void miyavla() { cout << "Miyav" << endl; }
};

int main() {
    Kedi k;
    k.ye();
    k.miyavla();
    return 0;
}`,
        cikti: `Yiyor
Miyav`
      },
      {
        z: "temel",
        b: "Nokta ve Nokta3",
        g: [
          "`Nokta` sınıfı yaz: protected `int x, y`. Parametresiz kurucu ikisini de 0 yapsın, `ayarla(int, int)` değerleri versin.",
          "`Nokta3` sınıfını türet: kendi `int z` değişkeni olsun. `ayarla3(int, int, int)` tabandaki `ayarla` ile x, y'yi, kendisi z'yi versin.",
          "`yaz()` üç değeri aralarında boşlukla yazsın. main'de 1, 2, 3 ile dene."
        ],
        ipucu: "x ve y protected olmazsa Nokta3 içinden yazdıramazsın.",
        denet: [
          ["Nokta sınıfı", /class Nokta\{/],
          ["protected x ve y", /protected:int x[,;]/],
          ["Parametresiz kurucu", /Nokta\(\)[:{]/],
          ["Nokta3 türetilmiş", /class Nokta3:public Nokta\{/],
          ["z değişkeni", /int z;/],
          ["ayarla3 içinde ayarla çağrısı", /ayarla3\(int \w+,int \w+,int \w+\)\{[^}]*ayarla\(/],
          ["yaz() fonksiyonu", /void yaz\(\)/],
          ["main'de 1, 2, 3 ile çağrı", /\.ayarla3\(1,2,3\)/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Nokta {
protected:
    int x, y;
public:
    Nokta() { x = 0; y = 0; }
    void ayarla(int a, int b) { x = a; y = b; }
};

class Nokta3 : public Nokta {
    int z;
public:
    Nokta3() { z = 0; }
    void ayarla3(int a, int b, int c) {
        ayarla(a, b);
        z = c;
    }
    void yaz() { cout << x << " " << y << " " << z << endl; }
};

int main() {
    Nokta3 n;
    n.ayarla3(1, 2, 3);
    n.yaz();
    return 0;
}`,
        cikti: "1 2 3"
      },
      {
        z: "orta",
        b: "Calisan ve Mudur",
        g: [
          "`Calisan`: private `string ad`, `int maas`. Kurucusu ikisini de alsın. `yaz()` ekrana `Deniz 30000` gibi yazsın.",
          "`Mudur`, Calisan'dan türesin: private `string bolum`. Kurucusu üç değer alsın, ilk ikisini tabana göndersin.",
          "Mudur'un `yaz()` fonksiyonu önce Calisan'ınkini çağırsın, sonra `Bolum: Yazilim` yazsın.",
          "main'de Mudur m(\"Deniz\", 30000, \"Yazilim\") ile dene."
        ],
        ipucu: "Taban kurucusu listede çağrılır: Mudur(string a, int m, string b) : Calisan(a, m) { ... }   Tabandaki yaz için: Calisan::yaz();",
        denet: [
          ["Calisan sınıfı", /class Calisan\{/],
          ["Calisan kurucusu iki değer alıyor", /Calisan\((const )?string ?&?\w+,int \w+\)/],
          ["Mudur türetilmiş", /class Mudur:public Calisan\{/],
          ["bolum değişkeni", /string bolum;/],
          ["Kurucu listede tabanı çağırıyor", /Mudur\([^)]*\):Calisan\(/],
          ["Calisan::yaz() çağrısı", /Calisan::yaz\(\);/],
          ["main'de Mudur nesnesi", /Mudur \w+\("Deniz",30000,"Yazilim"\);/]
        ],
        cozum: `#include <iostream>
#include <string>
using namespace std;

class Calisan {
    string ad;
    int maas;
public:
    Calisan(string a, int m) { ad = a; maas = m; }
    void yaz() { cout << ad << " " << maas << endl; }
};

class Mudur : public Calisan {
    string bolum;
public:
    Mudur(string a, int m, string b) : Calisan(a, m) { bolum = b; }
    void yaz() {
        Calisan::yaz();
        cout << "Bolum: " << bolum << endl;
    }
};

int main() {
    Mudur m("Deniz", 30000, "Yazilim");
    m.yaz();
    return 0;
}`,
        cikti: `Deniz 30000
Bolum: Yazilim`
      },
      {
        z: "lab",
        b: "Kendi Metin sınıfın",
        g: [
          "Lab'daki String gibi bir `Metin` sınıfı yaz: private `int boy` ve `char *veri`.",
          "`const char*` alan kurucu, kopya kurucu, atama operatörü ve yıkıcı yaz. Kopyalar derin olsun.",
          "`yaz() const` yazıyı ve boyunu göstersin: `kalem 5`",
          "main'de `Metin a(\"kalem\");` `Metin b = a;` `Metin c(\"x\");` `c = b;` yazıp b ve c'yi göster."
        ],
        ipucu: "Her new için bir delete [] gerekir. Yer ayırırken boy + 1 yaz. Atamada önce delete [], sonra new; sonda return *this;",
        denet: [
          ["Metin sınıfı", /class Metin\{/],
          ["char * işaretçisi", /char\*veri;/],
          ["const char* alan kurucu", /Metin\(const char\*/],
          ["Kopya kurucu", /Metin\(const Metin&/],
          ["Atama operatörü", /operator=\(const Metin&/],
          ["Yıkıcı", /~Metin\(\)/],
          ["boy + 1 kadar yer ayırma", /new char\[[^\]]*\+1\]/],
          ["delete [] kullanımı", /delete\[\]/],
          ["strcpy ile kopyalama", /strcpy\(/],
          ["return *this", /return\*this;/],
          ["main'de kopya ve atama", /Metin \w+=\w+;[^]*\w+=\w+;/]
        ],
        cozum: `#include <iostream>
#include <cstring>
using namespace std;

class Metin {
    int boy;
    char *veri;
public:
    Metin(const char *s) {
        boy = strlen(s);
        veri = new char[boy + 1];
        strcpy(veri, s);
    }
    Metin(const Metin &m) {
        boy = m.boy;
        veri = new char[boy + 1];
        strcpy(veri, m.veri);
    }
    const Metin& operator=(const Metin &m) {
        if (this != &m) {
            delete [] veri;
            boy = m.boy;
            veri = new char[boy + 1];
            strcpy(veri, m.veri);
        }
        return *this;
    }
    void yaz() const { cout << veri << " " << boy << endl; }
    ~Metin() { delete [] veri; }
};

int main() {
    Metin a("kalem");
    Metin b = a;
    Metin c("x");
    c = b;
    b.yaz();
    c.yaz();
    return 0;
}`,
        cikti: `kalem 5
kalem 5`
      }
    ]
  },
  {
    no: 2,
    tarih: "23 Aralık",
    konu: "Çok biçimlilik",
    ozet: "virtual, taban işaretçisi, referans, saf sanal fonksiyon, soyut sınıf",
    notlar: [
      {
        b: "Taban işaretçisi türemişi gösterebilir",
        p: [
          "`Hayvan *p = &kedi;` geçerlidir, çünkü her kedi bir hayvandır. Tersi geçerli değildir.",
          "Bu işaretçiyle yalnız tabanda adı geçen fonksiyonları çağırabilirsin."
        ],
        kod: `class Hayvan {
public:
    void ye() { cout << "Yiyor" << endl; }
};
class Kedi : public Hayvan {
public:
    void miyavla() { cout << "Miyav" << endl; }
};

int main() {
    Kedi k;
    Hayvan *p = &k;
    p->ye();
    // p->miyavla();  hata: Hayvan'da miyavla yok
    return 0;
}`,
        cikti: "Yiyor"
      },
      {
        b: "virtual olmadan",
        p: [
          "Tabanda ve türemişte aynı fonksiyon var, ama `virtual` yazılmamış. Derleyici işaretçinin türüne bakar, tabandakini çağırır."
        ],
        kod: `class A {
public:
    void yaz() { cout << "A" << endl; }
};
class B : public A {
public:
    void yaz() { cout << "B" << endl; }
};

int main() {
    B b;
    A *p = &b;
    p->yaz();   // işaretçi A türünde
    return 0;
}`,
        cikti: "A"
      },
      {
        b: "virtual ile",
        p: [
          "Tabandaki fonksiyonun başına `virtual` yazılınca karar program çalışırken verilir. İşaretçinin türüne değil, gösterdiği nesneye bakılır.",
          "Çok biçimlilik (polymorphism) budur: aynı satır, farklı nesnelerde farklı iş yapar."
        ],
        not: "virtual kelimesi yalnız tabanda, sınıfın içinde yazılır. Dışarıdaki tanımda (void A::yaz() ...) yazılmaz.",
        kod: `class A {
public:
    virtual void yaz() { cout << "A" << endl; }
};
class B : public A {
public:
    void yaz() { cout << "B" << endl; }
};

int main() {
    A a;
    B b;
    A *p = &a;
    p->yaz();
    p = &b;
    p->yaz();   // nesne B
    return 0;
}`,
        cikti: `A
B`
      },
      {
        b: "İşaretçi, referans, değer",
        p: [
          "Çok biçimlilik işaretçi ve referansla çalışır.",
          "Nesneyi değer olarak gönderirsen yalnız taban parçası kopyalanır, türemiş kısım kesilir."
        ],
        kod: `class A {
public:
    virtual void yaz() const { cout << "A" << endl; }
};
class B : public A {
public:
    void yaz() const { cout << "B" << endl; }
};

void isaretci(const A *p) { p->yaz(); }
void referans(const A &r) { r.yaz(); }
void deger(A d)           { d.yaz(); }

int main() {
    B b;
    isaretci(&b);
    referans(b);
    deger(b);     // kesildi, A yazar
    return 0;
}`,
        cikti: `B
B
A`
      },
      {
        b: "Saf sanal fonksiyon ve soyut sınıf",
        p: [
          "`virtual void ciz() const = 0;` saf sanal fonksiyondur. Gövdesi yoktur, türemiş sınıf yazmak zorundadır.",
          "İçinde en az bir saf sanal fonksiyon olan sınıf soyuttur. Ondan nesne oluşturulamaz ama işaretçisi ve referansı kullanılır."
        ],
        kod: `class Sekil {
public:
    virtual void ciz() const = 0;
};
class Kare : public Sekil {
public:
    void ciz() const { cout << "Kare" << endl; }
};

void goster(const Sekil &s) { s.ciz(); }

int main() {
    // Sekil s;   hata: soyut sınıf
    Kare k;
    goster(k);
    return 0;
}`,
        cikti: "Kare"
      },
      {
        b: "İmza aynı olmalı",
        p: [
          "Tabandaki `virtual void yaz() const;` ise türemişte de `const` olmalı. const'u unutursan yeni ve farklı bir fonksiyon yazmış olursun, sanal çağrı onu bulmaz.",
          "Taban soyutsa bu hata derlemede ortaya çıkar, değilse sessizce yanlış çalışır."
        ],
        not: "Kâğıt üstünde kod okurken önce virtual'a, sonra const'a bak."
      },
      {
        b: "Yıkıcı da virtual olabilir",
        p: [
          "Taban işaretçisiyle `delete` yapıyorsan tabanın yıkıcısı `virtual` olmalı. Yoksa türemişin yıkıcısı çalışmayabilir."
        ],
        kod: `class A {
public:
    virtual ~A() { cout << "~A" << endl; }
};
class B : public A {
public:
    ~B() { cout << "~B" << endl; }
};

int main() {
    A *p = new B;
    delete p;
    return 0;
}`,
        cikti: `~B
~A`
      }
    ],
    lab: [
      {
        id: "2a",
        ad: "Teacher ve Principal",
        hoca: true,
        kod: `#include <iostream>
#include <cstring>
using namespace std;

class Teacher{
    string name;
    int numOfStudents;

    public:
        Teacher(const string & new_name, int nos){
            name = new_name;
            numOfStudents = nos;
        }

        virtual void print() const;
};


void Teacher::print() const {
    cout <<"Name: " <<name <<endl;
    cout <<"Num of students: " <<numOfStudents <<endl;
}

class Principal : public Teacher{
    string schoolName;
    public:
        Principal(const string & new_name, int nos, const string & sn) : Teacher (new_name, nos) {
            schoolName = sn;
        }
    void print() const;
};

void Principal::print() const {
    Teacher::print();
    cout<< "Name of school: " <<schoolName <<endl;
}

void show(const Teacher * tp){
    tp->print();
}

int main() {

    Teacher t1("Teacher", 50);
    Principal p1("Principal", 40, "School");

    Teacher * ptr;
    char c;

    cout <<"Teacher of principal (t or p): "; cin >> c;

    if (c=='t') ptr= &t1;
    else ptr= &p1;

    show(ptr);


    return 0;
}`,
        girdi: ["t", "p"],
        adimlar: [
          [
            "`virtual void print() const;`",
            "Tabandaki print sanal. Çağrı, işaretçinin gösterdiği nesneye göre seçilir."
          ],
          ["`: Teacher (new_name, nos)`", "Principal ilk iki değeri Teacher'ın kurucusuna gönderir."],
          ["`Teacher * ptr;`", "Teacher işaretçisi hem Teacher'ı hem Principal'ı gösterebilir."],
          [
            "`if (c=='t') ptr= &t1; else ptr= &p1;`",
            "Kullanıcı t dışında ne yazarsa yazsın Principal seçilir."
          ],
          ["`show(ptr);`", "tp->print() nesneye bakar: t1 ise iki satır, p1 ise üç satır yazar."],
          [
            "`Teacher::print();`",
            "Principal kendi okul adını yazmadan önce Teacher'ınkini çağırır. name private olduğu için onu doğrudan yazdıramaz."
          ]
        ],
        degisirse: [
          [
            "`virtual` silinirse ve p girilirse?",
            "Teacher'ın print'i çalışır: Name: Principal ve Num of students: 40 yazar, okul adı yazılmaz."
          ],
          [
            "`show(const Teacher tp)` diye değer alınırsa?",
            "(İçerisi tp.print(); olur.) Nesne kesilir, her zaman Teacher'ın print'i çalışır."
          ],
          [
            "Principal'ın print'inden `const` silinirse?",
            "Tabandakiyle imza tutmaz. show yine Teacher'ınkini çağırır. Dışarıdaki tanımdan da silmek gerekir, yoksa derlenmez."
          ]
        ],
        cikti: [
          `Teacher of principal (t or p): Name: Teacher
Num of students: 50`,
          `Teacher of principal (t or p): Name: Principal
Num of students: 40
Name of school: School`
        ]
      },
      {
        id: "2b",
        ad: "GenericShape: çizgi, daire, yay",
        hoca: true,
        kod: `#include <iostream>
#include <cstring>
using namespace std;

class GenericShape{
    protected:
        int x,y;
    public:
        GenericShape(int x_in, int y_in){
            x=x_in, y=y_in;
        }

    virtual void draw() const = 0;
};

class Line:public GenericShape{
    protected:
        int x2, y2;
    public:
        Line(int x_in, int y_in, int x2_in, int y2_in):
        GenericShape(x_in, y_in), x2(x2_in), y2(y2_in){

        }
        void draw() const;
};

void Line::draw()const {
    cout<<"Type: Line" <<endl;
    cout<<"Coordinates of emd points:" <<endl;
    cout<<"X1: " <<x<<"Y1: " <<y<<"X2: " <<x2<<"Y2: " <<y2<<endl;
}

class Rectangle:public GenericShape{
    protected:
        int x2, y2;
    public:
        Rectangle(int x_in, int y_in, int x2_in, int y2_in):
        GenericShape(x_in, y_in), x2(x2_in), y2(y2_in){
        }
        void draw() const;
};

void Rectangle::draw()const {
    cout<<"Type: Line" <<endl;
    cout<<"Coordinates of emd points:" <<endl;
    cout<<"X1: " <<x<<"Y1: " <<y<<"X2: " <<x2<<"Y2: " <<y2<<endl;
}

class Circle: public GenericShape{
    protected:
        int radius;
    public:
        Circle(int x_cen, int y_cen, int r):
        GenericShape(x_cen,y_cen), radius(r){
        }
        void draw() const;
};

void Circle::draw()const {
    cout<<"Type: Circle" <<endl;
    cout<<"Coordinates of emd points:" <<endl;
    cout<<"X1: " <<x<<"Y1: " <<y<<"Radius: " <<radius<<endl;
}

class Arc: public Circle{
    protected:
        int sa, ea;
    public:
        Arc(int x_cen, int y_cen, int r, int a1, int a2):
        Circle(x_cen, y_cen, r), sa(a1), ea(a2){
        }
        void draw() const;
};

void Arc::draw() const {
    cout<<"Type: Arc" <<endl;
    cout<<"Coordinates of emd points:" <<endl;
    cout<<"X1: " <<x<<"Y1: " <<y<<"Radius: " <<radius<<"Start a: " <<sa <<"End a:" <<ea <<endl;
}

void show(GenericShape &shape){
    shape.draw();
}

int main() {
    Line line1(1,1,100,250);
    Circle circle1(100,100,20);
    Rectangle rectangle1(30,50,250,140);
    Circle circle2(300,170,50);
    Arc arc1(300,170,50,10,90);

    show(line1);
    show(circle1);
    show(rectangle1);
    show(circle2);
    show(arc1);


    return 0;
}`,
        uyari: "Fotoğraftaki kod aynen yazıldı. Rectangle'ın draw fonksiyonu da \"Type: Line\" yazıyor ve \"end\" yerine \"emd\" geçiyor. Çıktıyı koda göre yaz, olması gerekene göre değil.",
        adimlar: [
          [
            "`virtual void draw() const = 0;`",
            "Saf sanal. GenericShape soyuttur, ondan nesne oluşturulamaz."
          ],
          [
            "`GenericShape(x_in, y_in), x2(x2_in), y2(y2_in)`",
            "x ve y tabana gider, x2 ve y2 burada başlatılır."
          ],
          [
            "`class Arc: public Circle`",
            "Zincir üç katlı: GenericShape, Circle, Arc. radius Circle'da protected olduğu için Arc kullanabilir."
          ],
          [
            "`void show(GenericShape &shape)`",
            "Referansla alır. Soyut sınıf olduğu için değer olarak almak derlenmez."
          ],
          ["`show(rectangle1);`", "Rectangle::draw çalışır ama içinde \"Type: Line\" yazılı."],
          ["Boşluklara dikkat", "\"X1: \" ve \"Y1: \" arasına boşluk konmamış: X1: 1Y1: 1X2: 100Y2: 250"]
        ],
        degisirse: [
          [
            "Arc'taki draw hiç yazılmazsa?",
            "Circle'ınki çalışır, arc1 için Type: Circle yazar. Derleme hatası olmaz, çünkü Circle draw'ı yazmış."
          ],
          ["Line'daki draw hiç yazılmazsa?", "Line da soyut kalır ve `Line line1(...)` satırı derlenmez."],
          [
            "`= 0` silinirse?",
            "Fonksiyonun gövdesi hiçbir yerde olmadığı için program bağlanırken (link) hata verir."
          ]
        ],
        cikti: `Type: Line
Coordinates of emd points:
X1: 1Y1: 1X2: 100Y2: 250
Type: Circle
Coordinates of emd points:
X1: 100Y1: 100Radius: 20
Type: Line
Coordinates of emd points:
X1: 30Y1: 50X2: 250Y2: 140
Type: Circle
Coordinates of emd points:
X1: 300Y1: 170Radius: 50
Type: Arc
Coordinates of emd points:
X1: 300Y1: 170Radius: 50Start a: 10End a:90`
      },
      {
        id: "2c",
        ad: "Benzer: Arac, Otomobil, Kamyon",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Arac {
protected:
    string plaka;
public:
    Arac(const string &p) { plaka = p; }
    virtual int ucret(int saat) const = 0;
    void fis(int saat) const {
        cout << plaka << ": " << ucret(saat) << endl;
    }
};

class Otomobil : public Arac {
public:
    Otomobil(const string &p) : Arac(p) {}
    int ucret(int saat) const { return saat * 20; }
};

class Kamyon : public Arac {
    int ton;
public:
    Kamyon(const string &p, int t) : Arac(p), ton(t) {}
    int ucret(int saat) const { return saat * 20 + ton * 5; }
};

int main() {
    Otomobil o("63 A 1");
    Kamyon k("63 K 2", 10);
    Arac *liste[2] = { &o, &k };
    for (int i = 0; i < 2; i++)
        liste[i]->fis(3);
    return 0;
}`,
        adimlar: [
          [
            "`virtual int ucret(int saat) const = 0;`",
            "Arac soyut. Her araç kendi ücretini hesaplamak zorunda."
          ],
          ["`Arac *liste[2]`", "Soyut sınıftan nesne olmaz ama işaretçi dizisi olur."],
          [
            "`fis` içindeki `ucret(saat)`",
            "fis tabanda tek kez yazılmış ama içindeki sanal çağrı nesneye göre seçilir."
          ],
          ["Hesap", "Otomobil 3*20 = 60. Kamyon 3*20 + 10*5 = 110."]
        ],
        cikti: `63 A 1: 60
63 K 2: 110`
      },
      {
        id: "2d",
        ad: "Benzer: Kisi, Ogrenci ve Asistan",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Kisi {
    string ad;
public:
    Kisi(const string &a) { ad = a; }
    virtual void yaz() const { cout << "Ad: " << ad << endl; }
    void tur() const { cout << "Kisi" << endl; }
};

class Ogrenci : public Kisi {
    int no;
public:
    Ogrenci(const string &a, int n) : Kisi(a) { no = n; }
    void yaz() const {
        Kisi::yaz();
        cout << "No: " << no << endl;
    }
    void tur() const { cout << "Ogrenci" << endl; }
};

class Asistan : public Ogrenci {
public:
    Asistan(const string &a, int n) : Ogrenci(a, n) {}
    void yaz() const {
        Ogrenci::yaz();
        cout << "Asistan" << endl;
    }
};

void goster(const Kisi &k) {
    k.tur();
    k.yaz();
}

int main() {
    Kisi k("Ada");
    Asistan a("Ege", 7);
    goster(k);
    goster(a);
    a.tur();
    return 0;
}`,
        adimlar: [
          ["`k.tur();`", "tur sanal değil. Referans Kisi türünde olduğu için hep Kisi yazar."],
          [
            "`k.yaz();`",
            "yaz sanal. a için Asistan::yaz çalışır; o Ogrenci::yaz'ı, o da Kisi::yaz'ı çağırır."
          ],
          [
            "`a.tur();`",
            "Nesne üzerinden çağrı. Asistan'da tur yok, en yakın taban Ogrenci'ninki çalışır."
          ]
        ],
        cikti: `Kisi
Ad: Ada
Kisi
Ad: Ege
No: 7
Asistan
Ogrenci`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "`virtual` kelimesi ne işe yarar?",
        sik: [
          "Çağrılacak fonksiyonun nesneye göre, çalışırken seçilmesini sağlar",
          "Fonksiyonu daha hızlı yapar",
          "Fonksiyonu private yapar",
          "Fonksiyonun gövdesini siler"
        ],
        a: "virtual varsa işaretçinin türüne değil, gösterdiği nesneye bakılır."
      },
      {
        z: "temel",
        s: "`virtual void ciz() = 0;` satırındaki `= 0` ne demek?",
        sik: [
          "Fonksiyon saf sanaldır, gövdesi yoktur",
          "Fonksiyon 0 döndürür",
          "Fonksiyon silinmiştir",
          "Fonksiyonun parametresi 0'dır"
        ],
        a: "Böyle bir fonksiyonu olan sınıf soyut olur."
      },
      {
        z: "temel",
        s: "Soyut sınıf için hangisi doğrudur?",
        sik: [
          "Nesnesi oluşturulamaz ama işaretçisi tanımlanabilir",
          "Hiçbir şekilde kullanılamaz",
          "İçinde değişken bulunamaz",
          "Ondan sınıf türetilemez"
        ],
        a: "Soyut sınıf türetilmek içindir. Değişkeni, kurucusu, normal fonksiyonu da olabilir."
      },
      {
        z: "temel",
        s: "Hangisi geçerlidir? (Kedi, Hayvan'dan türemiş)",
        sik: ["Hayvan *p = new Kedi;", "Kedi *p = new Hayvan;", "Hayvan p = new Kedi;", "Kedi p = new Hayvan;"],
        a: "Taban işaretçisi türemiş nesneyi gösterebilir. Tersi olmaz. new her zaman adres verir, yani solda işaretçi gerekir."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    void yaz() { cout << "A"; }
};
class B : public A {
public:
    void yaz() { cout << "B"; }
};
int main() {
    B b;
    A *p = &b;
    p->yaz();
    b.yaz();
    return 0;
}`,
        c: 1,
        sik: ["AB", "BB", "AA", "BA"],
        a: "virtual yok. p, A türünde olduğu için A yazar. b.yaz() ise doğrudan nesneden çağrıldığı için B yazar."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    virtual void yaz() const { cout << "A"; }
};
class B : public A {
public:
    void yaz() { cout << "B"; }
};
int main() {
    B b;
    const A *p = &b;
    p->yaz();
    return 0;
}`,
        c: 1,
        sik: ["A", "B", "AB", "BA"],
        a: "B'deki yaz const değil, yani imza farklı. Sanal çağrı onu saymaz, A'daki çalışır."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    virtual ~A() { cout << "~A "; }
};
class B : public A {
public:
    ~B() { cout << "~B "; }
};
int main() {
    A *p = new B;
    delete p;
    return 0;
}`,
        c: 1,
        sik: ["~B ~A", "~A ~B", "~A", "~B"],
        a: "Yıkıcı virtual olduğu için önce B, sonra A yıkılır."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    virtual void yaz() { cout << "A"; }
};
class B : public A {
public:
    void yaz() { cout << "B"; }
};
void f(A x)  { x.yaz(); }
void g(A &x) { x.yaz(); }
int main() {
    B b;
    f(b);
    g(b);
    return 0;
}`,
        c: 1,
        sik: ["AB", "BB", "AA", "BA"],
        a: "f değer alır, nesne kesilir: A. g referans alır, nesne aynı kalır: B."
      },
      {
        z: "lab",
        s: "Teacher ve Principal labında p girildi. Teacher'daki `virtual` silinmiş olsaydı ne yazardı?",
        sik: [
          "Name: Principal ve Num of students: 40",
          "Name: Teacher ve Num of students: 50",
          "Üç satır da yazardı",
          "Yalnız Name of school: School"
        ],
        a: "İşaretçi p1'i gösterir ama virtual olmadığı için Teacher'ın print'i çalışır. Veriler yine p1'indir."
      },
      {
        z: "lab",
        s: "Shape labında main'e `GenericShape g(1, 2);` eklenirse ne olur?",
        sik: ["Derlenmez, GenericShape soyut", "Çalışır, hiçbir şey yazmaz", "Çalışır, 1 2 yazar", "Çalışırken çöker"],
        a: "draw saf sanal olduğu için GenericShape'ten nesne oluşturulamaz."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Sekil {
public:
    virtual void ciz() const = 0;
};
class Daire : public Sekil {
public:
    void ciz() const { cout << "Daire "; }
};
class Yay : public Daire {
};
void goster(const Sekil &s) { s.ciz(); }
int main() {
    Daire d;
    Yay y;
    goster(d);
    goster(y);
    return 0;
}`,
        c: 1,
        sik: ["Daire Daire", "Daire Yay", "Yalnız Daire", "Hiçbir şey yazmaz"],
        a: "Yay kendi ciz'ini yazmamış, en yakın tabandaki Daire::ciz çalışır. Yay soyut değildir, çünkü ciz artık yazılmış."
      },
      {
        z: "lab",
        s: "Principal::print içinde neden `Teacher::print();` çağrılıyor, `print();` yazılsa ne olurdu?",
        sik: [
          "Fonksiyon kendini sonsuza kadar çağırırdı",
          "Aynı sonuç çıkardı",
          "Derlenmezdi",
          "Yalnız okul adı yazılırdı"
        ],
        a: "Başında Teacher:: olmazsa Principal'ın kendi print'i çağrılır ve hiç bitmez."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "Doğru fonksiyon çağrılsın",
        g: "Program Hav yazmalı. İşaretçiye nesnenin adresini ver.",
        kod: `class Hayvan {
public:
    «virtual» void ses() { cout << "..." << endl; }
};
class Kopek : public Hayvan {
public:
    void ses() { cout << "Hav" << endl; }
};

int main() {
    Kopek k;
    Hayvan *p = «&k»;
    p«->»ses();
    return 0;
}`,
        cikti: "Hav"
      },
      {
        z: "orta",
        b: "Soyut sınıf",
        g: "alan fonksiyonunu saf sanal yap, Kare'de yaz.",
        kod: `class Sekil {
public:
    virtual int alan() const «= 0»;
};
class Kare : «public Sekil» {
    int k;
public:
    Kare(int a) : «k(a)» {}
    int alan() «const» { return k * k; }
};

void goster(const Sekil «&»s) { cout << s.alan() << endl; }

int main() {
    Kare k(6);
    goster(k);
    return 0;
}`,
        cikti: "36"
      },
      {
        z: "lab",
        b: "Teacher ve Principal",
        g: "Lab kodunun eksik bırakılmış hali. Fonksiyonlar sınıf dışında tanımlanıyor.",
        kod: `class Teacher {
    string name;
    int numOfStudents;
public:
    Teacher(const string &n, int nos) { name = n; numOfStudents = nos; }
    «virtual» void print() const;
};

void «Teacher::»print() const {
    cout << "Name: " << name << endl;
    cout << "Num of students: " << numOfStudents << endl;
}

class Principal : public Teacher {
    string schoolName;
public:
    Principal(const string &n, int nos, const string &sn) : «Teacher(n, nos)» {
        schoolName = sn;
    }
    void print() const;
};

void Principal::print() «const» {
    «Teacher::print()»;
    cout << "Name of school: " << schoolName << endl;
}

void show(const Teacher «*»tp) { tp->print(); }

int main() {
    Principal p1("Principal", 40, "School");
    show(&p1);
    return 0;
}`,
        cikti: `Name: Principal
Num of students: 40
Name of school: School`
      },
      {
        z: "lab",
        b: "Circle ve Arc",
        g: "Kurucular zincirleme: Arc, Circle'ı; Circle, GenericShape'i çağırır.",
        kod: `class GenericShape {
«protected»:
    int x, y;
public:
    GenericShape(int a, int b) { x = a; y = b; }
    virtual void draw() const = 0;
};

class Circle : public GenericShape {
protected:
    int radius;
public:
    Circle(int a, int b, int r) : «GenericShape(a, b)», radius(r) {}
    void draw() const { cout << "Circle " << radius << endl; }
};

class Arc : public «Circle» {
    int sa, ea;
public:
    Arc(int a, int b, int r, int s, int e) : «Circle(a, b, r)», sa(s), ea(e) {}
    void draw() const { cout << "Arc " << x << " " << sa << " " << ea << endl; }
};

void show(«GenericShape &»shape) { shape.draw(); }

int main() {
    Circle c(1, 2, 20);
    Arc a(5, 6, 50, 10, 90);
    show(c);
    show(a);
    return 0;
}`,
        cikti: `Circle 20
Arc 5 10 90`
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "Aynı işaretçi, iki nesne",
        kod: `class Calgi {
public:
    virtual void cal() { cout << "..." << endl; }
};
class Davul : public Calgi {
public:
    void cal() { cout << "Dum" << endl; }
};
int main() {
    Calgi c;
    Davul d;
    Calgi *p = &d;
    p->cal();
    p = &c;
    p->cal();
    return 0;
}`,
        a: "cal sanal. p önce Davul'u, sonra Calgi'yi gösteriyor.",
        cikti: `Dum
...`
      },
      {
        z: "orta",
        b: "Biri sanal, biri değil",
        kod: `class A {
public:
    virtual void f() { cout << "A::f" << endl; }
    void g() { cout << "A::g" << endl; }
};
class B : public A {
public:
    void f() { cout << "B::f" << endl; }
    void g() { cout << "B::g" << endl; }
};
int main() {
    B b;
    A *p = &b;
    p->f();
    p->g();
    b.g();
    p->A::f();
    return 0;
}`,
        a: "f sanal: B::f. g sanal değil: A::g. b.g() doğrudan nesneden: B::g. A:: yazılınca sanal seçim yapılmaz: A::f.",
        cikti: `B::f
A::g
B::g
A::f`
      },
      {
        z: "lab",
        b: "Taban fonksiyonunu içeriden çağırmak",
        kod: `class Urun {
    string ad;
public:
    Urun(const string &a) { ad = a; }
    virtual void print() const { cout << "Urun: " << ad << endl; }
};
class Kitap : public Urun {
    int sayfa;
public:
    Kitap(const string &a, int s) : Urun(a) { sayfa = s; }
    void print() const {
        Urun::print();
        cout << "Sayfa: " << sayfa << endl;
    }
};
void show(const Urun *u) { u->print(); }
int main() {
    Urun u("Kalem");
    Kitap k("C++", 300);
    show(&k);
    show(&u);
    return 0;
}`,
        a: "Önce kitap gösteriliyor: Urun::print, sonra sayfa. Ardından Kalem.",
        cikti: `Urun: C++
Sayfa: 300
Urun: Kalem`
      },
      {
        z: "lab",
        b: "Dizide şekiller",
        kod: `class Sekil {
protected:
    int x;
public:
    Sekil(int a) { x = a; }
    virtual int alan() const = 0;
};
class Kare : public Sekil {
public:
    Kare(int a) : Sekil(a) {}
    int alan() const { return x * x; }
};
class Dikdortgen : public Sekil {
    int y;
public:
    Dikdortgen(int a, int b) : Sekil(a), y(b) {}
    int alan() const { return x * y; }
};
int main() {
    Kare k(3);
    Dikdortgen d(4, 5);
    Sekil *s[2] = { &d, &k };
    int toplam = 0;
    for (int i = 0; i < 2; i++) {
        cout << s[i]->alan() << endl;
        toplam += s[i]->alan();
    }
    cout << "Toplam: " << toplam << endl;
    return 0;
}`,
        a: "Dizide önce d var: 4*5 = 20. Sonra k: 3*3 = 9. Toplam 29.",
        cikti: `20
9
Toplam: 29`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "Soyut sınıf",
        kod: `class Sekil {
public:
    virtual void ciz() = 0;
};
class Kare : public Sekil {
public:
    void ciz() { cout << "Kare" << endl; }
};
int main() {
    Kare k;
    Sekil s;
    k.ciz();
    return 0;
}`,
        yanlis: "    Sekil s;",
        tamir: ["    Sekil s;", "    Sekil *s = &k;"],
        a: "Sekil soyut, nesnesi oluşturulamaz. İşaretçisi olabilir: Sekil *s = &k;"
      },
      {
        z: "orta",
        b: "Parametre",
        kod: `class Sekil {
public:
    virtual void ciz() const = 0;
};
class Daire : public Sekil {
public:
    void ciz() const { cout << "Daire" << endl; }
};
void goster(const Sekil s) {
    s.ciz();
}
int main() {
    Daire d;
    goster(d);
    return 0;
}`,
        yanlis: "void goster(const Sekil s) {",
        tamir: ["void goster(const Sekil s) {", "void goster(const Sekil &s) {"],
        a: "Değer olarak almak Sekil nesnesi oluşturmak demektir, soyut sınıfta olmaz. Referans kullan: const Sekil &s"
      },
      {
        z: "lab",
        b: "Unutulan kelime",
        kod: `class GenericShape {
public:
    virtual void draw() const = 0;
};
class Line : public GenericShape {
public:
    void draw() { cout << "Line" << endl; }
};
void show(GenericShape &shape) {
    shape.draw();
}
int main() {
    Line l;
    show(l);
    return 0;
}`,
        ipucu: "Derleyici başka bir satırı gösterir ama asıl hata başka yerde.",
        yanlis: "    void draw() { cout << \"Line\" << endl; }",
        tamir: [
          "    void draw() { cout << \"Line\" << endl; }",
          "    void draw() const { cout << \"Line\" << endl; }"
        ],
        a: "const eksik. Bu yüzden saf sanal draw yazılmamış sayılır, Line soyut kalır ve Line l; satırı derlenmez."
      },
      {
        z: "lab",
        b: "Ters işaretçi",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};
int main() {
    Teacher t1;
    Principal p1;
    Teacher *a = &p1;
    Principal *b = &t1;
    a->print();
    b->print();
    return 0;
}`,
        yanlis: "    Principal *b = &t1;",
        tamir: ["    Principal *b = &t1;", "    Principal *b = &p1;"],
        a: "Her müdür öğretmendir ama her öğretmen müdür değildir. Türemiş işaretçi taban nesnesini gösteremez."
      }
    ],
    sirala: [
      {
        z: "orta",
        b: "virtual ile ilk program",
        g: "Taban işaretçisi türemiş nesneyi göstermeli.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class Calisan {
public:`,
          `    virtual void is() { cout << "Calisiyor" << endl; }
};`,
          `class Asci : public Calisan {
public:`,
          `    void is() { cout << "Yemek yapiyor" << endl; }
};`,
          "int main() {",
          "    Asci a;",
          "    Calisan *p = &a;",
          "    p->is();",
          `    return 0;
}`
        ],
        cikti: "Yemek yapiyor"
      },
      {
        z: "lab",
        b: "Soyut sınıf ve show",
        g: "Lab'daki sıra: taban, türemiş, show, main.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class GenericShape {
public:`,
          `    virtual void draw() const = 0;
};`,
          `class Line : public GenericShape {
public:`,
          `    void draw() const { cout << "Type: Line" << endl; }
};`,
          "void show(GenericShape &shape) {",
          `    shape.draw();
}`,
          "int main() {",
          "    Line line1;",
          "    show(line1);",
          `    return 0;
}`
        ],
        cikti: "Type: Line"
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "Hayvan sesleri",
        g: [
          "`Hayvan`: `virtual void ses()` ekrana `...` yazsın.",
          "`Kedi` ve `Kopek` Hayvan'dan türesin, ses'i `Miyav` ve `Hav` olarak yeniden yazsın.",
          "main'de bir `Hayvan *p` ile önce kediyi, sonra köpeği göster ve ses'i `p->ses();` diye çağır."
        ],
        ipucu: "p = &k; ile adres ver, p->ses(); ile çağır.",
        denet: [
          ["virtual ses()", /virtual void ses\(\)/],
          ["Kedi türetilmiş", /class Kedi:public Hayvan\{/],
          ["Kopek türetilmiş", /class Kopek:public Hayvan\{/],
          ["Hayvan işaretçisi", /Hayvan\*\w+/],
          ["İşaretçiye adres verme", /=&\w+;/],
          ["İki kez -> ile çağrı", /->ses\(\);[^]*->ses\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Hayvan {
public:
    virtual void ses() { cout << "..." << endl; }
};

class Kedi : public Hayvan {
public:
    void ses() { cout << "Miyav" << endl; }
};

class Kopek : public Hayvan {
public:
    void ses() { cout << "Hav" << endl; }
};

int main() {
    Kedi k;
    Kopek h;
    Hayvan *p = &k;
    p->ses();
    p = &h;
    p->ses();
    return 0;
}`,
        cikti: `Miyav
Hav`
      },
      {
        z: "orta",
        b: "Sekil, Kare, Dikdortgen",
        g: [
          "`Sekil` soyut olsun: `virtual int alan() const = 0;`",
          "`Kare(int)` ve `Dikdortgen(int, int)` sınıflarını türet, alan'ı yaz.",
          "Sınıf dışında `void goster(const Sekil &s)` alanı `Alan: 9` gibi yazsın.",
          "main'de Kare 3 ve Dikdortgen 2, 5 için goster'i çağır."
        ],
        ipucu: "Türemişlerdeki alan'da const'u unutma: int alan() const { return a * a; }",
        denet: [
          ["Saf sanal alan", /virtual int alan\(\)const=0;/],
          ["Kare türetilmiş", /class Kare:public Sekil\{/],
          ["Dikdortgen türetilmiş", /class Dikdortgen:public Sekil\{/],
          ["Türemişlerde alan() const", /int alan\(\)const\{[^]*int alan\(\)const\{/],
          ["goster referansla alıyor", /void goster\(const Sekil&\w+\)/],
          ["goster iki kez çağrılmış", /goster\(\w+\);[^]*goster\(\w+\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Sekil {
public:
    virtual int alan() const = 0;
};

class Kare : public Sekil {
    int a;
public:
    Kare(int x) { a = x; }
    int alan() const { return a * a; }
};

class Dikdortgen : public Sekil {
    int a, b;
public:
    Dikdortgen(int x, int y) { a = x; b = y; }
    int alan() const { return a * b; }
};

void goster(const Sekil &s) {
    cout << "Alan: " << s.alan() << endl;
}

int main() {
    Kare k(3);
    Dikdortgen d(2, 5);
    goster(k);
    goster(d);
    return 0;
}`,
        cikti: `Alan: 9
Alan: 10`
      },
      {
        z: "orta",
        b: "Maaş dizisi",
        g: [
          "`Calisan` soyut olsun: `virtual int maas() const = 0;`",
          "`Memur` maaşı hep 30000. `Isci(int saat)` maaşı saat * 200.",
          "main'de iki elemanlı `Calisan *` dizisi kur (önce memur, sonra 100 saatlik işçi), döngüyle maaşları alt alta yaz, sonra `Toplam: 50000` satırını yaz."
        ],
        ipucu: "Calisan *c[2] = { &m, &i };   Döngüde: c[j]->maas()",
        denet: [
          ["Saf sanal maas", /virtual int maas\(\)const=0;/],
          ["Memur türetilmiş", /class Memur:public Calisan\{/],
          ["Isci türetilmiş", /class Isci:public Calisan\{/],
          ["Isci(int) kurucusu", /Isci\(int \w+\)/],
          ["Calisan işaretçi dizisi", /Calisan\*\w+\[2?\]/],
          ["Döngü", /for\(/],
          ["-> ile maas çağrısı", /\]->maas\(\)/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Calisan {
public:
    virtual int maas() const = 0;
};

class Memur : public Calisan {
public:
    int maas() const { return 30000; }
};

class Isci : public Calisan {
    int saat;
public:
    Isci(int s) { saat = s; }
    int maas() const { return saat * 200; }
};

int main() {
    Memur m;
    Isci i(100);
    Calisan *c[2] = { &m, &i };
    int toplam = 0;
    for (int j = 0; j < 2; j++) {
        cout << c[j]->maas() << endl;
        toplam += c[j]->maas();
    }
    cout << "Toplam: " << toplam << endl;
    return 0;
}`,
        cikti: `30000
20000
Toplam: 50000`
      },
      {
        z: "lab",
        b: "Doktor ve Bashekim",
        g: [
          "Lab'daki Teacher ve Principal'ın benzerini yaz. `Doktor`: private `string ad`, `int hasta`; kurucusu ikisini alsın.",
          "`virtual void print() const` sınıf dışında tanımlansın: `Ad: ...` ve `Hasta: ...` satırları.",
          "`Bashekim`, Doktor'dan türesin: `string hastane`. print'i önce Doktor'unkini çağırsın, sonra `Hastane: ...` yazsın.",
          "`void show(const Doktor *d)` yaz. main'de klavyeden bir karakter oku: `d` ise Doktor(\"Ayse\", 20), değilse Bashekim(\"Murat\", 5, \"Merkez\") göster."
        ],
        ipucu: "Sınıf dışı tanımda virtual yazılmaz ama const yazılır: void Doktor::print() const { ... }",
        girdi: ["d", "b"],
        denet: [
          ["Sınıf içinde virtual print", /virtual void print\(\)const;/],
          ["Doktor::print dışarıda tanımlı", /void Doktor::print\(\)const\{/],
          ["Bashekim türetilmiş", /class Bashekim:public Doktor\{/],
          ["Kurucu listede tabanı çağırıyor", /Bashekim\([^)]*\):Doktor\(/],
          ["Bashekim::print tanımlı", /void (Bashekim::)?print\(\)const\{Doktor::print\(\);/],
          ["show işaretçi alıyor", /void show\(const Doktor\*\w+\)/],
          ["cin ile okuma", /cin>>\w+;/],
          ["if ile seçim", /if\(\w+=='d'\)/]
        ],
        cozum: `#include <iostream>
#include <string>
using namespace std;

class Doktor {
    string ad;
    int hasta;
public:
    Doktor(const string &a, int h) { ad = a; hasta = h; }
    virtual void print() const;
};

void Doktor::print() const {
    cout << "Ad: " << ad << endl;
    cout << "Hasta: " << hasta << endl;
}

class Bashekim : public Doktor {
    string hastane;
public:
    Bashekim(const string &a, int h, const string &hs) : Doktor(a, h) { hastane = hs; }
    void print() const;
};

void Bashekim::print() const {
    Doktor::print();
    cout << "Hastane: " << hastane << endl;
}

void show(const Doktor *d) {
    d->print();
}

int main() {
    Doktor d1("Ayse", 20);
    Bashekim b1("Murat", 5, "Merkez");
    Doktor *ptr;
    char c;
    cin >> c;
    if (c == 'd') ptr = &d1;
    else ptr = &b1;
    show(ptr);
    return 0;
}`,
        cikti: [`Ad: Ayse
Hasta: 20`, `Ad: Murat
Hasta: 5
Hastane: Merkez`]
      }
    ]
  },
  {
    no: 3,
    tarih: "30 Aralık",
    konu: "Operatör, template, hata yakalama",
    ozet: "operator yükleme, fonksiyon ve sınıf şablonu, try, throw, catch",
    notlar: [
      {
        b: "Operatör yükleme",
        p: [
          "`+`, `>`, `==` gibi işaretlerin kendi sınıfında ne yapacağını sen yazarsın. Fonksiyonun adı `operator` ve işarettir.",
          "`z1 > z2` aslında `z1.operator>(z2)` demektir. Soldaki nesne `this`, sağdaki parametredir."
        ],
        kod: `class Para {
    int tl;
public:
    Para(int t) : tl(t) {}
    Para operator+(const Para &p) const { return Para(tl + p.tl); }
    bool operator>(const Para &p) const { return tl > p.tl; }
    int al() const { return tl; }
};

int main() {
    Para a(30), b(50);
    Para c = a + b;
    cout << c.al() << endl;
    if (b > a) cout << "b buyuk" << endl;
    return 0;
}`,
        cikti: `80
b buyuk`
      },
      {
        b: "operator<< neden sınıfın dışında?",
        p: [
          "`cout << z` yazınca soldaki `cout`'tur, senin sınıfın değil. Bu yüzden fonksiyon sınıfın dışına yazılır.",
          "`ostream&` alır ve aynı `ostream&`'i döndürür. Böylece `cout << a << b` diye zincir kurulur.",
          "Dışarıda olduğu için private üyelere erişemez, `getRe()` gibi fonksiyonlar kullanır."
        ],
        kod: `class Nokta {
    int x, y;
public:
    Nokta(int a, int b) : x(a), y(b) {}
    int getX() const { return x; }
    int getY() const { return y; }
};

ostream& operator<<(ostream &out, const Nokta &n) {
    out << "(" << n.getX() << "," << n.getY() << ")";
    return out;
}

int main() {
    Nokta a(1, 2), b(3, 4);
    cout << a << " " << b << endl;
    return 0;
}`,
        cikti: "(1,2) (3,4)"
      },
      {
        b: "Fonksiyon şablonu",
        p: [
          "Aynı işi farklı türler için tek tek yazmak yerine bir kalıp yazarsın. `T`'nin yerine tür, çağrıya bakılarak konur.",
          "`template <class T>` ile `template <typename T>` aynıdır.",
          "İki parametre de `T` ise ikisi aynı türden olmalı: `buyuk(3, 2.5)` derlenmez."
        ],
        kod: `template <class T>
const T& buyuk(const T &a, const T &b) {
    if (a > b) return a;
    else return b;
}

int main() {
    cout << buyuk(5, 3) << endl;
    cout << buyuk('D', 'N') << endl;
    cout << buyuk(3.05, 12.47) << endl;
    return 0;
}`,
        cikti: `5
N
12.47`
      },
      {
        b: "Şablon ve kendi sınıfın",
        p: [
          "Şablonun içinde `a > b` geçiyorsa, göndereceğin sınıfta `operator>` olmalı. Yoksa kod o sınıf için derlenmez.",
          "Parametreler `const` olduğundan `operator>`'ın sonunda da `const` olmalı."
        ],
        not: "30 Aralık'taki 1. lab bu iki konuyu birleştiriyor: ComplexT sınıfı MAX şablonuna gönderiliyor."
      },
      {
        b: "Sınıf şablonu",
        p: [
          "Yığın gibi bir sınıfı her tür için kullanmak istersen sınıfı şablon yaparsın. Nesne oluştururken tür yazılır: `Stack<float> s1;`",
          "Fonksiyonu sınıfın dışında tanımlıyorsan her birinin üstüne `template <class T>` yazılır ve adı `Kutu<T>::koy` olur."
        ],
        kod: `template <class T>
class Kutu {
    T deger;
public:
    void koy(T d);
    T al() const;
};

template <class T>
void Kutu<T>::koy(T d) { deger = d; }

template <class T>
T Kutu<T>::al() const { return deger; }

int main() {
    Kutu<int> a;
    Kutu<string> b;
    a.koy(7);
    b.koy("yedi");
    cout << a.al() << " " << b.al() << endl;
    return 0;
}`,
        cikti: "7 yedi"
      },
      {
        b: "try, throw, catch",
        p: [
          "`throw` bir hata fırlatır. `try` bloğunun kalanı atlanır, türü uyan `catch` çalışır.",
          "`throw \"yazı\"` için `catch (const char *msg)` gerekir. Sayı fırlatırsan `catch (int e)`.",
          "Hiç hata olmazsa catch atlanır. Uyan catch yoksa program aniden kapanır."
        ],
        kod: `int bol(int a, int b) {
    if (b == 0) throw "Sifira bolunmez!";
    return a / b;
}

int main() {
    try {
        cout << bol(10, 2) << endl;
        cout << bol(10, 0) << endl;
        cout << "buraya gelinmez" << endl;
    }
    catch (const char *msg) {
        cout << msg << endl;
    }
    cout << "devam" << endl;
    return 0;
}`,
        cikti: `5
Sifira bolunmez!
devam`
      },
      {
        b: "Yığın (Stack) mantığı",
        p: [
          "Son giren ilk çıkar, üst üste konan tabaklar gibi. `push` ekler, `pop` en üsttekini alır.",
          "`top` dolu eleman sayısıdır. `st[top++] = var;` önce yazar, sonra artırır. `return st[--top];` önce azaltır, sonra okur."
        ],
        not: "top 0 ise yığın boş, top MAX ise dolu."
      }
    ],
    lab: [
      {
        id: "3a",
        ad: "ComplexT ve MAX şablonu",
        hoca: true,
        kod: `#include<iostream>
using namespace std;
class ComplexT{
    float re,im;
public:
ComplexT(float r,float i):re(r),im(i){}
bool operator>(const ComplexT&) const;
float getRe() const {return re;}
float getIm() const {return im;}
};

bool ComplexT::operator>(const ComplexT& z) const{
   float f1=re*re+im*im;
   float f2=z.re*z.re+z.im*z.im;
   return f1>f2;    
}
ostream& operator <<(ostream& out,const ComplexT& z){
    out << "("<< z.getRe()<<","<< z.getIm()<<")";
    return out;
}
template <class type>
const type & MAX(const type &v1,const type & v2){
    if(v1>v2) return v1;
    else return v2;
}
int main(){
    int i1=5,i2=3;
    char c1='D',c2='N';
    float f1=3.05,f2=12.47;
    ComplexT z1(1.64,0.6),z2(4.6,-3.8);
    cout << MAX(i1,i2)<<endl;
    cout <<MAX(c1,c2)<<endl;
    cout << MAX(f1,f2)<<endl;
    cout << MAX(z1,z2)<<endl;
    return 0;}`,
        uyari: "Dosyada en sondaki } eksikti, burada eklendi.",
        adimlar: [
          ["`re(r),im(i)`", "Değişkenler kurucu listesinde başlatılıyor."],
          [
            "`operator>`",
            "Karmaşık sayının büyüklüğüne bakar: re*re + im*im. Karekök almaya gerek yok, sıralama değişmez."
          ],
          ["`MAX(i1,i2)`", "type = int. 5 > 3 olduğu için 5."],
          [
            "`MAX(c1,c2)`",
            "type = char. Harfler kod numarasıyla karşılaştırılır, N alfabede sonra olduğu için büyük."
          ],
          ["`MAX(f1,f2)`", "type = float. 12.47."],
          [
            "`MAX(z1,z2)`",
            "z1: 1.64² + 0.6² = 3.05. z2: 4.6² + 3.8² = 35.6. z2 büyük, operator<< onu (4.6,-3.8) diye yazar."
          ]
        ],
        degisirse: [
          [
            "ComplexT'den `operator>` silinirse?",
            "`MAX(z1,z2)` derlenmez, çünkü şablonun içinde v1 > v2 var. Diğer üç satırın sorunu yoktur."
          ],
          ["`operator<<` silinirse?", "`cout << MAX(z1,z2)` derlenmez, cout ComplexT yazmayı bilmez."],
          ["`MAX(i1,f1)` yazılırsa?", "Derlenmez. type için hem int hem float gerekir, derleyici seçemez."]
        ],
        cikti: `5
N
12.47
(4.6,-3.8)`
      },
      {
        id: "3b",
        ad: "Stack şablonu ve hata yakalama",
        hoca: true,
        kod: `#include<iostream>
using namespace std;
template <class Type>
class Stack{
    private:
    enum {MAX=2};
    Type st[MAX];
    int top;
public:
Stack(){top=0;}
void push(Type);
Type pop();
};
template <class Type>
void Stack<Type>::push(Type var){
    if(top>MAX-1)
    throw "Stack is full!";
    st[top++] = var;
}
template <class Type>
Type Stack<Type>::pop(){
    if(top<=0)
    throw "Stack is empty!";
    return st[--top];
}
int main(){
    Stack<float> s1;
    try {
        s1.push(111.1);
        s1.push(222.2);
        s1.push(333.3);
        cout<<"1:" << s1.pop()<<endl;
        cout<<"2:" << s1.pop()<<endl;
        cout<<"3:" << s1.pop()<<endl;
    }
    catch(const char* msg){
        cout << msg << endl;
    }
    Stack<long> s2;
    try {
        s2.push(123123123L);
        s2.push(234234234L);
        s2.push(345345345L);
        cout << "1:" << s2.pop() <<endl;
        cout << "2:" << s2.pop() <<endl;
        cout << "3:" << s2.pop() <<endl;
    }
catch(const char*msg){
    cout<< msg << endl;
}
return 0;
}`,
        adimlar: [
          ["`enum {MAX=2};`", "Yığının boyu 2. İki elemandan fazlası sığmaz."],
          ["`s1.push(111.1); s1.push(222.2);`", "top 0'dan 2'ye çıkar."],
          ["`s1.push(333.3);`", "top 2, yani top > MAX-1 doğru. \"Stack is full!\" fırlatılır."],
          ["`cout<<\"1:\" << s1.pop()` satırları", "try bloğunun kalanı atlandığı için hiçbiri çalışmaz."],
          ["`catch(const char* msg)`", "Yazıyı yakalar ve ekrana yazar."],
          [
            "`Stack<long> s2;`",
            "İkinci try ayrı olduğu için program devam eder ve aynı şey bir daha olur."
          ]
        ],
        degisirse: [
          [
            "`MAX=3` yapılırsa?",
            "Üç push da sığar, hata fırlatılmaz. Son giren ilk çıkar: 1:333.3, 2:222.2, 3:111.1 ve sonra long değerler tersten."
          ],
          ["Üçüncü push satırları silinirse?", "İki pop çalışır, üçüncü pop \"Stack is empty!\" fırlatır."],
          ["`catch(int e)` yazılırsa?", "Fırlatılan şey yazı olduğu için uymaz, program aniden kapanır."]
        ],
        cikti: `Stack is full!
Stack is full!`
      },
      {
        id: "3c",
        ad: "Benzer: Kesir ve KUCUK şablonu",
        kod: `#include <iostream>
using namespace std;

class Kesir {
    int pay, payda;
public:
    Kesir(int a, int b) : pay(a), payda(b) {}
    bool operator<(const Kesir &k) const {
        return pay * k.payda < k.pay * payda;
    }
    int getPay() const { return pay; }
    int getPayda() const { return payda; }
};

ostream& operator<<(ostream &out, const Kesir &k) {
    out << k.getPay() << "/" << k.getPayda();
    return out;
}

template <class T>
const T& KUCUK(const T &a, const T &b) {
    if (a < b) return a;
    else return b;
}

int main() {
    Kesir x(1, 2), y(2, 5);
    cout << KUCUK(8, 3) << endl;
    cout << KUCUK('b', 'a') << endl;
    cout << KUCUK(2.5, 2.05) << endl;
    cout << KUCUK(x, y) << endl;
    return 0;
}`,
        adimlar: [
          ["`operator<`", "İçler dışlar çarpımı: 1*5 < 2*2 yanlış, yani 1/2, 2/5'ten küçük değil."],
          ["`KUCUK(x, y)`", "a < b yanlış olduğu için b, yani 2/5 döner."],
          ["`KUCUK('b', 'a')`", "Harflerde a daha küçük."]
        ],
        cikti: `3
a
2.05
2/5`
      },
      {
        id: "3d",
        ad: "Benzer: Dizi şablonu ve sınır hatası",
        kod: `#include <iostream>
using namespace std;

template <class T>
class Dizi {
    enum { MAX = 3 };
    T d[MAX];
    int n;
public:
    Dizi() { n = 0; }
    void ekle(T x);
    T al(int i) const;
};

template <class T>
void Dizi<T>::ekle(T x) {
    if (n == MAX) throw "Dizi dolu!";
    d[n++] = x;
}

template <class T>
T Dizi<T>::al(int i) const {
    if (i < 0 || i >= n) throw i;
    return d[i];
}

int main() {
    Dizi<char> c;
    try {
        c.ekle('x');
        c.ekle('y');
        char k = c.al(1);
        cout << k << endl;
        k = c.al(5);
        cout << k << endl;
    }
    catch (const char *msg) { cout << msg << endl; }
    catch (int i) { cout << "Gecersiz: " << i << endl; }

    Dizi<int> s;
    try {
        for (int i = 0; i < 5; i++) {
            s.ekle(i);
            cout << i << " eklendi" << endl;
        }
    }
    catch (const char *msg) { cout << msg << endl; }
    return 0;
}`,
        adimlar: [
          ["`c.al(1)`", "Sayma 0'dan başlar, ikinci eleman y."],
          ["`c.al(5)`", "5 geçersiz, `throw i;` bir sayı fırlatır. Bu yüzden `catch (int i)` çalışır."],
          ["Döngü", "0, 1, 2 sığar. i = 3 iken dizi dolu, hata fırlar ve döngü biter."]
        ],
        cikti: `y
Gecersiz: 5
0 eklendi
1 eklendi
2 eklendi
Dizi dolu!`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "`template <class T>` ne işe yarar?",
        sik: [
          "Fonksiyonu ya da sınıfı farklı türlerle kullanmayı sağlar",
          "T adında bir sınıf oluşturur",
          "Fonksiyonu daha hızlı yapar",
          "Hata yakalar"
        ],
        a: "T'nin yerine int, float ya da kendi sınıfın gelebilir."
      },
      {
        z: "temel",
        s: "`throw` çalışınca ne olur?",
        sik: [
          "try bloğunun kalanı atlanır, uygun catch'e gidilir",
          "Program her zaman kapanır",
          "try bloğu baştan başlar",
          "Bir sonraki satırdan devam edilir"
        ],
        a: "catch bittikten sonra program catch'in altından devam eder."
      },
      {
        z: "temel",
        s: "int tutan bir yığın nasıl oluşturulur?",
        sik: ["Stack<int> s;", "Stack s<int>;", "int Stack s;", "template Stack s;"],
        a: "Tür, sınıf adından hemen sonra < > içinde yazılır."
      },
      {
        z: "temel",
        s: "Yığında (stack) hangi eleman önce çıkar?",
        sik: ["Son giren", "İlk giren", "En küçük olan", "En büyük olan"],
        a: "Üst üste konan tabaklar gibi: son koyduğunu ilk alırsın."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `template <class T>
T topla(T a, T b) { return a + b; }
int main() {
    cout << topla(2, 3) << " ";
    cout << topla(1.5, 2.0) << " ";
    cout << topla(string("ab"), string("cd"));
    return 0;
}`,
        c: 1,
        sik: ["5 3.5 abcd", "5 3 abcd", "5 3.5 ab cd", "Derlenmez"],
        a: "T sırayla int, double ve string olur. string'lerde + yan yana ekler."
      },
      {
        z: "orta",
        s: "Bu kod için hangisi doğru?",
        kod: `template <class T>
T buyuk(T a, T b) { return a > b ? a : b; }
int main() {
    cout << buyuk(3, 2.5);
    return 0;
}`,
        x: 1,
        sik: ["Derlenmez, T hem int hem double olamaz", "Ekrana 3 yazar", "Ekrana 2.5 yazar", "Ekrana 3.0 yazar"],
        a: "Çözüm: türü sen söyle, buyuk<double>(3, 2.5)."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `void f(int x) {
    cout << "a ";
    if (x > 2) throw x;
    cout << "b ";
}
int main() {
    try {
        f(1);
        f(5);
        cout << "c ";
    }
    catch (int e) { cout << "hata" << e << " "; }
    cout << "son";
    return 0;
}`,
        c: 1,
        sik: ["a b a hata5 son", "a b a b c son", "a b hata5 son", "a b a hata5"],
        a: "f(5) önce a yazar, sonra fırlatır. b ve c atlanır, catch çalışır, program son ile biter."
      },
      {
        z: "orta",
        s: "`operator>` üye fonksiyon olarak yazılınca neden tek parametre alır?",
        sik: [
          "Soldaki nesne this olarak zaten gelir",
          "Karşılaştırma tek değerle yapılır",
          "İkinci parametre hep 0'dır",
          "Şablon olduğu için"
        ],
        a: "z1 > z2, z1.operator>(z2) demektir."
      },
      {
        z: "lab",
        s: "Lab'da `cout << MAX(z1,z2)` neden (4.6,-3.8) yazar?",
        sik: [
          "z2'nin re*re + im*im değeri daha büyük",
          "z2 sonra tanımlandığı için",
          "4.6, 1.64'ten büyük olduğu için",
          "-3.8 en küçük değer olduğu için"
        ],
        a: "operator> yalnız re'ye değil büyüklüğe bakar: 3.05'e karşı 35.6."
      },
      {
        z: "lab",
        s: "Lab'daki yığında MAX=2 iken art arda üç push yapılınca ekranda ne görünür?",
        sik: ["Stack is full!", "1:333.3 2:222.2 3:111.1", "1:222.2 2:111.1", "Stack is empty!"],
        a: "Üçüncü push fırlatır, pop satırlarına hiç gelinmez."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `template <class T>
class Stack {
    enum { MAX = 3 };
    T st[MAX];
    int top;
public:
    Stack() { top = 0; }
    void push(T v) { if (top > MAX - 1) throw "dolu"; st[top++] = v; }
    T pop() { if (top <= 0) throw "bos"; return st[--top]; }
};
int main() {
    Stack<int> s;
    try {
        s.push(4);
        s.push(8);
        int a = s.pop();
        s.push(6);
        int b = s.pop();
        int c = s.pop();
        cout << a << b << c;
        s.pop();
    }
    catch (const char *m) { cout << " " << m; }
    return 0;
}`,
        c: 1,
        sik: ["864 bos", "468 bos", "864 dolu", "846 bos"],
        a: "8 çıkar, 6 girer, 6 çıkar, 4 çıkar. Yığın boşken pop yapılınca bos fırlatılır."
      },
      {
        z: "lab",
        s: "Sınıf dışında push tanımlanırken hangisi doğru?",
        sik: [
          "template <class Type> void Stack<Type>::push(Type var)",
          "void Stack::push(Type var)",
          "void Stack<Type>::push(Type var)",
          "template <class Type> void push(Type var)"
        ],
        a: "Hem template satırı hem de Stack<Type>:: gerekir."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "İlk şablon",
        g: "kare fonksiyonu hem int hem double ile çalışsın.",
        kod: `«template» <class T>
«T» kare(T x) {
    return «x * x»;
}

int main() {
    cout << kare(5) << endl;
    cout << kare(1.5) << endl;
    return 0;
}`,
        cikti: `25
2.25`
      },
      {
        z: "orta",
        b: "Hata fırlat ve yakala",
        g: "Yaş eksi olamaz. Fırlatılan değer bir yazı.",
        kod: `void yasGir(int y) {
    if (y < 0) «throw» "Yas eksi olamaz!";
    cout << "Yas: " << y << endl;
}

int main() {
    «try» {
        yasGir(20);
        yasGir(-3);
        yasGir(30);
    }
    «catch» («const char *»msg) {
        cout << «msg» << endl;
    }
    return 0;
}`,
        cikti: `Yas: 20
Yas eksi olamaz!`
      },
      {
        z: "lab",
        b: "ComplexT ve operatörler",
        g: "operator> sınıf dışında tanımlanıyor. operator<< çıkış nesnesini geri döndürmeli.",
        kod: `class ComplexT {
    float re, im;
public:
    ComplexT(float r, float i) : «re(r)», im(i) {}
    bool operator>(const ComplexT &) const;
    float getRe() const { return re; }
    float getIm() const { return im; }
};

bool «ComplexT::operator>»(const ComplexT &z) const {
    float f1 = re * re + im * im;
    float f2 = z.re * z.re + z.im * z.im;
    return «f1 > f2|f2 < f1»;
}

«ostream&» operator<<(ostream &out, const ComplexT &z) {
    out << "(" << z.getRe() << "," << z.getIm() << ")";
    return «out»;
}

int main() {
    ComplexT z1(3, 4), z2(1, 1);
    if (z1 > z2) cout << z1 << endl;
    return 0;
}`,
        cikti: "(3,4)"
      },
      {
        z: "lab",
        b: "Stack'in push ve pop'u",
        g: "Fonksiyonlar sınıf dışında. Dolu ve boş durumlarını kontrol et.",
        kod: `template <class Type>
class Stack {
    enum { MAX = 2 };
    Type st[MAX];
    int top;
public:
    Stack() { top = «0»; }
    void push(Type);
    Type pop();
};

template <class Type>
void «Stack<Type>::»push(Type var) {
    if (top > «MAX - 1») throw "Stack is full!";
    st[«top++»] = var;
}

«template <class Type>|template <typename Type>»
Type Stack<Type>::pop() {
    if (top <= 0) throw "Stack is empty!";
    return st[«--top»];
}

int main() {
    Stack<int> s;
    s.push(10);
    s.push(20);
    int a = s.pop(), b = s.pop();
    cout << a << " " << b << endl;
    return 0;
}`,
        cikti: "20 10"
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "Şablonla karşılaştırma",
        kod: `template <class T>
T kucuk(T a, T b) {
    if (a < b) return a;
    return b;
}
int main() {
    cout << kucuk(9, 4) << endl;
    cout << kucuk('Z', 'K') << endl;
    cout << kucuk(0.5, 0.25) << endl;
    return 0;
}`,
        a: "Sayılarda küçük olan, harflerde alfabede önce gelen döner.",
        cikti: `4
K
0.25`
      },
      {
        z: "orta",
        b: "Operatörler",
        kod: `class Sayi {
    int n;
public:
    Sayi(int a) : n(a) {}
    Sayi operator+(const Sayi &s) const { return Sayi(n + s.n); }
    bool operator==(const Sayi &s) const { return n == s.n; }
    int al() const { return n; }
};
int main() {
    Sayi a(2), b(3), c(5);
    Sayi d = a + b;
    cout << d.al() << endl;
    if (d == c) cout << "esit" << endl;
    else cout << "farkli" << endl;
    cout << (a + b + c).al() << endl;
    return 0;
}`,
        a: "2 + 3 = 5, c ile eşit. Zincirleme toplama soldan sağa: 5 + 5 = 10.",
        cikti: `5
esit
10`
      },
      {
        z: "orta",
        b: "İki catch",
        kod: `void dene(int k) {
    if (k == 1) throw 10;
    if (k == 2) throw "yazi";
    cout << "sorun yok" << endl;
}
int main() {
    for (int i = 0; i < 3; i++) {
        try {
            dene(i);
            cout << "tamam" << endl;
        }
        catch (int e) { cout << "sayi " << e << endl; }
        catch (const char *m) { cout << m << endl; }
    }
    return 0;
}`,
        a: "i = 0 hatasız. i = 1 sayı fırlatır, i = 2 yazı fırlatır. try döngünün içinde olduğu için döngü devam eder.",
        cikti: `sorun yok
tamam
sayi 10
yazi`
      },
      {
        z: "lab",
        b: "Yığın: biraz gir, biraz çık",
        kod: `template <class Type>
class Stack {
    enum { MAX = 2 };
    Type st[MAX];
    int top;
public:
    Stack() { top = 0; }
    void push(Type v) { if (top > MAX - 1) throw "Stack is full!"; st[top++] = v; }
    Type pop() { if (top <= 0) throw "Stack is empty!"; return st[--top]; }
};
int main() {
    Stack<char> s;
    try {
        s.push('a');
        s.push('b');
        char c = s.pop();
        cout << c << endl;
        s.push('c');
        c = s.pop();
        cout << c << endl;
        s.push('d');
        s.push('e');
        cout << "bitti" << endl;
    }
    catch (const char *msg) { cout << msg << endl; }
    return 0;
}`,
        a: "b çıkar, c girer ve çıkar. İçeride a varken d sığar, e sığmaz: Stack is full! bitti satırına gelinmez.",
        cikti: `b
c
Stack is full!`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "Eksik tür",
        kod: `template <class T>
class Kutu {
    T d;
public:
    void koy(T x) { d = x; }
    T al() { return d; }
};
int main() {
    Kutu k;
    k.koy(5);
    cout << k.al() << endl;
    return 0;
}`,
        yanlis: "    Kutu k;",
        tamir: ["    Kutu k;", "    Kutu<int> k;"],
        a: "Sınıf şablonunda tür yazılır: Kutu<int> k;"
      },
      {
        z: "orta",
        b: "Dışarıdaki tanım",
        kod: `template <class T>
class Kutu {
    T d;
public:
    void koy(T x);
    T al() { return d; }
};
template <class T>
void Kutu::koy(T x) {
    d = x;
}
int main() {
    Kutu<int> k;
    k.koy(8);
    cout << k.al() << endl;
    return 0;
}`,
        yanlis: "void Kutu::koy(T x) {",
        tamir: ["void Kutu::koy(T x) {", "void Kutu<T>::koy(T x) {"],
        a: "Sınıf adından sonra tür de yazılır: void Kutu<T>::koy(T x)"
      },
      {
        z: "lab",
        b: "const eksikliği",
        kod: `class Sayi {
    int n;
public:
    Sayi(int a) : n(a) {}
    bool operator>(const Sayi &s) { return n > s.n; }
    int al() const { return n; }
};
template <class T>
const T& MAX(const T &a, const T &b) {
    if (a > b) return a;
    return b;
}
int main() {
    Sayi x(3), y(9);
    cout << MAX(x, y).al() << endl;
    return 0;
}`,
        yanlis: "    bool operator>(const Sayi &s) { return n > s.n; }",
        tamir: [
          "    bool operator>(const Sayi &s) { return n > s.n; }",
          "    bool operator>(const Sayi &s) const { return n > s.n; }"
        ],
        a: "MAX parametreleri const alır. const nesne üzerinde yalnız sonunda const yazan fonksiyonlar çağrılır."
      },
      {
        z: "lab",
        b: "Yakalanmayan hata",
        cokme: 1,
        ipucu: "Bu kod derlenir ama çalışınca aniden kapanır.",
        kod: `void push(int top) {
    if (top > 1) throw "Stack is full!";
    cout << "eklendi" << endl;
}
int main() {
    try {
        push(0);
        push(1);
        push(2);
    }
    catch (int msg) {
        cout << msg << endl;
    }
    return 0;
}`,
        yanlis: "    catch (int msg) {",
        tamir: ["    catch (int msg) {", "    catch (const char *msg) {"],
        a: "Fırlatılan şey bir yazı. catch (const char *msg) yazılmalı."
      }
    ],
    sirala: [
      {
        z: "orta",
        b: "Şablon fonksiyon ve main",
        g: "template satırı fonksiyonun hemen üstünde olmalı.",
        p: [
          `#include <iostream>
using namespace std;`,
          "template <class T>",
          "const T& MAX(const T &a, const T &b) {",
          "    if (a > b) return a;",
          `    else return b;
}`,
          "int main() {",
          "    int i1 = 5, i2 = 3;",
          "    cout << MAX(i1, i2) << endl;",
          `    return 0;
}`
        ],
        cikti: "5"
      },
      {
        z: "lab",
        b: "Yığından güvenli çekme",
        g: "Önce sınıf, sonra dışarıdaki tanım, sonra main. Fırlatma koşulu okumadan önce gelir.",
        p: [
          `#include <iostream>
using namespace std;`,
          `template <class T>
class Stack {
    T st[2];
    int top;
public:`,
          `    Stack() { top = 0; }
    T pop();
};`,
          `template <class T>
T Stack<T>::pop() {`,
          "    if (top <= 0) throw \"Stack is empty!\";",
          `    return st[--top];
}`,
          `int main() {
    Stack<int> s;`,
          "    try {",
          `        s.pop();
    }`,
          "    catch (const char *msg) {",
          `        cout << msg << endl;
    }`,
          `    return 0;
}`
        ],
        cikti: "Stack is empty!"
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "fark şablonu",
        g: [
          "`template` ile `fark` fonksiyonu yaz: aynı türden iki değer alsın, birincisinden ikincisini çıkarıp döndürsün.",
          "main'de `fark(9, 4)` ve `fark(2.5, 1.0)` sonuçlarını alt alta yaz."
        ],
        ipucu: "template <class T>   alt satırda: T fark(T a, T b) { ... }",
        denet: [
          ["template satırı", /template<(class|typename) \w+>/],
          ["fark fonksiyonu", /(\w+) fark\((const )?\1&? ?\w+,(const )?\1&? ?\w+\)/],
          ["return ile döndürme", /return \(?\w+-\w+\)?;/],
          ["fark(9, 4) çağrısı", /fark\(9,4\)/],
          ["fark(2.5, 1.0) çağrısı", /fark\(2\.5,1\.0\)/]
        ],
        cozum: `#include <iostream>
using namespace std;

template <class T>
T fark(T a, T b) {
    return a - b;
}

int main() {
    cout << fark(9, 4) << endl;
    cout << fark(2.5, 1.0) << endl;
    return 0;
}`,
        cikti: `5
1.5`
      },
      {
        z: "orta",
        b: "Güvenli bölme",
        g: [
          "`float bol(float a, float b)` yaz: b 0 ise `\"Sifira bolunmez!\"` fırlatsın, değilse a / b döndürsün.",
          "main'de tek bir try içinde önce bol(9, 2), sonra bol(5, 0) sonucunu bir değişkene alıp yaz.",
          "`const char *` yakala ve mesajı yaz. Programın sonunda `Program bitti` yazsın."
        ],
        ipucu: "float s = bol(9, 2); cout << s << endl;   Fırlatma: if (b == 0) throw \"Sifira bolunmez!\";",
        denet: [
          ["bol fonksiyonu", /float bol\(float \w+,float \w+\)/],
          ["Sıfır kontrolü", /if\(\w+==0(\.0)?\)/],
          ["throw ile yazı fırlatma", /throw ?"Sifira bolunmez!";/],
          ["try bloğu", /try\{/],
          ["const char * yakalama", /catch\((const char\*|char const\*)\w+\)/],
          ["catch'ten sonra Program bitti", /catch[^]*"Program bitti"/]
        ],
        cozum: `#include <iostream>
using namespace std;

float bol(float a, float b) {
    if (b == 0) throw "Sifira bolunmez!";
    return a / b;
}

int main() {
    try {
        float s = bol(9, 2);
        cout << s << endl;
        s = bol(5, 0);
        cout << s << endl;
    }
    catch (const char *msg) {
        cout << msg << endl;
    }
    cout << "Program bitti" << endl;
    return 0;
}`,
        cikti: `4.5
Sifira bolunmez!
Program bitti`
      },
      {
        z: "orta",
        b: "Vektor sınıfı ve operatörler",
        g: [
          "`Vektor`: private `int x, y`, kurucusu ikisini alsın. `getX() const` ve `getY() const` yaz.",
          "`operator+` iki vektörü toplasın, `operator==` eşitliğe baksın. İkisi de üye ve const olsun.",
          "Sınıf dışında `operator<<` yaz, `[4,6]` biçiminde göstersin.",
          "main'de Vektor a(1, 2), b(3, 4) toplamını yaz; toplam Vektor(4, 6)'ya eşitse `esit` yaz."
        ],
        ipucu: "Vektor operator+(const Vektor &v) const { return Vektor(x + v.x, y + v.y); }",
        denet: [
          ["Vektor sınıfı", /class Vektor\{/],
          ["getX ve getY const", /getX\(\)const[^]*getY\(\)const/],
          ["operator+ const", /Vektor operator\+\(const Vektor&\w+\)const/],
          ["operator== const", /bool operator==\(const Vektor&\w+\)const/],
          ["operator<< dışarıda", /ostream&operator<<\(ostream&\w+,const Vektor&\w+\)/],
          ["operator<< çıkışı döndürüyor", /operator<<\(ostream&(\w+)[^]*?return \1;/],
          ["main'de toplama", /int main\(\)\{[^]*\w+\+\w+/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Vektor {
    int x, y;
public:
    Vektor(int a, int b) : x(a), y(b) {}
    int getX() const { return x; }
    int getY() const { return y; }
    Vektor operator+(const Vektor &v) const { return Vektor(x + v.x, y + v.y); }
    bool operator==(const Vektor &v) const { return x == v.x && y == v.y; }
};

ostream& operator<<(ostream &out, const Vektor &v) {
    out << "[" << v.getX() << "," << v.getY() << "]";
    return out;
}

int main() {
    Vektor a(1, 2), b(3, 4);
    Vektor t = a + b;
    cout << t << endl;
    if (t == Vektor(4, 6)) cout << "esit" << endl;
    return 0;
}`,
        cikti: `[4,6]
esit`
      },
      {
        z: "lab",
        b: "Kuyruk şablonu",
        g: [
          "Lab'daki Stack'in kuzeni: `template <class T> class Kuyruk`. Kuyrukta ilk giren ilk çıkar.",
          "private: `enum { MAX = 3 }`, `T d[MAX]`, `int bas, son`. Kurucu ikisini 0 yapsın.",
          "`void ekle(T)`: doluysa (`son > MAX - 1`) `\"Kuyruk dolu!\"` fırlatsın. `T cikar()`: boşsa (`bas >= son`) `\"Kuyruk bos!\"` fırlatsın. İkisini de sınıf dışında tanımla.",
          "main'de Kuyruk<int> ile 10 ve 20 ekle; try içinde üç kez çıkar, her birini önce değişkene alıp yaz, hatayı yakala."
        ],
        ipucu: "Eklerken d[son++] = x;   Çıkarırken return d[bas++];   Dış tanım: template <class T> void Kuyruk<T>::ekle(T x)",
        denet: [
          ["Sınıf şablonu", /template<(class|typename) \w+>class Kuyruk\{/],
          ["enum ile MAX", /enum\{MAX=3\};/],
          ["ekle dışarıda tanımlı", /template<(class|typename) (\w+)>void Kuyruk<\2>::ekle\(/],
          ["cikar dışarıda tanımlı", /template<(class|typename) (\w+)>\2 Kuyruk<\2>::cikar\(\)/],
          ["Dolu kontrolü", /if\([^)]*MAX[^)]*\)\{?throw ?"Kuyruk dolu!";/],
          ["Boş kontrolü", /if\([^)]*\)\{?throw ?"Kuyruk bos!";/],
          ["Kuyruk<int> nesnesi", /Kuyruk<int> ?\w+;/],
          ["try ve catch", /try\{[^]*catch\((const char\*|char const\*)\w+\)/]
        ],
        cozum: `#include <iostream>
using namespace std;

template <class T>
class Kuyruk {
    enum { MAX = 3 };
    T d[MAX];
    int bas, son;
public:
    Kuyruk() { bas = 0; son = 0; }
    void ekle(T);
    T cikar();
};

template <class T>
void Kuyruk<T>::ekle(T x) {
    if (son > MAX - 1) throw "Kuyruk dolu!";
    d[son++] = x;
}

template <class T>
T Kuyruk<T>::cikar() {
    if (bas >= son) throw "Kuyruk bos!";
    return d[bas++];
}

int main() {
    Kuyruk<int> k;
    try {
        k.ekle(10);
        k.ekle(20);
        for (int i = 0; i < 3; i++) {
            int x = k.cikar();
            cout << x << endl;
        }
    }
    catch (const char *msg) {
        cout << msg << endl;
    }
    return 0;
}`,
        cikti: `10
20
Kuyruk bos!`
      }
    ]
  },
  {
    no: "d5",
    ad: "Ders 5",
    pdf: "ders-pdf/nesne-ders5.pdf",
    sayfa: 33,
    konu: "Kalıtım (türetme)",
    ozet: "Türetme biçimleri, erişim kuralları, bellekteki yerleşim, kurucu ve yıkıcı zinciri",
    notlar: [
      {
        b: "Neden türetiriz?",
        sy: [2, 4],
        p: [
          "Elinde çalışan bir sınıf var ve ona yeni veri ya da fonksiyon eklemek istiyorsun. Sınıfı kopyalayıp üstüne eklersen aynı fonksiyonları iki kez yazmış olursun.",
          "Eski sınıfı yeni sınıfın içine bir değişken olarak koyabilirsin. Çalışır ama her çağrıda araya o nesnenin adı girer.",
          "Türetmede eski sınıfa hiç dokunmadan onun özelliklerini alırsın. Hocanın önerdiği yol budur."
        ],
        kod: `class A {
public:
    void f() { cout << "A::f" << endl; }
};

class Uyeli {   // A'yı eleman olarak kullanır
public:
    A a;
};

class Turemis : public A {   // A'dan türer
};

int main() {
    Uyeli u;
    u.a.f();     // araya a giriyor
    Turemis t;
    t.f();       // kendi fonksiyonu gibi
    return 0;
}`,
        cikti: `A::f
A::f`
      },
      {
        b: "Türetme satırı",
        sy: [5, 7],
        p: [
          "Biçim: `class Turemis : public Taban { };` Taban sınıfa base class, türemiş sınıfa derived class denir. Şemada ok türemişten tabana doğru çizilir.",
          "İki noktadan sonra türetme biçimini yazmak zorunda değilsin. Yazmazsan `private` yazılmış sayılır."
        ],
        kod: `class A {
public:
    int a;
};

class B : public A { };   // public türetme
class C : A { };          // private yazılmış sayılır

int main() {
    B b;
    b.a = 5;        // olur
    C c;
    // c.a = 5;     hata: private türetme
    cout << b.a << endl;
    return 0;
}`,
        cikti: "5"
      },
      {
        b: "Türemiş nesne bellekte",
        sy: [8, 9],
        p: [
          "Türemiş nesne hem tabanın hem kendi değişkenlerini taşır. A'da bir int, B'de bir int varsa B nesnesi iki int kadar yer kaplar.",
          "İki parça bellekte arka arkaya durur. Hangisinin önce geleceğini standart belirlemez, derleyiciye bırakır. Yaygın derleyiciler taban parçasını düşük adrese koyar."
        ],
        not: "Slayttaki kodda void main yazıyor. Dev-C++ ve g++ bunu kabul etmez, int main yaz.",
        kod: `class A {
public:
    int a;
};

class B : public A {
public:
    int b;
};

int main() {
    B x;
    cout << sizeof(x) << endl;   // 4 + 4
    return 0;
}`,
        cikti: "8"
      },
      {
        b: "Üç türetme biçimi",
        sy: [10, 15],
        p: [
          "Türetme biçimi, tabandan gelen üyelerin türemiş sınıfta hangi bölümde sayılacağını belirler.",
          "Tabanın `private` bölümü üç biçimde de kapalıdır. En çok kullanılan `public` türetmedir."
        ],
        tablo: {
          bas: ["Tabandaki bölüm", "public türetme", "protected türetme", "private türetme"],
          sat: [
            ["public", "public", "protected", "private"],
            ["protected", "protected", "protected", "private"],
            ["private", "erişilmez", "erişilmez", "erişilmez"]
          ]
        }
      },
      {
        b: "İçeriden ve dışarıdan erişim",
        sy: [16, 16],
        p: [
          "Dışarıdan, yani `main` içinden nokta ya da ok ile yalnız tabanın public bölümüne ulaşırsın. Bunun için de türetme public olmalı.",
          "İçeriden, yani türemiş sınıfın kendi fonksiyonlarından tabanın public ve protected bölümlerine her türetme biçiminde ulaşırsın."
        ],
        kod: `class A {
protected:
    int y;
public:
    int z;
};

class B : protected A {
public:
    void f() {
        y = 2;     // içeriden olur
        z = 3;     // içeriden olur
        cout << y << " " << z << endl;
    }
};

int main() {
    B b;
    b.f();
    // b.z = 5;    hata: türetme protected
    return 0;
}`,
        cikti: "2 3"
      },
      {
        b: "protected bölüm ve gizli yardımcılar",
        sy: [17, 18],
        p: [
          "`protected` bölüm dışarıya kapalı, türemiş sınıfa açıktır. Türetme yoksa `private`'tan farkı kalmaz.",
          "Bir public fonksiyonun ara işlerini yapan fonksiyonlar `private` bölüme konur. Dışarıdan çağrılmalarının anlamı yoktur, sınıfı kullanan kişinin onları görmesi gerekmez."
        ],
        kod: `class Fatura {
private:
    double kdv(double t) { return t * 0.20; }   // ara işlem
public:
    void yazdir(double t) { cout << t + kdv(t) << endl; }
};

int main() {
    Fatura f;
    f.yazdir(100);
    // f.kdv(100);   hata: private
    return 0;
}`,
        cikti: "120"
      },
      {
        b: "Somut, soyut ve arabirim sınıf",
        sy: [19, 22],
        p: [
          "Somut sınıf: kendisinden başka sınıf türetilmeyecek biçimde tasarlanır, belli bir işi yapar.",
          "Soyut sınıf: kendi başına anlamı yoktur, kullanmak için ondan türetmek zorunludur.",
          "Arabirim sınıf: kendi başına da işe yarar, türetmeye de uygundur. Hocaya göre en çok rastlanan budur.",
          "Slayttaki örnekler: `serial` sınıfından `modem` ve `laplink`, `CWnd` sınıfından `CDialog`, ondan da `MyDialog` türer."
        ],
        not: "MyDialog nesnesiyle üç sınıfın da fonksiyonunu çağırırsın: CWnd pencere işlerini, CDialog dialog işlerini, MyDialog sana özel işleri yapar."
      },
      {
        b: "Kurucu zinciri",
        sy: [28, 33],
        p: [
          "A'dan B, B'den C türediyse C nesnesi oluşurken önce A, sonra B, sonra C kurucusu çalışır. Yıkıcılar C, B, A sırasıyla çalışır.",
          "Her sınıf listede yalnız bir üstündeki tabanı çağırır. C, `B(...)` yazar; A'ya değer göndermek B'nin işidir."
        ],
        kod: `class A {
public:
    A(int i) { cout << "A " << i << endl; }
};

class B : public A {
public:
    B(int i, int j) : A(i) { cout << "B " << j << endl; }
};

class C : public B {
public:
    C(int i, int j, int k) : B(i, j) { cout << "C " << k << endl; }
};

int main() {
    C c(1, 2, 3);
    return 0;
}`,
        cikti: `A 1
B 2
C 3`
      }
    ],
    lab: [
      {
        id: "d5a",
        ad: "Örnek 1: Teacher ve Principal",
        hoca: true,
        sy: [23, 25],
        uyari: "Slaytta setPrincipal'ın dördüncü parametresinin adı not. C++'ta not kelimesi ! işaretinin yazıyla halidir, isim olamaz; g++ ve Dev-C++ kodu derlemez. Burada adı numOT yapıldı, gerisi slayttaki gibi.",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Teacher {               // Base class
protected:                    // public for derived class
    string name;
    int age, numOfStudents;
public:
    void setTeacher(const string &, int, int);
    void print() const;
};

void Teacher::setTeacher(const string &new_name, int a, int nos) {
    name = new_name;
    age = a;
    numOfStudents = nos;
}

void Teacher::print() const {
    cout << "Name: " << name << "  Age: " << age << endl;
    cout << "Number of Students: " << numOfStudents << endl;
}

class Principal : public Teacher {   // Derived class
    string school_name;
    int numOfTeachers;
public:
    void setPrincipal(const string &, int, int, int, const string &);
    void print() const;
};

void Principal::setPrincipal(const string &new_name, int a, int nos, int numOT, const string &sch) {
    setTeacher(new_name, a, nos);
    numOfTeachers = numOT;
    school_name = sch;
}

void Principal::print() const {
    Teacher::print();     // invokes the print function of the Teacher class
    cout << "Name of the school: " << school_name << endl;
}

int main() {
    Teacher t1;
    Principal p1;
    p1.setPrincipal("Principal 1", 50, 100, 20, "School1");
    t1.setTeacher("Teacher 1", 35, 40);
    p1.print();
    t1.print();
    return 0;
}`,
        adimlar: [
          [
            "`setTeacher(new_name, a, nos);`",
            "Principal, tabandan gelen üç değeri kendi yazmaz, tabanın fonksiyonuna yaptırır."
          ],
          [
            "`p1.print();`",
            "Principal'ın print'i çalışır. İlk satırında `Teacher::print()` olduğu için önce ad, yaş ve öğrenci sayısı yazılır, sonra okul adı."
          ],
          ["`t1.print();`", "t1 bir Teacher, onun print'i iki satır yazar."],
          ["`numOfTeachers`", "20 değeri saklanır ama hiçbir yerde yazdırılmaz. Çıktıda 20 arama."]
        ],
        degisirse: [
          [
            "Principal::print içinde `Teacher::print();` yerine `print();` yazılırsa?",
            "Fonksiyon kendini çağırıp durur ve program çöker."
          ],
          [
            "Teacher'daki `protected:` satırı `private:` olursa?",
            "Bu kod yine derlenir. Principal, name ve age'e doğrudan dokunmuyor, hep Teacher'ın public fonksiyonlarını kullanıyor."
          ],
          [
            "`class Principal : Teacher` yazılırsa?",
            "private türetme olur. main zaten yalnız Principal'ın kendi fonksiyonlarını çağırdığı için kod yine çalışır, ama `p1.setTeacher(...)` artık derlenmez."
          ]
        ],
        cikti: `Name: Principal 1  Age: 50
Number of Students: 100
Name of the school: School1
Name: Teacher 1  Age: 35
Number of Students: 40`
      },
      {
        id: "d5b",
        ad: "Örnek 3: Parent ve Child kurucuları",
        hoca: true,
        sy: [28, 28],
        kod: `#include <iostream>
using namespace std;

class Parent {
public:
    Parent()
    { cout << endl << "   Parent constructor"; }
};

class Child : public Parent {
public:
    Child()
    { cout << endl << "   Child constructor"; }
};

int main() {
    cout << endl << "Starting";
    Child ch;                 // create a Child object
    cout << endl << "Terminating";
    return 0;
}`,
        adimlar: [
          ["`cout << endl << \"Starting\";`", "endl başta olduğu için çıktının ilk satırı boştur."],
          [
            "`Child ch;`",
            "Child kurucusu Parent'ı yazmasa bile parametresiz Parent() kendiliğinden önce çalışır."
          ],
          [
            "`Terminating`",
            "Nesne bu satırdan sonra yok olur. Yıkıcı yazılmadığı için ekrana başka bir şey gelmez."
          ]
        ],
        degisirse: [
          [
            "Parent'ın kurucusu `Parent(int x)` olursa?",
            "Derlenmez. Child() parametresiz Parent() arar, bulamaz. Child() : Parent(5) yazmak gerekir."
          ],
          [
            "`Child ch;` yerine `Parent p;` yazılırsa?",
            "Yalnız Parent constructor yazılır. Taban nesnesi oluşurken türemiş kurucu çalışmaz."
          ]
        ],
        cikti: `
Starting
   Parent constructor
   Child constructor
Terminating`
      },
      {
        id: "d5c",
        ad: "Örnek 4: taban kurucusunu çağırmak",
        hoca: true,
        sy: [29, 30],
        kod: `#include <iostream>
#include <string>
using namespace std;

class Teacher {                       // Base class
    string name;
    int age, numOfStudents;
public:
    Teacher(const string &);          // Constructor of base
};

class Principal : public Teacher {    // Derived class
    int numOfTeachers;
public:
    Principal(const string &, int);
};

// Body of the constructor of the base class
Teacher::Teacher(const string &new_name) : name(new_name) {
    cout << "Constructor of Teacher (Base)" << endl;
}

// Body of the constructor of derived class
Principal::Principal(const string &new_name, int numOT)
    : Teacher(new_name), numOfTeachers(numOT) {
    cout << "Constructor of Principal (Derived)" << endl;
}

int main() {
    Principal p1("Ali Bilir", 20);
    return 0;
}`,
        adimlar: [
          [
            "`: Teacher(new_name), numOfTeachers(numOT)`",
            "Listede önce taban kurucusu çağrılır, sonra Principal'ın kendi değişkeni doldurulur."
          ],
          [
            "`name`",
            "private olduğu için Principal ona doğrudan yazamaz. Adı ancak Teacher'ın kurucusuna göndererek verebilir."
          ],
          [
            "Liste nerede yazılır?",
            "Bildirimde değil, gövdenin yazıldığı yerde. Sınıf içindeki satırda yalnız `Principal(const string &, int);` var."
          ]
        ],
        degisirse: [
          ["Listeden `Teacher(new_name)` silinirse?", "Derlenmez. Teacher'ın parametresiz kurucusu yok."]
        ],
        cikti: `Constructor of Teacher (Base)
Constructor of Principal (Derived)`
      },
      {
        id: "d5d",
        ad: "Örnek 5: A, B, C zinciri",
        hoca: true,
        sy: [31, 33],
        kod: `#include <iostream>
using namespace std;

class A {
private:
    int intA;
    float floA;
public:
    A(int i, float f) : intA(i), floA(f)               // initialize A
    { cout << "Constructor A" << endl; }
    void display()
    { cout << intA << ", " << floA << "; "; }
    ~A()                                               // Destructor
    { cout << endl << "Destructor A"; }
};

class B : public A {
private:
    int intB;
    float floB;
public:
    B(int i1, float f1, int i2, float f2) :
        A(i1, f1),                                     // initialize A
        intB(i2), floB(f2)                             // initialize B
    { cout << "Constructor B" << endl; }
    void display() {
        A::display();
        cout << intB << ", " << floB << "; ";
    }
    ~B()                                               // Destructor
    { cout << endl << "Destructor B"; }
};

class C : public B {
private:
    int intC;
    float floC;
public:
    C(int i1, float f1, int i2, float f2, int i3, float f3) :
        B(i1, f1, i2, f2),                             // initialize Parent
        intC(i3), floC(f3)                             // initialize Child
    { cout << "Constructor C" << endl; }
    void display() {
        B::display();
        cout << intC << ", " << floC;
    }
    ~C()                                               // Destructor
    { cout << endl << "Destructor C"; }
};

int main() {
    C c(1, 1.1, 2, 2.2, 3, 3.3);
    cout << endl << "Data in c = ";
    c.display();
    return 0;
}`,
        adimlar: [
          [
            "`C c(1, 1.1, 2, 2.2, 3, 3.3);`",
            "C ilk dört değeri B'ye, B ilk ikisini A'ya gönderir. Gövdeler A, B, C sırasıyla çalışır."
          ],
          [
            "`cout << endl << \"Data in c = \";`",
            "Constructor C zaten satırı bitirmişti. Buradaki endl araya bir boş satır koyar."
          ],
          [
            "`c.display();`",
            "C'ninki B'ninkini, B'ninki A'nınkini çağırır. Bu yüzden önce A'nın değerleri yazılır. Üçü de aynı satıradır."
          ],
          [
            "Program biterken",
            "Yıkıcılar ters sırada: C, B, A. Her birinin başında endl var, yani her biri yeni satırda yazar."
          ]
        ],
        degisirse: [
          [
            "`B::display();` yerine `A::display();` yazılırsa?",
            "B'nin değerleri atlanır: 1, 1.1; 3, 3.3 yazılır."
          ],
          [
            "C'nin listesine `A(i1, f1)` yazılırsa?",
            "Derlenmez. C'nin doğrudan tabanı B'dir, A'yı yalnız B çağırabilir."
          ],
          [
            "intA, B'nin display'inde doğrudan yazılırsa?",
            "Derlenmez, intA A'nın private üyesidir. O yüzden A::display() çağrılıyor."
          ]
        ],
        cikti: `Constructor A
Constructor B
Constructor C

Data in c = 1, 1.1; 2, 2.2; 3, 3.3
Destructor C
Destructor B
Destructor A`
      },
      {
        id: "d5e",
        ad: "Benzer: Cihaz, Telefon, AkilliTelefon",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Cihaz {
    string marka;
public:
    Cihaz(const string &m) : marka(m) { cout << "Cihaz acildi" << endl; }
    void goster() const { cout << marka; }
    ~Cihaz() { cout << "Cihaz kapandi" << endl; }
};

class Telefon : public Cihaz {
    int hat;
public:
    Telefon(const string &m, int h) : Cihaz(m), hat(h) { cout << "Telefon acildi" << endl; }
    void goster() const { Cihaz::goster(); cout << ", " << hat << " hat"; }
    ~Telefon() { cout << "Telefon kapandi" << endl; }
};

class AkilliTelefon : public Telefon {
    int uygulama;
public:
    AkilliTelefon(const string &m, int h, int u) : Telefon(m, h), uygulama(u) {
        cout << "Akilli telefon acildi" << endl;
    }
    void goster() const { Telefon::goster(); cout << ", " << uygulama << " uygulama" << endl; }
};

int main() {
    AkilliTelefon t("Ata", 2, 30);
    t.goster();
    t.Cihaz::goster();
    cout << endl;
    return 0;
}`,
        adimlar: [
          ["`AkilliTelefon t(\"Ata\", 2, 30);`", "Üç kurucu tabandan başlayarak çalışır."],
          ["`t.goster();`", "Her goster önce bir üsttekini çağırır: marka, hat, uygulama."],
          ["`t.Cihaz::goster();`", "Zincirin en üstündekini doğrudan çağırır, yalnız marka yazılır."],
          [
            "Program biterken",
            "AkilliTelefon'un yazdıran yıkıcısı yok. Önce Telefon, sonra Cihaz kapanır."
          ]
        ],
        cikti: `Cihaz acildi
Telefon acildi
Akilli telefon acildi
Ata, 2 hat, 30 uygulama
Ata
Telefon kapandi
Cihaz kapandi`
      },
      {
        id: "d5f",
        ad: "Benzer: private türetme ile Kumbara",
        kod: `#include <iostream>
using namespace std;

class Kasa {
protected:
    int para;
public:
    Kasa() { para = 0; }
    void ekle(int m) { para += m; }
    void al(int m) { para -= m; }
};

class Kumbara : private Kasa {      // al() dışarıya kapandı
public:
    void at(int m) { ekle(m); cout << m << " atildi" << endl; }
    int kir() { int t = para; para = 0; return t; }
};

int main() {
    Kumbara k;
    k.at(5);
    k.at(20);
    // k.al(5);      hata: private türetme
    cout << "Kirilinca: " << k.kir() << endl;
    cout << "Kalan: " << k.kir() << endl;
    return 0;
}`,
        adimlar: [
          [
            "`class Kumbara : private Kasa`",
            "Kasa'nın public fonksiyonları Kumbara'da private sayılır. main ekle ve al'ı çağıramaz."
          ],
          ["`ekle(m);`", "Kumbara'nın kendi fonksiyonu içeriden çağırdığı için olur."],
          ["`k.kir()` iki kez", "İlki 25 döndürür ve parayı sıfırlar, ikincisi 0 döndürür."]
        ],
        cikti: `5 atildi
20 atildi
Kirilinca: 25
Kalan: 0`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "`class B : A { };` yazıldı, türetme biçimi belirtilmedi. Hangisi geçerli olur?",
        sik: ["private türetme", "public türetme", "protected türetme", "Kod derlenmez"],
        a: "class için varsayılan private'tır. public istiyorsan açıkça yazmalısın."
      },
      {
        z: "temel",
        s: "Türemiş sınıftan bir nesne hangi değişkenleri taşır?",
        sik: [
          "Hem tabanın hem kendisinin değişkenlerini",
          "Yalnız kendi değişkenlerini",
          "Yalnız tabanın değişkenlerini",
          "Tabanın yalnız public değişkenlerini"
        ],
        a: "private olanlar da nesnenin içinde yer kaplar, türemiş sınıf onlara yalnızca doğrudan erişemez."
      },
      {
        z: "temel",
        s: "En çok kullanılan türetme biçimi hangisidir?",
        sik: ["public", "protected", "private", "virtual"],
        a: "public türetmede tabanın public fonksiyonları dışarıdan kullanılmaya devam eder."
      },
      {
        z: "temel",
        s: "Kendi başına anlamı olmayan, kullanmak için türetme yapılması zorunlu olan sınıfa ne denir?",
        sik: ["Soyut sınıf", "Somut sınıf", "Arabirim sınıf", "Taban sınıf"],
        a: "Hocanın tanımıyla: somut sınıftan türetme yapılmaz, soyut sınıftan türetmek zorunludur, arabirim sınıf ikisine de uygundur."
      },
      {
        z: "orta",
        s: "`protected` türetmede tabanın `public` üyeleri türemiş sınıfta ne olur?",
        sik: ["protected", "public", "private", "Tamamen erişilmez"],
        a: "protected türetmede public ve protected bölümlerin ikisi de protected sayılır."
      },
      {
        z: "orta",
        s: "Bu kod için hangisi doğru?",
        kod: `class A {
public:
    void f() { cout << "A"; }
};
class B : A {
public:
    void g() { f(); }
};
int main() {
    B b;
    b.g();
    b.f();
    return 0;
}`,
        x: 1,
        sik: ["`b.f();` yüzünden derlenmez", "`f();` yüzünden derlenmez", "Ekrana AA yazar", "Ekrana A yazar"],
        a: "Türetme private sayılır. g içeriden f'yi çağırabilir ama main dışarıdan çağıramaz."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    A(int x) { cout << "A" << x << " "; }
};
class B : public A {
public:
    B(int x) : A(x + 1) { cout << "B" << x << " "; }
};
class C : public B {
public:
    C(int x) : B(x * 2) { cout << "C" << x << " "; }
};
int main() {
    C c(3);
    return 0;
}`,
        c: 1,
        sik: ["A7 B6 C3", "C3 B6 A7", "A3 B3 C3", "A4 B6 C3"],
        a: "C, B'ye 3 * 2 = 6 gönderir. B, A'ya 6 + 1 = 7 gönderir. Gövdeler A'dan başlar."
      },
      {
        z: "orta",
        s: "Public bir fonksiyonun ara işlerini yapan fonksiyonlar neden `private` bölüme konur?",
        sik: [
          "Dışarıdan çağrılmalarının anlamı olmadığı için",
          "Daha hızlı çalıştıkları için",
          "Türemiş sınıf çağırabilsin diye",
          "Değer döndüremedikleri için"
        ],
        a: "Sınıfı kullanan kişi yalnız public bölüme bakar. Yardımcı fonksiyonları görmesi gerekmez."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Teacher {
protected:
    string name;
public:
    void setTeacher(const string &n) { name = n; }
    void print() const { cout << name << " "; }
};
class Principal : public Teacher {
    string school;
public:
    void setPrincipal(const string &n, const string &s) {
        setTeacher(n);
        school = s;
    }
    void print() const { Teacher::print(); cout << school << " "; }
};
int main() {
    Principal p;
    p.setPrincipal("Ayse", "Okul1");
    p.setTeacher("Can");
    p.print();
    p.Teacher::print();
    return 0;
}`,
        c: 1,
        sik: ["Can Okul1 Can", "Ayse Okul1 Can", "Ayse Okul1 Ayse", "Can Okul1 Ayse"],
        a: "setTeacher aynı nesnedeki name'i Can yapar. school değişmez."
      },
      {
        z: "lab",
        s: "Slayttaki `setPrincipal` fonksiyonunda `int not` yazıyor. Bu neden g++ ile derlenmez?",
        sik: [
          "not, C++'ta ! işaretinin yazıyla halidir, isim olamaz",
          "not Türkçe bir kelimedir",
          "Parametre isimleri bir harf olmalıdır",
          "setPrincipal en çok dört değer alabilir"
        ],
        a: "and, or, not gibi kelimeler C++'ta &&, ||, ! yerine geçer. Değişkene başka bir ad ver."
      },
      {
        z: "lab",
        s: "Örnek 5'te `C c(1, 1.1, 2, 2.2, 3, 3.3);` yazıldı. B'nin kurucusuna hangi değerler gider?",
        sik: ["1, 1.1, 2, 2.2", "2, 2.2", "1, 1.1", "2, 2.2, 3, 3.3"],
        a: "C'nin listesinde B(i1, f1, i2, f2) var. B bunların ilk ikisini A'ya gönderir, son ikisini kendine alır."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Parent {
public:
    Parent()  { cout << "P "; }
    ~Parent() { cout << "~P "; }
};
class Child : public Parent {
public:
    Child()  { cout << "C "; }
    ~Child() { cout << "~C "; }
};
int main() {
    cout << "Starting ";
    Child ch;
    cout << "Terminating ";
    return 0;
}`,
        c: 1,
        sik: [
          "Starting P C Terminating ~C ~P",
          "Starting P C ~C ~P Terminating",
          "Starting C P Terminating ~P ~C",
          "P C Starting Terminating ~C ~P"
        ],
        a: "ch, main bitince yok olur. Bu yüzden yıkıcılar Terminating'den sonra yazar."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "Modem, Serial'dan türer",
        g: "`port` türemiş sınıfa açık, dışarıya kapalı olsun. Modem, Serial'dan public türesin.",
        kod: `class Serial {
«protected»:
    int port;
public:
    void setPort(int p) { port = p; }
};

class Modem : «public» «Serial» {
public:
    void ara() { cout << "COM" << «port» << " araniyor" << endl; }
};

int main() {
    Modem m;
    m.«setPort»(3);
    m.ara();
    return 0;
}`,
        cikti: "COM3 araniyor"
      },
      {
        z: "orta",
        b: "Dışarıya kapalı türetme",
        g: "Tabanın public üyeleri Sayac'ta private olsun. Dışarıdan yalnız `bas` ve `goster` kullanılabilsin.",
        kod: `class Sayi {
protected:
    int n;
public:
    Sayi(int x) : n(x) {}
    void sifirla() { n = 0; }
};

class Sayac : «private» Sayi {
public:
    Sayac() : «Sayi»(10) {}
    void bas() { «n»++; }
    void goster() const { cout << n << endl; }
};

int main() {
    Sayac s;
    s.bas();
    s.«bas»();
    s.goster();
    return 0;
}`,
        cikti: "12"
      },
      {
        z: "lab",
        b: "Principal'ın fonksiyonları sınıf dışında",
        g: "Örnek 1'deki gibi: gövdeler dışarıda yazılıyor, tabanın işi tabana yaptırılıyor.",
        kod: `class Teacher {
protected:
    string name;
    int age;
public:
    void setTeacher(const string &n, int a) { name = n; age = a; }
    void print() const { cout << name << " " << age << endl; }
};

class Principal : public Teacher {
    string school_name;
public:
    void setPrincipal(const string &, int, const string &);
    void print() const;
};

void «Principal::»setPrincipal(const string &n, int a, const string &sch) {
    «setTeacher»(n, a);
    school_name = «sch»;
}

void Principal::print() «const» {
    «Teacher::print()»;
    cout << school_name << endl;
}

int main() {
    Principal p;
    p.setPrincipal("Elif", 50, "School1");
    p.print();
    return 0;
}`,
        cikti: `Elif 50
School1`
      },
      {
        z: "lab",
        b: "A, B, C kurucu listeleri",
        g: "Örnek 5'teki gibi her sınıf yalnız bir üstündekini çağırsın.",
        kod: `class A {
    int intA;
public:
    A(int i) : «intA(i)» { cout << "Constructor A" << endl; }
    void display() { cout << intA << "; "; }
};

class B : public A {
    int intB;
public:
    B(int i1, int i2) : «A(i1)», intB(i2) { cout << "Constructor B" << endl; }
    void display() { «A::display()»; cout << intB << "; "; }
};

class C : public B {
    int intC;
public:
    C(int i1, int i2, int i3) : «B(i1, i2)», intC(i3) { cout << "Constructor C" << endl; }
    void display() { «B::display()»; cout << intC << endl; }
};

int main() {
    C c(1, 2, 3);
    c.display();
    return 0;
}`,
        cikti: `Constructor A
Constructor B
Constructor C
1; 2; 3`
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "Kaç bayt?",
        ipucu: "int 4 bayt",
        kod: `class A {
public:
    int a;
};
class B : public A {
public:
    int b, c;
};
int main() {
    // bir int 4 bayt
    cout << sizeof(A) << endl;
    cout << sizeof(B) << endl;
    return 0;
}`,
        a: "A'da bir int var: 4. B'de tabandan gelen bir, kendinden iki int var: 12.",
        cikti: `4
12`
      },
      {
        z: "orta",
        b: "Gizli yardımcı",
        kod: `class Hesap {
private:
    int kare(int x) { return x * x; }
public:
    int hipotenusKare(int a, int b) { return kare(a) + kare(b); }
};
class Ucgen : public Hesap {
public:
    void yaz(int a, int b) {
        cout << a << " ve " << b << endl;
        cout << hipotenusKare(a, b) << endl;
    }
};
int main() {
    Ucgen u;
    u.yaz(3, 4);
    cout << u.hipotenusKare(1, 2) << endl;
    return 0;
}`,
        a: "Ucgen kare'yi çağıramaz ama onu kullanan public fonksiyonu çağırır: 9 + 16 = 25, 1 + 4 = 5.",
        cikti: `3 ve 4
25
5`
      },
      {
        z: "lab",
        b: "Blok içinde Child",
        kod: `class Parent {
public:
    Parent()  { cout << "Parent" << endl; }
    ~Parent() { cout << "~Parent" << endl; }
};
class Child : public Parent {
public:
    Child()  { cout << "Child" << endl; }
    ~Child() { cout << "~Child" << endl; }
};
int main() {
    Parent p;
    {
        Child c;
        cout << "blok" << endl;
    }
    cout << "son" << endl;
    return 0;
}`,
        a: "c süslü parantez kapanınca yok olur: ~Child, ~Parent. p ise main bitince, son yazıldıktan sonra yok olur.",
        cikti: `Parent
Parent
Child
blok
~Child
~Parent
son
~Parent`
      },
      {
        z: "lab",
        b: "Zincirde display",
        kod: `class A {
    int a;
public:
    A(int i) : a(i) {}
    void display() { cout << a << "; "; }
};
class B : public A {
    int b;
public:
    B(int i, int j) : A(j), b(i) {}
    void display() { A::display(); cout << b << "; "; }
};
class C : public B {
    int c;
public:
    C(int i, int j, int k) : B(k, i), c(j) {}
    void display() { B::display(); cout << c << endl; }
};
int main() {
    C c(1, 2, 3);
    c.display();
    c.A::display();
    return 0;
}`,
        a: "C, B'ye (3, 1) gönderir, kendine 2 alır. B, A'ya ikinci değeri yani 1'i gönderir, kendine 3 alır. Sıra: a, b, c.",
        cikti: `1; 3; 2
1;`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "Eksik kelime",
        ipucu: "Bu kod derlenmez. Düzeltilmesi gereken satıra dokun.",
        kod: `class Hayvan {
public:
    void ye() { cout << "Yiyor" << endl; }
};
class Kedi : Hayvan {
public:
    void miyavla() { cout << "Miyav" << endl; }
};
int main() {
    Kedi k;
    k.miyavla();
    k.ye();
    return 0;
}`,
        yanlis: "class Kedi : Hayvan {",
        tamir: ["class Kedi : Hayvan {", "class Kedi : public Hayvan {"],
        a: "public yazılmadığı için türetme private sayılır, main k.ye() diyemez."
      },
      {
        z: "orta",
        b: "Dışarıdan erişim",
        kod: `class Taban {
protected:
    int y;
public:
    void ayarla(int a) { y = a; }
};
class Tureyen : public Taban {
public:
    void yaz() { cout << y << endl; }
};
int main() {
    Tureyen t;
    t.y = 5;
    t.yaz();
    return 0;
}`,
        yanlis: "    t.y = 5;",
        tamir: ["    t.y = 5;", "    t.ayarla(5);"],
        a: "y protected. Tureyen'in fonksiyonları ona erişir ama main erişemez. t.ayarla(5); yazılmalı."
      },
      {
        z: "lab",
        b: "Yasak parametre adı",
        kod: `class Teacher {
protected:
    int numOfStudents;
public:
    void setTeacher(int nos) { numOfStudents = nos; }
};
class Principal : public Teacher {
    int numOfTeachers;
public:
    void setPrincipal(int nos, int not) {
        setTeacher(nos);
        numOfTeachers = 20;
        cout << numOfStudents << " " << numOfTeachers << endl;
    }
};
int main() {
    Principal p;
    p.setPrincipal(100, 20);
    return 0;
}`,
        yanlis: "    void setPrincipal(int nos, int not) {",
        tamir: ["int not)", "int numOT)"],
        a: "not, ! işaretinin yazıyla halidir, isim olamaz. Slayttaki Örnek 1'de de bu var. Parametreye numOT gibi bir ad ver."
      },
      {
        z: "lab",
        b: "Bir basamak atlamak",
        kod: `class A {
public:
    A(int i) { cout << "A" << i << endl; }
};
class B : public A {
public:
    B(int i) : A(i) { cout << "B" << endl; }
};
class C : public B {
public:
    C(int i) : A(i) { cout << "C" << endl; }
};
int main() {
    C c(1);
    return 0;
}`,
        yanlis: "    C(int i) : A(i) { cout << \"C\" << endl; }",
        tamir: ["    C(int i) : A(i)", "    C(int i) : B(i)"],
        a: "C'nin doğrudan tabanı B'dir. Listede B(i) yazılır, A'yı B çağırır."
      }
    ],
    sirala: [
      {
        z: "temel",
        b: "Parent ve Child",
        g: "Çıktı sırasıyla Starting, Parent, Child, Terminating olsun.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class Parent {
public:
    Parent() { cout << "Parent" << endl; }
};`,
          `class Child : public Parent {
public:
    Child() { cout << "Child" << endl; }
};`,
          "int main() {",
          "    cout << \"Starting\" << endl;",
          "    Child ch;",
          "    cout << \"Terminating\" << endl;",
          `    return 0;
}`
        ],
        cikti: `Starting
Parent
Child
Terminating`
      },
      {
        z: "lab",
        b: "Örnek 4'teki kurucular",
        g: "Önce sınıflar, sonra gövdeler, en sonda main. Taban her zaman türemişten önce gelsin.",
        p: [
          `#include <iostream>
#include <string>
using namespace std;`,
          `class Teacher {
    string name;
public:
    Teacher(const string &);
};`,
          `class Principal : public Teacher {
    int numOfTeachers;
public:
    Principal(const string &, int);
};`,
          `Teacher::Teacher(const string &n) : name(n) {
    cout << "Teacher (Base)" << endl;
}`,
          `Principal::Principal(const string &n, int t)
    : Teacher(n), numOfTeachers(t) {
    cout << "Principal (Derived)" << endl;
}`,
          `int main() {
    Principal p1("Ali Bilir", 20);
    return 0;
}`
        ],
        cikti: `Teacher (Base)
Principal (Derived)`
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "Serial ve Modem",
        g: [
          "`Serial` sınıfı yaz: protected `int port`. `setPort(int)` değeri versin.",
          "`Modem` sınıfını Serial'dan public türet: `ara()` ekrana `Port 2 araniyor` gibi yazsın.",
          "main'de bir Modem oluştur, portu 2 yap, `ara()` çağır."
        ],
        ipucu: "port protected olmalı ki Modem onu yazdırabilsin.",
        denet: [
          ["Serial sınıfı", /class Serial\{/],
          ["protected port", /protected:int port;/],
          ["setPort fonksiyonu", /void setPort\(int \w+\)/],
          ["Modem, Serial'dan public türemiş", /class Modem:public Serial\{/],
          ["ara() fonksiyonu", /void ara\(\)/],
          ["Portu 2 yapma", /\w+\.setPort\(2\);/],
          ["ara() çağrısı", /\w+\.ara\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Serial {
protected:
    int port;
public:
    void setPort(int p) { port = p; }
};

class Modem : public Serial {
public:
    void ara() { cout << "Port " << port << " araniyor" << endl; }
};

int main() {
    Modem m;
    m.setPort(2);
    m.ara();
    return 0;
}`,
        cikti: "Port 2 araniyor"
      },
      {
        z: "temel",
        b: "Kurucu sırasını göster",
        g: [
          "`Taban` sınıfının kurucusu `Taban kuruldu`, yıkıcısı `Taban yikildi` yazsın.",
          "`Tureyen` sınıfını public türet. Kurucusu `Tureyen kuruldu`, yıkıcısı `Tureyen yikildi` yazsın.",
          "main'de bir Tureyen nesnesi oluştur, sonra `Bitiyor` yazdır."
        ],
        ipucu: "Yıkıcı ~ ile başlar, parametre almaz: ~Taban() { ... }",
        denet: [
          ["Taban sınıfı", /class Taban\{/],
          ["Taban kurucusu ve yıkıcısı", /Taban\(\)\{[^]*~Taban\(\)\{/],
          ["Tureyen public türemiş", /class Tureyen:public Taban\{/],
          ["Tureyen yıkıcısı", /~Tureyen\(\)\{/],
          ["main'de nesne", /Tureyen \w+;/],
          ["Bitiyor yazısı nesneden sonra", /Tureyen \w+;cout<<"Bitiyor/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Taban {
public:
    Taban() { cout << "Taban kuruldu" << endl; }
    ~Taban() { cout << "Taban yikildi" << endl; }
};

class Tureyen : public Taban {
public:
    Tureyen() { cout << "Tureyen kuruldu" << endl; }
    ~Tureyen() { cout << "Tureyen yikildi" << endl; }
};

int main() {
    Tureyen t;
    cout << "Bitiyor" << endl;
    return 0;
}`,
        cikti: `Taban kuruldu
Tureyen kuruldu
Bitiyor
Tureyen yikildi
Taban yikildi`
      },
      {
        z: "orta",
        b: "Private türetme: Bilet ve OgrenciBilet",
        g: [
          "`Bilet`: protected `int fiyat`. Kurucusu fiyatı alsın. `degistir(int)` fiyatı değiştirsin.",
          "`OgrenciBilet`, Bilet'ten `private` türesin. Kurucusu fiyatı alıp yarısını tabana göndersin.",
          "`goster()` ekrana `Fiyat: 50` gibi yazsın. main'de 100 ile dene. `degistir` dışarıdan çağrılamasın."
        ],
        ipucu: "Kurucu listesinde işlem yapabilirsin: OgrenciBilet(int f) : Bilet(f / 2) {}",
        denet: [
          ["Bilet sınıfı", /class Bilet\{/],
          ["protected fiyat", /protected:int fiyat;/],
          ["Bilet kurucusu değer alıyor", /Bilet\(int \w+\)/],
          ["degistir fonksiyonu", /void degistir\(int \w+\)/],
          ["private türetme", /class OgrenciBilet:(private )?Bilet\{/],
          ["Tabana yarısı gidiyor", /:Bilet\(\w+\/2\)/],
          ["goster() fonksiyonu", /void goster\(\)/],
          ["main'de 100 ile nesne", /OgrenciBilet \w+\(100\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Bilet {
protected:
    int fiyat;
public:
    Bilet(int f) { fiyat = f; }
    void degistir(int f) { fiyat = f; }
};

class OgrenciBilet : private Bilet {
public:
    OgrenciBilet(int f) : Bilet(f / 2) {}
    void goster() { cout << "Fiyat: " << fiyat << endl; }
};

int main() {
    OgrenciBilet b(100);
    b.goster();
    return 0;
}`,
        cikti: "Fiyat: 50"
      },
      {
        z: "lab",
        b: "Üç katlı zincir",
        g: [
          "Örnek 5'e benzer üç sınıf yaz: `Yapi` (private `int kat`), ondan `Ev` (private `int oda`), ondan `Villa` (private `int havuz`).",
          "Kurucular listede yalnız bir üstündekini çağırsın ve `Yapi`, `Ev`, `Villa` yazsın.",
          "Her sınıfta `goster()` olsun, önce bir üsttekinin goster'ini çağırsın. Villa v(2, 5, 1) için son satır `2 5 1` olsun."
        ],
        ipucu: "Villa(int k, int o, int h) : Ev(k, o), havuz(h) { ... }   Üyeler private olduğu için değerleri goster'ler zinciriyle yazdır.",
        denet: [
          ["Yapi sınıfı", /class Yapi\{/],
          ["Ev, Yapi'dan türemiş", /class Ev:public Yapi\{/],
          ["Villa, Ev'den türemiş", /class Villa:public Ev\{/],
          ["Ev'in listesinde Yapi çağrısı", /Ev\(int \w+,int \w+\):Yapi\(\w+\)/],
          ["Villa'nın listesinde Ev çağrısı", /Villa\(int \w+,int \w+,int \w+\):Ev\(\w+,\w+\)/],
          ["Ev'in goster'i Yapi'yı çağırıyor", /Yapi::goster\(\);/],
          ["Villa'nın goster'i Ev'i çağırıyor", /Ev::goster\(\);/],
          ["main'de 2, 5, 1", /Villa \w+\(2,5,1\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Yapi {
    int kat;
public:
    Yapi(int k) : kat(k) { cout << "Yapi" << endl; }
    void goster() { cout << kat << " "; }
};

class Ev : public Yapi {
    int oda;
public:
    Ev(int k, int o) : Yapi(k), oda(o) { cout << "Ev" << endl; }
    void goster() { Yapi::goster(); cout << oda << " "; }
};

class Villa : public Ev {
    int havuz;
public:
    Villa(int k, int o, int h) : Ev(k, o), havuz(h) { cout << "Villa" << endl; }
    void goster() { Ev::goster(); cout << havuz << endl; }
};

int main() {
    Villa v(2, 5, 1);
    v.goster();
    return 0;
}`,
        cikti: `Yapi
Ev
Villa
2 5 1`
      }
    ]
  },
  {
    no: "d6",
    ad: "Ders 6",
    pdf: "ders-pdf/nesne-ders6.pdf",
    sayfa: 29,
    konu: "Bilinirlik alanı, using, çoklu türetme",
    ozet: "Aynı isimler, erişimi yeniden açma, atama operatörü, iki tabanlı sınıf, sanal taban sınıf",
    notlar: [
      {
        b: "Bilinirlik alanı (scope)",
        sy: [2, 6],
        p: [
          "Bilinirlik alanı, bir ismin tanındığı program parçasıdır. Aynı isim iç içe iki alanda varsa dar alandaki kullanılır, geniş alandakini maskeler.",
          "Kalıtımda dar alan türemiş sınıftır. Çünkü tabandaki isim iki sınıfta da geçerlidir, yani alanı daha geniştir.",
          "Tabanın kendi fonksiyonu ise her zaman tabandaki değişkeni kullanır. Taban, türemiş sınıftan habersizdir."
        ],
        not: "6. slaydın ilk paragrafının sonunda Base yazıyor, cümlenin anlamına göre Der olmalı: Base'in display'indeki b, Der'in b'si olamaz.",
        kod: `class Base {
protected:
    int b;
public:
    Base() : b(0) {}
    void tabandan() const { cout << b << endl; }    // Base'in b'si
};

class Der : public Base {
    int b;                                          // Base::b maskelendi
public:
    Der() : b(1) {}
    void turemisten() const { cout << b << endl; }  // Der'in b'si
};

int main() {
    Der d;
    d.turemisten();
    d.tabandan();
    return 0;
}`,
        cikti: `1
0`
      },
      {
        b: "Maskelenen isme :: ile ulaşmak",
        sy: [7, 10],
        p: [
          "Sınıfın içinde `Base::b` ya da `Base::display();` yazarsın.",
          "Dışarıdan da olur: `d.Base::display();` ve işaretçiyle `p->Base::display();`"
        ],
        kod: `class Base {
protected:
    int b;
public:
    Base() : b(0) {}
    void display() const { cout << "Base " << b << endl; }
};

class Der : public Base {
    int b;
public:
    Der() : b(1) {}
    void set(int x, int y) { b = x; Base::b = y; }
    void display() const { cout << "Der " << b << endl; }
};

int main() {
    Der d, *p = &d;
    d.set(7, 9);
    d.display();
    p->Base::display();
    return 0;
}`,
        cikti: `Der 7
Base 9`
      },
      {
        b: "Önce isim aranır, sonra erişime bakılır",
        sy: [11, 12],
        p: [
          "Derleyici ismi türemiş sınıfta bulursa aramayı bitirir. Sonra o üyeye erişim izni var mı diye bakar.",
          "İzin yoksa hata verir, geri dönüp tabandaki aynı isme bakmaz. Tabandaki public olsa bile."
        ],
        kod: `class Base {
public:
    int x;
};

class Der : public Base {
    int x;             // private
};

int main() {
    Der d;
    // d.x = 0;        hata: Der::x bulundu ama private
    d.Base::x = 0;     // olur
    cout << d.Base::x << endl;
    return 0;
}`,
        cikti: "0"
      },
      {
        b: "using ile maskeyi kaldırmak",
        sy: [13, 16],
        p: [
          "Türemiş sınıfta aynı isimde fonksiyon yazınca tabandakiler gizlenir. Türemiş sınıfın içine `using Base::foo;` yazarsan tabandaki de görünür ve ikisi birlikte aşırı yüklenir.",
          "İkisinin parametreleri de aynıysa türemiş sınıftaki çağrılır."
        ],
        kod: `class Base {
public:
    void foo() { cout << "Base::foo()" << endl; }
};

class Der : public Base {
public:
    using Base::foo;       // sonunda parantez yok
    void foo(int) { cout << "Der::foo(int)" << endl; }
};

int main() {
    Der d;
    d.foo();       // using olmasa derlenmezdi
    d.foo(25);
    return 0;
}`,
        cikti: `Base::foo()
Der::foo(int)`
      },
      {
        b: "Erişimi yeniden açmak",
        sy: [17, 18],
        p: [
          "Private türetmede tabanın bütün public üyeleri türemiş sınıfta private olur.",
          "Birini tekrar dışarıya açmak için türemiş sınıfın public bölümüne `using Base::f;` yaz. Yazmadıkların kapalı kalır."
        ],
        kod: `class Base {
public:
    int i;
    void f() { cout << "f" << endl; }
};

class Derived : private Base {
public:
    using Base::f;     // f yeniden public
};

int main() {
    Derived d;
    d.f();             // olur
    // d.i = 0;        hata: i hâlâ private
    return 0;
}`,
        cikti: "f"
      },
      {
        b: "Atama operatörü miras kalmaz",
        sy: [19, 21],
        p: [
          "Tabanın atama operatörü türemiş sınıfın atama operatörü yerine geçmez. Türemiş sınıfın kendi verileri de kopyalanmalıdır.",
          "Birinci yol: tabanın verilerini de elle kopyalarsın. Bunun için onların protected olması gerekir.",
          "En iyi yol: ilk satırda `String::operator=(in_object);` ile taban işini tabana yaptırırsın, sonra kendi verilerini kopyalarsın."
        ],
        not: "Tam programı 16 Aralık labında var: 1. Hafta, String ve String2."
      },
      {
        b: "Çoklu türetme",
        sy: [22, 24],
        p: [
          "Bir sınıfın birden fazla tabanı olabilir: `class C : public A, public B { };`",
          "Kurucular bildirimdeki sırayla çalışır: A, B, C. Yıkıcılar tersine: C, B, A.",
          "İki tabanda da aynı isim varsa hangisini istediğini `d.Base1::fa2(1)` diye belirtirsin. Parametrelerin farklı olması yetmez."
        ],
        kod: `class A {
public:
    A()  { cout << "A "; }
    ~A() { cout << "~A "; }
};
class B {
public:
    B()  { cout << "B "; }
    ~B() { cout << "~B "; }
};
class C : public A, public B {
public:
    C()  { cout << "C "; }
    ~C() { cout << "~C "; }
};

int main() {
    C c;
    return 0;
}`,
        cikti: "A B C ~C ~B ~A"
      },
      {
        b: "Tekrarlı taban sınıf",
        sy: [25, 28],
        p: [
          "Mother ve Father, Gparent'tan türüyor. Child ikisinden türüyor. O zaman Child nesnesinin içinde iki ayrı Gparent parçası olur: biri Mother'dan, biri Father'dan.",
          "Child içinde düz `gdata` yazarsan derleyici hangisi olduğunu bilemez ve ambiguous (belirsiz) hatası verir."
        ],
        kod: `class Gparent {
protected:
    int gdata;
};
class Mother : public Gparent { };
class Father : public Gparent { };

class Child : public Mother, public Father {
public:
    void Cfunc() {
        // int temp = gdata;     hata: ambiguous
        Mother::gdata = 1;       // Mother'dan gelen
        Father::gdata = 2;       // Father'dan gelen
        cout << Mother::gdata << " " << Father::gdata << endl;
    }
};

int main() {
    Child c;
    c.Cfunc();
    return 0;
}`,
        cikti: "1 2"
      },
      {
        b: "Sanal taban sınıf",
        sy: [29, 29],
        p: [
          "Mother ve Father türetilirken `virtual public Gparent` yazılırsa Child'ın içinde tek bir Gparent parçası kalır. Belirsizlik ortadan kalkar.",
          "`virtual` kelimesi Child'a değil, ortadaki iki sınıfa yazılır."
        ],
        kod: `class Gparent {
protected:
    int gdata;
public:
    Gparent() : gdata(5) { cout << "Gparent" << endl; }
};
class Mother : virtual public Gparent { };
class Father : virtual public Gparent { };

class Child : public Mother, public Father {
public:
    void Cfunc() {
        int temp = gdata;      // artık tek gdata var
        cout << temp << endl;
    }
};

int main() {
    Child c;       // Gparent bir kez kurulur
    c.Cfunc();
    return 0;
}`,
        cikti: `Gparent
5`
      }
    ],
    lab: [
      {
        id: "d6a",
        ad: "Base ve Der: beş display çağrısı",
        hoca: true,
        sy: [4, 10],
        uyari: "Slaytlara dağılmış parçalar tek programda birleştirildi. main'de açıklama satırlarındaki numaralar 10. slayttakiyle aynı.",
        kod: `#include <iostream>

class Base {
protected:
    int b;
public:
    Base() : b(0) {}
    void display() const;
};

void Base::display() const {
    std::cout << "b = " << b << std::endl;
}

class Der : public Base {
    int b;
public:
    Der() : b(1) {}
    void set(int);
    void display() const;
    void func() const;
};

void Der::set(int val) {
    b = val;          // Der::b = val;
}

void Der::display() const {
    std::cout << "b = " << b << std::endl;
}

void Der::func() const {
    display();
}

int main() {
    Der der_object, *der_ptr;
    der_object.display();         //1
    der_object.Base::display();   //2
    der_ptr = &der_object;
    der_ptr->display();           //3
    der_ptr->Base::display();     //4
    Base base_object;
    base_object.display();        //5
    return 0;
}`,
        adimlar: [
          ["`der_object.display(); //1`", "Der'in display'i, Der'in b'si: 1."],
          ["`der_object.Base::display(); //2`", "Aynı nesnenin içindeki Base parçasının b'si: 0."],
          ["`der_ptr->display(); //3`", "İşaretçiyle de kural aynı: 1."],
          ["`der_ptr->Base::display(); //4`", "Yine Base'inki: 0."],
          ["`base_object.display(); //5`", "Bu bir Base nesnesi, türemiş sınıftan haberi yok: 0."]
        ],
        degisirse: [
          [
            "Çağrılardan önce `der_object.set(5);` yazılırsa?",
            "Der'in b'si 5 olur. 1 ve 3 numaralı çağrılar 5, 2 ve 4 numaralılar yine 0 yazar."
          ],
          [
            "Der'deki `int b;` ve kurucusundaki `: b(1)` silinirse?",
            "Tek b kalır, o da Base'inki. Beş çağrı da 0 yazar."
          ],
          ["func içinde `Base::display();` yazılırsa?", "`der_object.func();` 1 yerine 0 yazar."]
        ],
        cikti: `b = 1
b = 0
b = 1
b = 0
b = 0`
      },
      {
        id: "d6b",
        ad: "using Base::foo",
        hoca: true,
        sy: [14, 16],
        kod: `#include <iostream>

class Base {
public:
    void foo() { std::cout << "Base::foo()" << std::endl; }
};

class Der : public Base {
public:
    using Base::foo;
    void foo(int) { std::cout << "Der::foo(int)" << std::endl; }
};

int main() {
    Der der_object;
    der_object.foo();
    der_object.foo(25);
    return 0;
}`,
        adimlar: [
          ["`using Base::foo;`", "Base'in foo'su Der'in içinde de görünür olur."],
          ["`der_object.foo();`", "Değer yok, iki adaydan Base::foo() uyar."],
          ["`der_object.foo(25);`", "Bir int var, Der::foo(int) uyar."]
        ],
        degisirse: [
          [
            "`using Base::foo;` silinirse?",
            "`der_object.foo();` derlenmez. Der'deki foo(int), Base'deki foo()'yu maskeler."
          ],
          [
            "Der'deki fonksiyon `foo(int)` yerine `foo()` olursa?",
            "16. slayttaki durum: imzalar aynı, Der::foo() çağrılır. `foo(25)` ise derlenmez."
          ]
        ],
        cikti: `Base::foo()
Der::foo(int)`
      },
      {
        id: "d6c",
        ad: "Private türetmede f'yi yeniden açmak",
        hoca: true,
        sy: [18, 18],
        uyari: "Slayttaki d.i=0; satırı bilerek hatalı, kod çalışsın diye açıklama satırı yapıldı. f'nin gövdesi slaytta yok, buraya eklendi.",
        kod: `#include <iostream>
using namespace std;

class Base {
private:
    int k;
public:
    int i;
    void f() { cout << "f of Base" << endl; }
};

class Derived : private Base {   // All members of Base are private now
    int m;
public:
    using Base::f;               // f() is public again, i is still private
    void fb1() { i = 7; cout << "i = " << i << endl; }
};

int main() {
    Base b;
    Derived d;
    b.i = 5;      // OK public in Base
    // d.i = 0;   // ERROR private inheritance
    b.f();        // OK
    d.f();        // OK
    d.fb1();
    return 0;
}`,
        adimlar: [
          ["`b.i = 5;`", "b bir Base nesnesi, i orada public."],
          ["`// d.i = 0;`", "Private türetme yüzünden i, Derived'da private."],
          ["`d.f();`", "using sayesinde yeniden public."],
          ["`d.fb1();`", "Derived'ın kendi fonksiyonu i'ye içeriden erişir."]
        ],
        degisirse: [
          [
            "`private Base` yerine `public Base` yazılırsa?",
            "d.i = 0; de derlenir, using satırına gerek kalmaz."
          ],
          [
            "fb1 içinde `k = 1;` yazılırsa?",
            "Derlenmez. k, Base'in private üyesi; hiçbir türetme biçimi onu açmaz."
          ]
        ],
        cikti: `f of Base
f of Base
i = 7`
      },
      {
        id: "d6d",
        ad: "Çoklu türetme: Base1, Base2, Deriv",
        hoca: true,
        sy: [24, 24],
        uyari: "24. slaytta fonksiyonların yalnız bildirimi var. Hangisinin çalıştığı görünsün diye gövdeleri buraya eklendi, char* yerine const char* yazıldı.",
        kod: `#include <iostream>
using namespace std;

class Base1 {
public:
    int a;
    void fa1() { cout << "Base1::fa1" << endl; }
    const char *fa2(int) { return "Base1::fa2"; }
};

class Base2 {
public:
    int a;
    const char *fa2(int, const char *) { return "Base2::fa2"; }
    int fc() { cout << "Base2::fc" << endl; return 8; }
};

class Deriv : public Base1, public Base2 {
public:
    int a;
    float fa1(float x) { cout << "Deriv::fa1" << endl; return x; }
    int fb1(int x) { return x; }
};

int main() {
    Deriv d;
    d.a = 4;                       // Deriv::a
    float y = d.fa1(3.14);         // Deriv::fa1
    int i = d.fc();                // Base2::fc
    // const char *c = d.fa2(1);   // is not valid
    const char *c = d.Base1::fa2(1);
    cout << c << endl;
    c = d.Base2::fa2(1, "Hello");
    cout << c << endl;
    cout << d.a << " " << y << " " << i << endl;
    return 0;
}`,
        adimlar: [
          ["`d.a = 4;`", "Üç ayrı a var. Dar alan kuralına göre Deriv'inki."],
          ["`d.fc();`", "fc yalnız Base2'de var, belirsizlik yok."],
          [
            "`d.fa2(1)`",
            "İki tabanda da fa2 var. Derleyici önce isme bakar, parametre sayısına göre seçmez; hata verir."
          ],
          ["`d.Base1::fa2(1)`", "Hangi tabanı istediğin yazılınca sorun kalmaz."]
        ],
        degisirse: [
          [
            "Deriv'deki `int a;` silinirse?",
            "`d.a = 4;` derlenmez. Base1::a mı Base2::a mı belli değildir."
          ],
          [
            "Deriv'e `using Base1::fa2; using Base2::fa2;` eklenirse?",
            "d.fa2(1) derlenir. İki fa2 Deriv'de birlikte aşırı yüklenir."
          ]
        ],
        cikti: `Deriv::fa1
Base2::fc
Base1::fa2
Base2::fa2
4 3.14 8`
      },
      {
        id: "d6e",
        ad: "Benzer: Kamera ve Telefon iki tabanlı",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Kamera {
public:
    Kamera() { cout << "Kamera hazir" << endl; }
    void ac() { cout << "Lens acildi" << endl; }
    void cek() { cout << "Foto cekildi" << endl; }
    ~Kamera() { cout << "Kamera kapandi" << endl; }
};

class Telefon {
public:
    Telefon() { cout << "Telefon hazir" << endl; }
    void ac() { cout << "Cagri acildi" << endl; }
    ~Telefon() { cout << "Telefon kapandi" << endl; }
};

class KameraliTelefon : public Telefon, public Kamera {
public:
    KameraliTelefon() { cout << "Ikisi birlikte" << endl; }
    using Telefon::ac;        // düz ac() telefonunki olsun
};

int main() {
    KameraliTelefon k;
    k.ac();
    k.Kamera::ac();
    k.cek();
    return 0;
}`,
        adimlar: [
          [
            "`: public Telefon, public Kamera`",
            "Sıra burada belirlenir: önce Telefon, sonra Kamera kurulur."
          ],
          [
            "`using Telefon::ac;`",
            "ac iki tabanda da var. Bu satır düz ac() yazınca Telefon'unkinin çağrılmasını sağlar."
          ],
          ["`k.Kamera::ac();`", "Öbürünü istersen adını yazarsın."],
          ["Program biterken", "Kurulmanın tersi: Kamera, sonra Telefon."]
        ],
        cikti: `Telefon hazir
Kamera hazir
Ikisi birlikte
Cagri acildi
Lens acildi
Foto cekildi
Kamera kapandi
Telefon kapandi`
      },
      {
        id: "d6f",
        ad: "Benzer: sanal tabanla elmas",
        kod: `#include <iostream>
using namespace std;

class Canli {
protected:
    int yas;
public:
    Canli() : yas(1) { cout << "Canli" << endl; }
    void buyu() { yas++; }
};

class Yuzen : virtual public Canli {
public:
    Yuzen() { cout << "Yuzen" << endl; }
    void yuz() { buyu(); cout << "Yuzdu" << endl; }
};

class Ucan : virtual public Canli {
public:
    Ucan() { cout << "Ucan" << endl; }
    void uc() { buyu(); cout << "Uctu" << endl; }
};

class Ordek : public Yuzen, public Ucan {
public:
    Ordek() { cout << "Ordek" << endl; }
    void yaz() { cout << "Yas: " << yas << endl; }
};

int main() {
    Ordek o;
    o.yuz();
    o.uc();
    o.yaz();
    return 0;
}`,
        adimlar: [
          ["`Ordek o;`", "virtual sayesinde Canli bir kez kurulur. Sonra Yuzen, Ucan, Ordek."],
          ["`o.yuz(); o.uc();`", "İkisi de aynı tek yas'ı artırır: 1, 2, 3."],
          ["`yas`", "Tek kopya olduğu için Ordek içinde düz yazılabilir."]
        ],
        degisirse: [
          [
            "İki `virtual` kelimesi de silinirse?",
            "yaz() derlenmez, yas belirsiz olur. O satır düzeltilse bile iki ayrı yas olurdu ve her biri 2'de kalırdı."
          ]
        ],
        cikti: `Canli
Yuzen
Ucan
Ordek
Yuzdu
Uctu
Yas: 3`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "Tabanda da türemiş sınıfta da `b` var. Türemiş sınıfın fonksiyonunda düz `b` yazarsan hangisi kullanılır?",
        sik: ["Türemiş sınıftaki", "Tabandaki", "İkisi birden", "Kod derlenmez"],
        a: "Türemiş sınıfın bilinirlik alanı daha dardır, tabandaki ismi maskeler."
      },
      {
        z: "temel",
        s: "Türemiş sınıfın içinden maskelenmiş taban fonksiyonunu nasıl çağırırsın?",
        sik: ["`Base::display();`", "`Base.display();`", "`display(Base);`", "`using display;`"],
        a: "Çözünürlük işleci :: hangi sınıftaki ismi istediğini söyler."
      },
      {
        z: "temel",
        s: "Çoklu türetme ne demektir?",
        sik: [
          "Bir sınıfın birden fazla taban sınıfı olması",
          "Bir tabandan birden fazla sınıf türemesi",
          "Bir sınıftan birden fazla nesne oluşturulması",
          "Bir sınıfta birden fazla kurucu olması"
        ],
        a: "class C : public A, public B { }; yazınca C'nin iki tabanı olur."
      },
      {
        z: "temel",
        s: "`class C : public A, public B { };` için kurucular hangi sırayla çalışır?",
        sik: ["A, B, C", "C, B, A", "B, A, C", "C, A, B"],
        a: "Tabanlar bildirimde yazıldıkları sırayla, en son sınıfın kendisi. Yıkıcılar C, B, A."
      },
      {
        z: "orta",
        s: "Bu kod için hangisi doğru?",
        kod: `class Base {
public:
    int x;
};
class Der : public Base {
    int x;
};
int main() {
    Der d;
    d.x = 0;
    cout << d.x;
    return 0;
}`,
        x: 1,
        sik: [
          "Derlenmez, bulunan Der::x private",
          "Ekrana 0 yazar, Base::x kullanılır",
          "Ekrana 0 yazar, Der::x kullanılır",
          "Derlenmez, iki x aynı anda olamaz"
        ],
        a: "Önce isim aranır, Der'de bulununca arama biter. Sonra erişim denetlenir ve private olduğu için hata çıkar."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class Base {
public:
    void foo() { cout << "B "; }
    void foo(int) { cout << "Bi "; }
};
class Der : public Base {
public:
    using Base::foo;
    void foo() { cout << "D "; }
};
int main() {
    Der d;
    d.foo();
    d.foo(5);
    d.Base::foo();
    return 0;
}`,
        c: 1,
        sik: ["D Bi B", "B Bi B", "D D B", "D Bi D"],
        a: "foo() iki yerde de var, imza aynı olunca Der'deki seçilir. foo(int) yalnız Base'de, using sayesinde görünür."
      },
      {
        z: "orta",
        s: "Private türetmede tabanın yalnız `f` fonksiyonunu dışarıya açmak için ne yazılır?",
        sik: [
          "Türemiş sınıfın public bölümüne `using Base::f;`",
          "Türemiş sınıfın private bölümüne `using Base::f;`",
          "Tabanın public bölümüne `using Der::f;`",
          "main içine `using Base::f;`"
        ],
        a: "using satırı hangi bölümdeyse isim o bölümün erişimini alır. Sonunda parantez olmaz."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class A {
public:
    A() { cout << "A "; }
};
class B {
public:
    B() { cout << "B "; }
};
class C : public B, public A {
public:
    C() : A(), B() { cout << "C "; }
};
int main() {
    C c;
    return 0;
}`,
        c: 1,
        sik: ["B A C", "A B C", "C A B", "C B A"],
        a: "Sırayı kurucu listesi değil, class satırı belirler. Orada önce B yazıyor."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Base {
protected:
    int b;
public:
    Base() : b(0) {}
    void display() const { cout << b << " "; }
};
class Der : public Base {
    int b;
public:
    Der() : b(1) {}
    void set(int x, int y) { b = x; Base::b = y; }
    void display() const { cout << b << " "; }
};
int main() {
    Der d, *p = &d;
    d.set(3, 4);
    d.display();
    p->Base::display();
    Base t;
    t.display();
    return 0;
}`,
        c: 1,
        sik: ["3 4 0", "4 3 0", "3 0 0", "3 4 1"],
        a: "set, Der'in b'sini 3, Base'in b'sini 4 yapar. t ayrı bir nesnedir, onun b'si 0."
      },
      {
        z: "lab",
        s: "Bu kod için hangisi doğru?",
        kod: `class Gparent {
protected:
    int gdata;
};
class Mother : public Gparent { };
class Father : public Gparent { };
class Child : public Mother, public Father {
public:
    void Cfunc() { gdata = 5; cout << gdata; }
};
int main() {
    Child c;
    c.Cfunc();
    return 0;
}`,
        x: 1,
        sik: [
          "Derlenmez, gdata belirsizdir (ambiguous)",
          "Derlenmez, gdata private'tır",
          "Ekrana 5 yazar",
          "Ekrana 55 yazar"
        ],
        a: "Child'da iki gdata var: Mother'dan ve Father'dan gelen. Çözüm: virtual public Gparent."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Gparent {
public:
    Gparent() { cout << "G "; }
};
class Mother : public Gparent {
public:
    Mother() { cout << "M "; }
};
class Father : public Gparent {
public:
    Father() { cout << "F "; }
};
class Child : public Mother, public Father {
public:
    Child() { cout << "C "; }
};
int main() {
    Child c;
    return 0;
}`,
        c: 1,
        sik: ["G M G F C", "G M F C", "G G M F C", "M F G C"],
        a: "virtual yok, iki Gparent parçası var. Mother kurulurken kendi Gparent'ı, Father kurulurken kendi Gparent'ı kurulur."
      },
      {
        z: "lab",
        s: "String2'nin atama operatöründe `String::operator=(in_object);` çağırmak neden elle kopyalamaktan iyidir?",
        sik: [
          "Taban kodu tekrar yazılmaz, tabanın verileri private olsa bile çalışır",
          "Program daha az bellek kullanır",
          "String2'nin verileri de kendiliğinden kopyalanır",
          "Yıkıcı yazmaya gerek kalmaz"
        ],
        a: "Elle kopyalamak için size ve contents protected olmalıdır. String2'nin kendi verilerini yine sen kopyalarsın."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "Tabandakini çağır",
        g: "`ikisi` önce Der'in, sonra Base'in display'ini çağırsın.",
        kod: `class Base {
public:
    void display() { cout << "Base" << endl; }
};

class Der : public Base {
public:
    void display() { cout << "Der" << endl; }
    void ikisi() {
        «display»();
        «Base::»display();
    }
};

int main() {
    Der d;
    d.ikisi();
    d.«Base::display»();
    return 0;
}`,
        cikti: `Der
Base
Base`
      },
      {
        z: "orta",
        b: "using ile iki iş",
        g: "`topla` için tabandaki sürüm de görünsün. `Gizli` private türesin ama `selam` dışarıya açık kalsın.",
        kod: `class Hesap {
public:
    int topla(int a, int b) { return a + b; }
    void selam() { cout << "Selam" << endl; }
};

class Genis : public Hesap {
public:
    «using» «Hesap::topla»;
    int topla(int a, int b, int c) { return a + b + c; }
};

class Gizli : «private» Hesap {
public:
    using «Hesap::selam»;
};

int main() {
    Genis g;
    cout << g.topla(1, 2) << " " << g.topla(1, 2, 3) << endl;
    Gizli z;
    z.selam();
    return 0;
}`,
        cikti: `3 6
Selam`
      },
      {
        z: "lab",
        b: "İki tabanlı sınıf",
        g: "Deriv önce Base1'den, sonra Base2'den public türesin. fa2'lerin hangisi olduğunu belirt.",
        kod: `class Base1 {
public:
    Base1() { cout << "Base1" << endl; }
    void fa2(int x) { cout << "1: " << x << endl; }
};

class Base2 {
public:
    Base2() { cout << "Base2" << endl; }
    void fa2(int x, int y) { cout << "2: " << x + y << endl; }
};

class Deriv : «public Base1», «public Base2» {
public:
    Deriv() { cout << "Deriv" << endl; }
};

int main() {
    Deriv d;
    d.«Base1::»fa2(1);
    d.«Base2::»fa2(1, 5);
    return 0;
}`,
        cikti: `Base1
Base2
Deriv
1: 1
2: 6`
      },
      {
        z: "lab",
        b: "Tek Gparent",
        g: "Child'ın içinde tek bir Gparent kalsın.",
        kod: `class Gparent {
protected:
    int gdata;
public:
    Gparent() { gdata = 10; cout << "Gparent" << endl; }
};

class Mother : «virtual public|public virtual» Gparent { };
class Father : «virtual public|public virtual» Gparent { };

class Child : public «Mother», public «Father» {
public:
    void Cfunc() {
        int temp = «gdata»;
        cout << temp << endl;
    }
};

int main() {
    Child c;
    c.Cfunc();
    return 0;
}`,
        cikti: `Gparent
10`
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "İç içe alanlar",
        kod: `int x = 1;
class A {
public:
    int x;
    A() { x = 2; }
    void f() {
        int x = 3;
        cout << x << endl;
        cout << A::x << endl;
        cout << ::x << endl;
    }
};
int main() {
    A a;
    a.f();
    return 0;
}`,
        a: "En dar alan fonksiyonun içi: 3. A::x sınıfınki: 2. Başında isim olmayan ::x en dıştaki: 1.",
        cikti: `3
2
1`
      },
      {
        z: "orta",
        b: "Kim kimin b'sini görür?",
        kod: `class Base {
protected:
    int b;
public:
    Base() : b(0) {}
    void artir() { b++; }
    void yaz() { cout << "Base " << b << endl; }
};
class Der : public Base {
    int b;
public:
    Der() : b(10) {}
    void yaz() { cout << "Der " << b << endl; }
};
int main() {
    Der d;
    d.artir();
    d.artir();
    d.yaz();
    d.Base::yaz();
    return 0;
}`,
        a: "artir Base'de yazıldığı için Base'in b'sini artırır: 2. Der'in b'si 10 kalır.",
        cikti: `Der 10
Base 2`
      },
      {
        z: "lab",
        b: "İki taban, bir nesne",
        kod: `class A {
public:
    A()  { cout << "A" << endl; }
    ~A() { cout << "~A" << endl; }
};
class B {
public:
    B(int n) { cout << "B" << n << endl; }
    ~B()     { cout << "~B" << endl; }
};
class C : public B, public A {
public:
    C() : B(4) { cout << "C" << endl; }
};
int main() {
    C c;
    cout << "--" << endl;
    return 0;
}`,
        a: "class satırında önce B var: B4, A, C. Yıkıcılar tersine: C'ninki yazmaz, sonra ~A, en son ~B.",
        cikti: `B4
A
C
--
~A
~B`
      },
      {
        z: "lab",
        b: "Sanal taban",
        kod: `class G {
protected:
    int g;
public:
    G() : g(1) { cout << "G" << endl; }
};
class M : virtual public G {
public:
    void m() { g += 10; }
};
class F : virtual public G {
public:
    void f() { g *= 2; }
};
class Ch : public M, public F {
public:
    void yaz() { cout << g << endl; }
};
int main() {
    Ch c;
    c.m();
    c.f();
    c.yaz();
    return 0;
}`,
        a: "Tek G var, bir kez kurulur. m ve f aynı g'yi değiştirir: (1 + 10) * 2 = 22.",
        cikti: `G
22`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "Kapalı kalan üye",
        kod: `class Base {
public:
    int i;
    void f() { cout << "f" << endl; }
};
class Derived : private Base {
public:
    using Base::f;
};
int main() {
    Base b;
    Derived d;
    b.i = 5;
    d.i = 0;
    d.f();
    return 0;
}`,
        yanlis: "    d.i = 0;",
        tamir: ["    using Base::f;", "    using Base::f; using Base::i;"],
        a: "Private türetmede i kapandı, yalnız f yeniden açıldı. d.i için using Base::i; de gerekir."
      },
      {
        z: "orta",
        b: "using satırı",
        kod: `class Base {
public:
    void foo() { cout << "Base" << endl; }
};
class Der : public Base {
public:
    using Base::foo();
    void foo(int) { cout << "Der" << endl; }
};
int main() {
    Der d;
    d.foo();
    d.foo(1);
    return 0;
}`,
        yanlis: "    using Base::foo();",
        tamir: ["    using Base::foo();", "    using Base::foo;"],
        a: "using yalnız ismi alır, parantez yazılmaz: using Base::foo;"
      },
      {
        z: "lab",
        b: "Hangi fa2?",
        kod: `class Base1 {
public:
    void fa2(int x) { cout << x << endl; }
};
class Base2 {
public:
    void fa2(int x, int y) { cout << x + y << endl; }
};
class Deriv : public Base1, public Base2 {
};
int main() {
    Deriv d;
    d.Base2::fa2(1, 2);
    d.fa2(1);
    return 0;
}`,
        yanlis: "    d.fa2(1);",
        tamir: ["    d.fa2(1);", "    d.Base1::fa2(1);"],
        a: "İki tabanda da fa2 var, parametre sayısı farklı olsa da belirsizdir. d.Base1::fa2(1); yazılmalı."
      },
      {
        z: "lab",
        b: "Belirsiz gdata",
        kod: `class Gparent {
protected:
    int gdata;
public:
    Gparent() { gdata = 3; }
};
class Mother : public Gparent { };
class Father : public Gparent { };
class Child : public Mother, public Father {
public:
    void Cfunc() {
        int temp = gdata;
        cout << temp << endl;
    }
};
int main() {
    Child c;
    c.Cfunc();
    return 0;
}`,
        yanlis: "        int temp = gdata;",
        tamir: ["        int temp = gdata;", "        int temp = Mother::gdata;"],
        a: "Child'da iki gdata var. Ya Mother::gdata diye belirt ya da Mother ve Father'ı virtual public Gparent ile türet."
      }
    ],
    sirala: [
      {
        z: "orta",
        b: "using ile aşırı yükleme",
        g: "using satırı Der sınıfının public bölümünde olsun.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class Base {
public:
    void foo() { cout << "Base::foo()" << endl; }
};`,
          `class Der : public Base {
public:`,
          `    using Base::foo;
    void foo(int) { cout << "Der::foo(int)" << endl; }
};`,
          `int main() {
    Der d;`,
          `    d.foo();
    d.foo(25);
    return 0;
}`
        ],
        cikti: `Base::foo()
Der::foo(int)`
      },
      {
        z: "lab",
        b: "Sanal tabanla dört sınıf",
        g: "Her sınıf, tabanından sonra yazılsın. Mother, Father'dan önce gelsin.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class Gparent {
protected:
    int gdata;
public:
    Gparent() : gdata(7) {}
};`,
          "class Mother : virtual public Gparent { };",
          "class Father : virtual public Gparent { };",
          `class Child : public Mother, public Father {
public:
    void Cfunc() { cout << gdata << endl; }
};`,
          `int main() {
    Child c;`,
          `    c.Cfunc();
    return 0;
}`
        ],
        cikti: "7"
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "Maskelenen b",
        g: [
          "`Base` sınıfı yaz: protected `int b`, kurucusu onu 0 yapsın. `display()` ekrana `Base b = 0` gibi yazsın.",
          "`Der` sınıfını public türet: kendi `int b`'si 1 olsun, `display()` ekrana `Der b = 1` gibi yazsın.",
          "main'de bir Der nesnesiyle önce kendi display'ini, sonra Base'inkini çağır."
        ],
        ipucu: "İkinci çağrı: d.Base::display();",
        denet: [
          ["Base sınıfı", /class Base\{/],
          ["protected b", /protected:int b;/],
          ["Der public türemiş", /class Der:public Base\{/],
          ["Der'in kendi b'si", /class Der:public Base\{[^]*int b;/],
          ["İki display", /void display\(\)[^]*void display\(\)/],
          ["Der nesnesi", /Der \w+;/],
          ["Kendi display çağrısı", /\w+\.display\(\);/],
          ["Base'in display'i", /\w+\.Base::display\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Base {
protected:
    int b;
public:
    Base() { b = 0; }
    void display() { cout << "Base b = " << b << endl; }
};

class Der : public Base {
    int b;
public:
    Der() { b = 1; }
    void display() { cout << "Der b = " << b << endl; }
};

int main() {
    Der d;
    d.display();
    d.Base::display();
    return 0;
}`,
        cikti: `Der b = 1
Base b = 0`
      },
      {
        z: "temel",
        b: "Kara ve Deniz: Amfibi",
        g: [
          "`Kara` sınıfı yaz: `sur()` ekrana `Yolda gidiyor` yazsın.",
          "`Deniz` sınıfı yaz: `yuz()` ekrana `Suda gidiyor` yazsın.",
          "`Amfibi` sınıfını ikisinden de public türet. main'de bir Amfibi ile ikisini de çağır."
        ],
        ipucu: "class Amfibi : public Kara, public Deniz { };   İki tabanda da public yazmayı unutma.",
        denet: [
          ["Kara sınıfı", /class Kara\{/],
          ["Deniz sınıfı", /class Deniz\{/],
          ["Amfibi iki tabandan türemiş", /class Amfibi:public (Kara,public Deniz|Deniz,public Kara)\{/],
          ["Amfibi nesnesi", /Amfibi \w+;/],
          ["sur() çağrısı", /\w+\.sur\(\);/],
          ["yuz() çağrısı", /\w+\.yuz\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Kara {
public:
    void sur() { cout << "Yolda gidiyor" << endl; }
};

class Deniz {
public:
    void yuz() { cout << "Suda gidiyor" << endl; }
};

class Amfibi : public Kara, public Deniz {
};

int main() {
    Amfibi a;
    a.sur();
    a.yuz();
    return 0;
}`,
        cikti: `Yolda gidiyor
Suda gidiyor`
      },
      {
        z: "orta",
        b: "using ile iki sürüm",
        g: [
          "`Yazici` sınıfı yaz: `yaz(int)` ekrana `Sayi: 5` gibi yazsın.",
          "`GelismisYazici` sınıfını public türet: `yaz(const string &)` ekrana `Metin: elma` gibi yazsın.",
          "Tabandaki `yaz` da görünür kalsın. main'de tek bir nesneyle `yaz(5)` ve `yaz(\"elma\")` çağır."
        ],
        ipucu: "Türemiş sınıfın public bölümüne using Yazici::yaz; eklemezsen yaz(5) derlenmez.",
        denet: [
          ["Yazici sınıfı", /class Yazici\{/],
          ["yaz(int)", /void yaz\(int \w+\)/],
          ["GelismisYazici türetilmiş", /class GelismisYazici:public Yazici\{/],
          ["using satırı", /using Yazici::yaz;/],
          ["yaz(string)", /void yaz\((const )?string ?&?\w+\)/],
          ["yaz(5) çağrısı", /\w+\.yaz\(5\);/],
          ["yaz(\"elma\") çağrısı", /\w+\.yaz\("elma"\);/]
        ],
        cozum: `#include <iostream>
#include <string>
using namespace std;

class Yazici {
public:
    void yaz(int x) { cout << "Sayi: " << x << endl; }
};

class GelismisYazici : public Yazici {
public:
    using Yazici::yaz;
    void yaz(const string &s) { cout << "Metin: " << s << endl; }
};

int main() {
    GelismisYazici g;
    g.yaz(5);
    g.yaz("elma");
    return 0;
}`,
        cikti: `Sayi: 5
Metin: elma`
      },
      {
        z: "lab",
        b: "Cihaz elması",
        g: [
          "`Cihaz`: protected `int seri`. Kurucusu seri'yi 100 yapsın ve `Cihaz` yazsın.",
          "`Tarayici` ve `Yazici` sınıfları Cihaz'dan sanal taban olarak türesin. `tara()` ekrana `Tarandi`, `bas()` ekrana `Basildi` yazsın.",
          "`Fotokopi` ikisinden türesin: `calis()` önce tara, sonra bas çağırsın, sonra `Seri: 100` yazsın.",
          "main'de bir Fotokopi ile `calis()` çağır. `Cihaz` ekranda bir kez görünmeli."
        ],
        ipucu: "virtual kelimesi ortadaki iki sınıfa yazılır: class Tarayici : virtual public Cihaz",
        denet: [
          ["Cihaz sınıfı", /class Cihaz\{/],
          ["protected seri", /protected:int seri;/],
          ["Tarayici sanal türemiş", /class Tarayici:(virtual public|public virtual) Cihaz\{/],
          ["Yazici sanal türemiş", /class Yazici:(virtual public|public virtual) Cihaz\{/],
          [
            "Fotokopi iki tabandan türemiş",
            /class Fotokopi:public (Tarayici,public Yazici|Yazici,public Tarayici)\{/
          ],
          ["calis() içinde tara ve bas", /void calis\(\)\{[^}]*tara\(\);[^}]*bas\(\);/],
          ["Fotokopi nesnesi", /Fotokopi \w+;/],
          ["calis() çağrısı", /\w+\.calis\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Cihaz {
protected:
    int seri;
public:
    Cihaz() { seri = 100; cout << "Cihaz" << endl; }
};

class Tarayici : virtual public Cihaz {
public:
    void tara() { cout << "Tarandi" << endl; }
};

class Yazici : virtual public Cihaz {
public:
    void bas() { cout << "Basildi" << endl; }
};

class Fotokopi : public Tarayici, public Yazici {
public:
    void calis() {
        tara();
        bas();
        cout << "Seri: " << seri << endl;
    }
};

int main() {
    Fotokopi f;
    f.calis();
    return 0;
}`,
        cikti: `Cihaz
Tarandi
Basildi
Seri: 100`
      }
    ]
  },
  {
    no: "d7",
    ad: "Ders 7",
    pdf: "ders-pdf/nesne-ders7.pdf",
    sayfa: 22,
    konu: "Çok şekillilik (polymorphism)",
    ozet: "virtual ile ve virtual olmadan, show fonksiyonu, geç bağlama, sanal tablo",
    notlar: [
      {
        b: "Çok şekillilik nedir?",
        sy: [2, 5],
        p: [
          "Nesneye dayalı programlamanın üç temel kavramı: sınıflar, türeme, çok şekillilik. C++'ta çok şekillilik sanal (`virtual`) fonksiyonlarla sağlanır.",
          "Hocanın örneği: Bakan bütün personele \"bilgilerinizi yazdırın\" der. Öğretmen başka, müdür başka bilgi yazar. Bakan karşısındakinin ne olduğunu bilmek zorunda değildir.",
          "Yani aynı çağrı, nesnenin türüne göre farklı fonksiyonu çalıştırır."
        ],
        not: "Aşırı yükleme (overloading) ile karıştırma. Orada parametreler farklıdır ve seçim derlenirken yapılır. Burada çağrı aynıdır, seçimi nesne belirler."
      },
      {
        b: "virtual yoksa işaretçinin türüne bakılır",
        sy: [6, 10],
        p: [
          "`ptr` bir `Teacher *` ise `ptr->print();` her zaman Teacher'ın print'ini çalıştırır. İçinde Principal nesnesinin adresi olsa bile.",
          "Derleyici işaretçinin içeriğini görmezden gelir, yalnız türüne bakar."
        ],
        kod: `class Teacher {
public:
    void print() const { cout << "Teacher" << endl; }
};

class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};

int main() {
    Principal p1;
    Teacher *ptr = &p1;
    ptr->print();      // işaretçi Teacher türünde
    p1.print();
    return 0;
}`,
        cikti: `Teacher
Principal`
      },
      {
        b: "virtual varsa nesnenin türüne bakılır",
        sy: [11, 12],
        p: [
          "Tek değişiklik: tabandaki bildirimin başına `virtual` yazmak.",
          "Türemiş sınıftaki print'e yazmasan da o da sanal olur, çünkü imzası aynı."
        ],
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};

class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};

int main() {
    Teacher t1;
    Principal p1;
    Teacher *ptr = &p1;
    ptr->print();      // içindeki nesne Principal
    ptr = &t1;
    ptr->print();      // içindeki nesne Teacher
    return 0;
}`,
        cikti: `Principal
Teacher`
      },
      {
        b: "Yararı: show hiç değişmez",
        sy: [13, 13],
        p: [
          "`show(Teacher *tp)`, Teacher'dan türemiş her sınıfla çalışır. Nesnenin hangi sınıftan olduğunu sormaz.",
          "Programa sonradan `InternTeacher` eklersen show'a dokunman gerekmez. Bir sınıfı çıkarırken de öyle."
        ],
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};

class InternTeacher : public Teacher {  // yeni
public:
    void print() const { cout << "InternTeacher" << endl; }
};

void show(Teacher *tp) { tp->print(); }  // aynı

int main() {
    Teacher t1;
    InternTeacher i1;
    show(&t1);
    show(&i1);
    return 0;
}`,
        cikti: `Teacher
InternTeacher`
      },
      {
        b: "İşaretçi yerine referans",
        sy: [14, 14],
        p: [
          "C++'ta parametre olarak işaretçi yerine referans tercih edilir: `void show(const Teacher & tp)`",
          "Çağırırken `&` koymazsın: `show(p1);` İçeride ok yerine nokta kullanırsın: `tp.print();` Çok şekillilik yine çalışır.",
          "Parametre `const` olduğu için print de `const` olmalıdır."
        ],
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};

class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};

void show(const Teacher &tp) { tp.print(); }

int main() {
    Teacher t1;
    Principal p1;
    show(t1);
    show(p1);
    return 0;
}`,
        cikti: `Teacher
Principal`
      },
      {
        b: "Erken ve geç bağlama",
        sy: [15, 16],
        p: [
          "Bağlama (binding), çağrıyı çalışacak fonksiyonla eşleştirmektir.",
          "Geç bağlama biraz daha fazla zaman alır, karşılığında programa esneklik kazandırır."
        ],
        tablo: {
          bas: ["", "Erken bağlama", "Geç bağlama"],
          sat: [
            ["Öbür adı", "early / static binding", "late / dynamic binding"],
            ["Ne zaman seçilir?", "Derlenirken", "Program çalışırken"],
            ["Neye bakılır?", "İşaretçinin türüne", "Nesnenin türüne"],
            ["Hangi fonksiyonlar?", "Normal fonksiyonlar", "virtual fonksiyonlar"],
            ["Hız", "Daha hızlı", "Biraz daha yavaş"]
          ]
        }
      },
      {
        b: "this, vptr ve sanal tablo",
        sy: [17, 21],
        p: [
          "Normal nesne bellekte yalnız kendi verisini tutar. Fonksiyon hangi nesneyle çalıştığını `this` işaretçisinden öğrenir. `this` nesnenin içinde saklanmaz, yer kaplamaz.",
          "Sanal fonksiyonu olan her sınıf için derleyici bir sanal tablo (virtual table) oluşturur. Tabloda sanal fonksiyonların adresleri durur.",
          "O sınıfın her nesnesinde bu tabloyu gösteren gizli bir işaretçi (`vptr`) bulunur. Nesne bu yüzden biraz büyür.",
          "`ptr->print();` çalışınca: nesnenin vptr'ına bakılır, tablodan print'in adresi alınır, o fonksiyon çalışır."
        ],
        kod: `class Normal {
    int n;
public:
    void f() {}
};

class Sanal {
    int n;
public:
    virtual void f() {}
};

int main() {
    if (sizeof(Sanal) > sizeof(Normal))
        cout << "Sanal nesne daha buyuk" << endl;
    return 0;
}`,
        cikti: "Sanal nesne daha buyuk"
      },
      {
        b: "Örnek 3'ün tabloları",
        sy: [20, 21],
        p: [
          "Teacher ve Principal'da read ve print sanal. İki sınıf olduğu için iki tablo vardır.",
          "t1, t2 ve p1 olmak üzere üç nesne olduğu için üç vptr vardır. t1 ile t2 aynı tabloyu gösterir."
        ],
        tablo: {
          bas: ["Nesne", "vptr'ın gösterdiği tablo", "Tablodaki adresler"],
          sat: [
            ["t1", "Teacher'ın tablosu", "&Teacher::read, &Teacher::print"],
            ["t2", "Teacher'ın tablosu", "&Teacher::read, &Teacher::print"],
            ["p1", "Principal'ın tablosu", "&Principal::read, &Principal::print"]
          ]
        }
      },
      {
        b: "Bunu nesnelerle denemeyin",
        sy: [22, 22],
        p: [
          "Sanal fonksiyon düzeneği yalnız işaretçi ve referanslarla çalışır. `t1.print();` ve `p1.print();` çok şekilli çağrı değildir, türleri zaten bellidir.",
          "Parametreyi değer olarak alırsan (`void show(Teacher t)`) türemiş kısım kopyalanmaz, hep Teacher'ınki çalışır."
        ],
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};

class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};

void degerle(Teacher t) { t.print(); }
void referansla(const Teacher &t) { t.print(); }

int main() {
    Principal p1;
    degerle(p1);
    referansla(p1);
    return 0;
}`,
        cikti: `Teacher
Principal`
      }
    ],
    lab: [
      {
        id: "d7a",
        ad: "Örnek 1: virtual olmadan show",
        hoca: true,
        sy: [7, 10],
        uyari: "Slaytta fonksiyon gövdeleri yok ve isimler string* olarak tutuluyor. Program çalışsın diye gövdeler eklendi, string* yerine string kullanıldı. virtual'lı hali (Örnek 2) 2. Hafta labındaki ilk soruyla aynı.",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Teacher {                      // Taban sınıf
    string name;
    int numOfStudents;
public:
    Teacher(const string &n, int nos) : name(n), numOfStudents(nos) {}
    void print() const;              // sanal değil
};

void Teacher::print() const {
    cout << "Name: " << name << endl;
    cout << "Num of students: " << numOfStudents << endl;
}

class Principal : public Teacher {   // Türemiş sınıf
    string SchoolName;
public:
    Principal(const string &n, int nos, const string &s) : Teacher(n, nos), SchoolName(s) {}
    void print() const;
};

void Principal::print() const {
    Teacher::print();
    cout << "Name of school: " << SchoolName << endl;
}

void show(Teacher *tp) {
    tp->print();                     // which print
}

int main() {
    Teacher t1("Teacher 1", 50);
    Principal p1("Principal 1", 40, "School");
    Teacher *ptr;
    char c;
    cout << "Teacher or Principal ";  cin >> c;
    if (c == 't') ptr = &t1;
    else ptr = &p1;
    show(ptr);
    return 0;
}`,
        girdi: ["t", "p"],
        adimlar: [
          ["`ptr = &p1;`", "Türemiş nesnenin adresi taban işaretçisine konabilir."],
          ["`tp->print();`", "print sanal değil. Derleyici tp'nin türüne, yani Teacher'a bakar."],
          ["p girilince", "Ad ve sayı p1'den gelir ama okul adı yazılmaz, çünkü çalışan Teacher::print."]
        ],
        degisirse: [
          [
            "Teacher'daki print'in başına `virtual` yazılırsa?",
            "p girilince Principal::print çalışır ve sona Name of school: School satırı eklenir."
          ],
          [
            "virtual yalnız Principal'daki print'e yazılırsa?",
            "Hiçbir şey değişmez. tp Teacher türünde ve Teacher'daki print hâlâ sanal değil."
          ]
        ],
        cikti: [
          `Teacher or Principal Name: Teacher 1
Num of students: 50`,
          `Teacher or Principal Name: Principal 1
Num of students: 40`
        ]
      },
      {
        id: "d7b",
        ad: "Referansla show ve InternTeacher",
        hoca: true,
        sy: [13, 14],
        uyari: "14. slayttaki referanslı show ile 13. slaytta adı geçen InternTeacher tek programda birleştirildi. InternTeacher'ın kodu slaytta yok, burada yazıldı.",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Teacher {
    string name;
    int numOfStudents;
public:
    Teacher(const string &n, int nos) : name(n), numOfStudents(nos) {}
    virtual void print() const { cout << name << ", " << numOfStudents << " ogrenci" << endl; }
};

class Principal : public Teacher {
    string SchoolName;
public:
    Principal(const string &n, int nos, const string &s) : Teacher(n, nos), SchoolName(s) {}
    void print() const { Teacher::print(); cout << "Okul: " << SchoolName << endl; }
};

class InternTeacher : public Teacher {      // sonradan eklenen tür
public:
    InternTeacher(const string &n) : Teacher(n, 0) {}
    void print() const { cout << "Stajyer: "; Teacher::print(); }
};

void show(const Teacher &tp) {
    tp.print();                             // which print
}

int main() {
    Teacher t1("Teacher 1", 50);
    Principal p1("Principal 1", 40, "School");
    InternTeacher i1("Intern 1");
    show(t1);
    show(p1);
    show(i1);
    return 0;
}`,
        adimlar: [
          ["`show(p1);`", "Referansta & yazılmaz. tp, p1'in kendisidir, kopyası değil."],
          ["`tp.print();`", "print sanal ve tp bir referans. Nesnenin türündeki print çalışır."],
          ["`show(i1);`", "show, InternTeacher'dan önce de aynıydı. Yeni sınıf için değişmedi."]
        ],
        degisirse: [
          [
            "`void show(Teacher tp)` yazılırsa, yani & kalkarsa?",
            "Her nesnenin yalnız Teacher parçası kopyalanır. Okul ve Stajyer yazıları kaybolur."
          ],
          [
            "Teacher'daki print'ten `const` silinirse?",
            "show derlenmez. tp const olduğu için const olmayan fonksiyon çağrılamaz."
          ]
        ],
        cikti: `Teacher 1, 50 ogrenci
Principal 1, 40 ogrenci
Okul: School
Stajyer: Intern 1, 0 ogrenci`
      },
      {
        id: "d7c",
        ad: "Örnek 3: iki sanal fonksiyon",
        hoca: true,
        sy: [20, 21],
        uyari: "Slaytta read ve print'in yalnız bildirimi ve sanal tablo çizimi var. Gövdeler ve main çalışsın diye eklendi.",
        kod: `#include <iostream>
using namespace std;

class Teacher {
protected:
    int numOfStudents;
public:
    Teacher(int n) : numOfStudents(n) {}
    virtual void read() { cout << "Teacher::read" << endl; cin >> numOfStudents; }
    virtual void print() const { cout << "Teacher::print " << numOfStudents << endl; }
};

class Principal : public Teacher {
public:
    Principal(int n) : Teacher(n) {}
    void read() { cout << "Principal::read" << endl; cin >> numOfStudents; }
    void print() const { cout << "Principal::print " << numOfStudents << endl; }
};

int main() {
    Teacher t1(50), t2(35);
    Principal p1(45);
    Teacher *dizi[3] = { &t1, &t2, &p1 };
    dizi[2]->read();              // p1'in tablosundan
    for (int i = 0; i < 3; i++)
        dizi[i]->print();
    return 0;
}`,
        girdi: ["60"],
        adimlar: [
          [
            "`Teacher *dizi[3]`",
            "Dizinin elemanları taban işaretçisi. Teacher'ın da Principal'ın da adresini tutar."
          ],
          [
            "`dizi[2]->read();`",
            "p1'in vptr'ı Principal'ın tablosunu gösterir. Oradaki read çalışır ve klavyeden sayı alır."
          ],
          [
            "`dizi[i]->print();`",
            "t1 ve t2 aynı tabloyu kullanır: Teacher::print. p1 için Principal::print."
          ]
        ],
        degisirse: [
          [
            "Principal'daki `print` silinirse?",
            "Principal'ın tablosunda print yerine &Teacher::print durur. Üçü de Teacher::print yazar."
          ],
          [
            "read'in başındaki `virtual` silinirse?",
            "dizi[2]->read(); Teacher::read çalıştırır. print etkilenmez."
          ]
        ],
        cikti: [`Principal::read
Teacher::print 50
Teacher::print 35
Principal::print 60`]
      },
      {
        id: "d7d",
        ad: "Bunu nesnelerle denemeyin",
        hoca: true,
        sy: [22, 22],
        uyari: "Slayttaki main aynen duruyor. Fark görünsün diye altına işaretçiyle çağrı ve kopyaya atama eklendi.",
        kod: `#include <iostream>
#include <string>
using namespace std;

class Teacher {
    string name;
public:
    Teacher(const string &n, int) : name(n) {}
    virtual void print() const { cout << "Teacher: " << name << endl; }
};

class Principal : public Teacher {
public:
    Principal(const string &n, int x, const string &) : Teacher(n, x) {}
    void print() const { cout << "Principal: "; Teacher::print(); }
};

int main() {
    Teacher t1("Teacher 1", 50);
    Principal p1("Principal 1", 40, "School");
    t1.print();            // polymorphic değil
    p1.print();            // polymorphic değil

    Teacher *ptr = &p1;
    ptr->print();          // polymorphic
    t1 = p1;               // yalnız Teacher parçası kopyalanır
    t1.print();
    return 0;
}`,
        adimlar: [
          [
            "`t1.print(); p1.print();`",
            "Nesnelerin türü derlenirken belli. Sanal tabloya gerek yok, sonuç yine doğru."
          ],
          ["`ptr->print();`", "Çok şekilli çağrı: ptr'nin içindeki nesne Principal."],
          [
            "`t1 = p1;`",
            "t1 bir Teacher olarak kalır. Adı Principal 1 olur ama türü değişmez, Teacher::print çalışır."
          ]
        ],
        cikti: `Teacher: Teacher 1
Principal: Teacher: Principal 1
Principal: Teacher: Principal 1
Teacher: Principal 1`
      },
      {
        id: "d7e",
        ad: "Benzer: Odeme türleri",
        kod: `#include <iostream>
using namespace std;

class Odeme {
protected:
    double tutar;
public:
    Odeme(double t) : tutar(t) {}
    virtual double toplam() const { return tutar; }
    void fis() const { cout << "Odenecek: " << toplam() << endl; }   // sanal değil
};

class KartOdeme : public Odeme {
public:
    KartOdeme(double t) : Odeme(t) {}
    double toplam() const { return tutar + 5; }
};

class OgrenciOdeme : public Odeme {
public:
    OgrenciOdeme(double t) : Odeme(t) {}
    double toplam() const { return tutar / 2; }
};

int main() {
    Odeme n(100);
    KartOdeme k(100);
    OgrenciOdeme o(100);
    Odeme *l[3] = { &n, &k, &o };
    for (int i = 0; i < 3; i++)
        l[i]->fis();
    return 0;
}`,
        adimlar: [
          ["`l[i]->fis();`", "fis sanal değil, hep Odeme::fis çalışır."],
          [
            "fis içindeki `toplam()`",
            "Aslında `this->toplam()` demektir. this bir işaretçi olduğu için ve toplam sanal olduğu için nesnenin kendi toplam'ı çalışır."
          ],
          ["Sonuç", "100, 100 + 5, 100 / 2."]
        ],
        degisirse: [
          ["toplam'ın başındaki `virtual` silinirse?", "Üç satırda da 100 yazar."]
        ],
        cikti: `Odenecek: 100
Odenecek: 105
Odenecek: 50`
      }
    ],
    testler: [
      {
        z: "temel",
        s: "Hocanın saydığı üç temel kavram hangileridir?",
        sik: [
          "Sınıflar, türeme, çok şekillilik",
          "Sınıflar, döngüler, işaretçiler",
          "Türeme, şablonlar, hata yakalama",
          "Kurucular, yıkıcılar, operatörler"
        ],
        a: "Nesneye dayalı programlamanın üç kavramı: sınıf, türeme (miras), çok şekillilik (polymorphism)."
      },
      {
        z: "temel",
        s: "C++'ta çok şekillilik neyle sağlanır?",
        sik: ["Sanal (virtual) fonksiyonlarla", "using bildirimiyle", "Çoklu türetmeyle", "friend fonksiyonlarla"],
        a: "Tabandaki fonksiyonun başına virtual yazılır, çağrı işaretçi ya da referansla yapılır."
      },
      {
        z: "temel",
        s: "Geç bağlamada (late binding) hangi fonksiyonun çalışacağı ne zaman belirlenir?",
        sik: ["Program çalışırken", "Kod yazılırken", "Derlenirken", "Program kapanırken"],
        a: "Öbür adı dynamic binding. Normal fonksiyonlarda ise derlenirken belirlenir: early / static binding."
      },
      {
        z: "temel",
        s: "Tabanda `virtual void print() const;` var. Principal'da başına virtual yazmadan `void print() const;` yazıldı. Principal'daki print sanal mıdır?",
        sik: [
          "Evet, tabandan dolayı o da sanaldır",
          "Hayır, virtual yazılmamış",
          "Yalnız Principal işaretçisiyle sanaldır",
          "Kod derlenmez"
        ],
        a: "İmzası aynı olan fonksiyon türemiş sınıfta da sanal kalır. Yazmak yalnız okumayı kolaylaştırır."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class Teacher {
public:
    void print() const { cout << "T "; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "P "; }
};
void show(Teacher *tp) { tp->print(); }
int main() {
    Principal p1;
    show(&p1);
    p1.print();
    return 0;
}`,
        c: 1,
        sik: ["T P", "P P", "T T", "P T"],
        a: "virtual yok: show işaretçinin türüne bakar, T. p1.print() ise doğrudan Principal'ınki."
      },
      {
        z: "orta",
        s: "Ekrana ne yazar?",
        kod: `class Teacher {
public:
    virtual void read() { cout << "Tr "; }
    void print() { cout << "Tp "; }
};
class Principal : public Teacher {
public:
    void read() { cout << "Pr "; }
    void print() { cout << "Pp "; }
};
int main() {
    Principal p1;
    Teacher &r = p1;
    r.read();
    r.print();
    return 0;
}`,
        c: 1,
        sik: ["Pr Tp", "Pr Pp", "Tr Tp", "Tr Pp"],
        a: "read sanal: nesnenin türü olan Principal seçilir. print sanal değil: referansın türü olan Teacher seçilir."
      },
      {
        z: "orta",
        s: "Sanal tablo ve vptr için hangisi doğrudur?",
        sik: [
          "Tablo sınıf başına bir tane, vptr her nesnede vardır",
          "Tablo her nesnede, vptr sınıf başına bir tanedir",
          "İkisi de her nesnede vardır",
          "İkisi de yalnız taban sınıfta vardır"
        ],
        a: "Aynı sınıfın bütün nesneleri aynı tabloyu paylaşır, her biri onu kendi vptr'ıyla gösterir."
      },
      {
        z: "orta",
        s: "Sanal fonksiyonu olan sınıfın nesnesi neden biraz daha büyüktür?",
        sik: [
          "İçinde sanal tabloyu gösteren bir işaretçi tuttuğu için",
          "İçinde bütün fonksiyonların kodunu tuttuğu için",
          "İçinde this işaretçisini tuttuğu için",
          "Taban nesneden iki tane tuttuğu için"
        ],
        a: "Eklenen şey vptr'dır. this nesnede saklanmaz, fonksiyon çağrılırken üretilir."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "T "; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "P "; }
};
void f(Teacher t) { t.print(); }
void g(const Teacher &t) { t.print(); }
void h(Teacher *t) { t->print(); }
int main() {
    Principal p1;
    f(p1);
    g(p1);
    h(&p1);
    return 0;
}`,
        c: 1,
        sik: ["T P P", "P P P", "T T P", "T P T"],
        a: "f değeri kopyalar, elinde yalnız Teacher parçası kalır. Referans ve işaretçi asıl nesneye bakar."
      },
      {
        z: "lab",
        s: "Programa Teacher'dan türeyen `InternTeacher` eklendi. `show(Teacher *tp)` fonksiyonunda ne değişmeli?",
        sik: [
          "Hiçbir şey",
          "InternTeacher için bir if eklenmeli",
          "Parametre InternTeacher * yapılmalı",
          "InternTeacher için ayrı bir show yazılmalı"
        ],
        a: "Taban işaretçisi yeni sınıfın adresini de alır, print sanal olduğu için doğrusu çalışır. Esneklik budur."
      },
      {
        z: "lab",
        s: "Örnek 3'te `Teacher t1, t2; Principal p1;` nesneleri var. Kaç sanal tablo ve kaç vptr vardır?",
        sik: ["2 tablo, 3 vptr", "3 tablo, 3 vptr", "2 tablo, 2 vptr", "1 tablo, 3 vptr"],
        a: "Tablo sınıf başına: Teacher ve Principal. vptr nesne başına: t1, t2, p1."
      },
      {
        z: "lab",
        s: "Ekrana ne yazar?",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "T "; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "P "; }
};
class Intern : public Teacher {
};
int main() {
    Teacher t;
    Principal p;
    Intern i;
    Teacher *d[3] = { &p, &i, &t };
    for (int k = 0; k < 3; k++) d[k]->print();
    d[0]->Teacher::print();
    return 0;
}`,
        c: 1,
        sik: ["P T T T", "P T T P", "T T T T", "P P T T"],
        a: "Intern'de print yok, tablosunda Teacher'ınki durur. Teacher:: yazılınca sanal düzenek devre dışı kalır."
      }
    ],
    bosluk: [
      {
        z: "temel",
        b: "Bakanın direktifi",
        g: "Her personel kendi bilgisini yazdırsın.",
        kod: `class Personel {
public:
    «virtual» void yazdir() { cout << "Personel" << endl; }
};

class Ogretmen : public «Personel» {
public:
    void «yazdir»() { cout << "Ogretmen" << endl; }
};

class Mudur : public Personel {
public:
    void yazdir() { cout << "Mudur" << endl; }
};

void direktif(Personel «*»p) { p«->»yazdir(); }

int main() {
    Ogretmen o;
    Mudur m;
    direktif(&o);
    direktif(&m);
    return 0;
}`,
        cikti: `Ogretmen
Mudur`
      },
      {
        z: "orta",
        b: "Referanslı show",
        g: "14. slayttaki gibi: parametre Teacher'a const referans olsun.",
        kod: `class Teacher {
public:
    virtual void print() «const» { cout << "Teacher" << endl; }
};

class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};

void show(«const Teacher &»tp) {
    tp«.»print();
}

int main() {
    Teacher t1;
    Principal p1;
    show(«t1»);
    show(p1);
    return 0;
}`,
        cikti: `Teacher
Principal`
      },
      {
        z: "lab",
        b: "Teacher or Principal",
        g: "Klavyeden okumak yerine c burada hazır verildi. t ise t1, değilse p1 gösterilsin.",
        kod: `class Teacher {
    string name;
public:
    Teacher(const string &n) : name(n) {}
    «virtual» void print() const { cout << name << endl; }
};

class Principal : public Teacher {
    string SchoolName;
public:
    Principal(const string &n, const string &s) : «Teacher(n)», SchoolName(s) {}
    void print() const {
        «Teacher::print()»;
        cout << SchoolName << endl;
    }
};

int main() {
    Teacher t1("Teacher 1");
    Principal p1("Principal 1", "School");
    «Teacher» *ptr;
    char c = 'p';
    if (c == 't') ptr = «&t1»;
    else ptr = &p1;
    ptr->print();
    return 0;
}`,
        cikti: `Principal 1
School`
      },
      {
        z: "lab",
        b: "InternTeacher ekle",
        g: "Yeni sınıfı ekle ve diziye koy. show değişmesin.",
        kod: `class Teacher {
protected:
    string name;
public:
    Teacher(const string &n) : name(n) {}
    virtual void print() const { cout << name << endl; }
};

class InternTeacher : «public Teacher» {
    int ay;
public:
    InternTeacher(const string &n, int a) : Teacher(n), «ay(a)» {}
    void print() «const» { cout << name << ", " << ay << " ay staj" << endl; }
};

void show(Teacher *tp) { tp->print(); }

int main() {
    Teacher t("Deniz");
    InternTeacher i("Ece", 3);
    Teacher «*»d[2] = { &t, «&i» };
    for (int k = 0; k < 2; k++) show(d[k]);
    return 0;
}`,
        cikti: `Deniz
Ece, 3 ay staj`
      }
    ],
    cikti: [
      {
        z: "temel",
        b: "Personel yazdırıyor",
        kod: `class Personel {
public:
    virtual void yazdir() { cout << "Personel" << endl; }
};
class Ogretmen : public Personel {
public:
    void yazdir() { cout << "Ogretmen" << endl; }
};
class Mudur : public Personel {
public:
    void yazdir() { cout << "Mudur" << endl; }
};
int main() {
    Personel p;
    Ogretmen o;
    Mudur m;
    Personel *x = &m;
    x->yazdir();
    x = &p;
    x->yazdir();
    x = &o;
    x->yazdir();
    return 0;
}`,
        a: "yazdir sanal. Her seferinde x'in o anda gösterdiği nesneye bak: m, p, o.",
        cikti: `Mudur
Personel
Ogretmen`
      },
      {
        z: "orta",
        b: "Erken mi, geç mi?",
        kod: `class A {
public:
    void erken() { cout << "A erken" << endl; }
    virtual void gec() { cout << "A gec" << endl; }
};
class B : public A {
public:
    void erken() { cout << "B erken" << endl; }
    void gec() { cout << "B gec" << endl; }
};
int main() {
    B b;
    A *p = &b;
    B *q = &b;
    p->erken();
    p->gec();
    q->erken();
    q->gec();
    return 0;
}`,
        a: "p->erken() işaretçinin türüne bakar: A. p->gec() nesneye bakar: B. q zaten B işaretçisi, ikisi de B.",
        cikti: `A erken
B gec
B erken
B gec`
      },
      {
        z: "lab",
        b: "t1 = p1",
        kod: `class Teacher {
protected:
    int n;
public:
    Teacher(int a) : n(a) {}
    virtual void print() const { cout << "Teacher " << n << endl; }
};
class Principal : public Teacher {
public:
    Principal(int a) : Teacher(a) {}
    void print() const { cout << "Principal " << n << endl; }
};
int main() {
    Teacher t1(50);
    Principal p1(40);
    Teacher *ptr = &t1;
    ptr->print();
    t1 = p1;
    ptr->print();
    ptr = &p1;
    ptr->print();
    return 0;
}`,
        a: "t1 = p1; yalnız n'yi kopyalar, t1'in türü Teacher kalır. Sonra ptr gerçekten p1'i gösterince Principal çalışır.",
        cikti: `Teacher 50
Teacher 40
Principal 40`
      },
      {
        z: "lab",
        b: "İçeriden sanal çağrı",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
    void rapor() const {
        cout << "Rapor" << endl;
        print();
    }
};
class Principal : public Teacher {
public:
    void print() const {
        cout << "Principal" << endl;
        Teacher::print();
    }
};
int main() {
    Principal p1;
    p1.rapor();
    return 0;
}`,
        a: "rapor içindeki print(), this->print() demektir ve sanaldır: Principal'ınki çalışır, o da Teacher::print() çağırır.",
        cikti: `Rapor
Principal
Teacher`
      }
    ],
    hata: [
      {
        z: "temel",
        b: "İşaretçi mi, nesne mi?",
        kod: `class Teacher {
public:
    virtual void print() { cout << "Teacher" << endl; }
};
void show(Teacher *tp) {
    tp.print();
}
int main() {
    Teacher t1;
    show(&t1);
    return 0;
}`,
        yanlis: "    tp.print();",
        tamir: ["    tp.print();", "    tp->print();"],
        a: "tp bir işaretçi, nokta değil ok kullanılır: tp->print();"
      },
      {
        z: "orta",
        b: "Taban işaretçisi neyi bilir?",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
    void toplanti() const { cout << "Toplanti" << endl; }
};
int main() {
    Principal p1;
    Teacher *ptr = &p1;
    ptr->print();
    ptr->toplanti();
    return 0;
}`,
        yanlis: "    ptr->toplanti();",
        tamir: ["    ptr->toplanti();", "    p1.toplanti();"],
        a: "ptr Teacher türünde, Teacher'da toplanti yok. Taban işaretçisiyle yalnız tabanda bildirilen fonksiyonlar çağrılır."
      },
      {
        z: "lab",
        b: "const referans",
        ipucu: "Bu kod derlenmez. Düzeltilmesi gereken satıra dokun.",
        kod: `class Teacher {
public:
    virtual void print() {
        cout << "Teacher" << endl;
    }
};
void show(const Teacher &tp) {
    tp.print();
}
int main() {
    Teacher t1;
    show(t1);
    return 0;
}`,
        yanlis: "    virtual void print() {",
        tamir: ["    virtual void print() {", "    virtual void print() const {"],
        a: "tp const, bu yüzden yalnız const fonksiyonlar çağrılabilir. print() const { yazılmalı."
      },
      {
        z: "lab",
        b: "show nasıl çağrılır?",
        kod: `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};
class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};
void show(const Teacher &tp) { tp.print(); }
int main() {
    Teacher t1;
    Principal p1;
    show(t1);
    show(&p1);
    return 0;
}`,
        yanlis: "    show(&p1);",
        tamir: ["    show(&p1);", "    show(p1);"],
        a: "show referans alıyor, adres değil. show(p1); yazılmalı. &p1, parametre Teacher * olsaydı doğru olurdu."
      }
    ],
    sirala: [
      {
        z: "orta",
        b: "Referanslı show programı",
        g: "Çıktı önce Teacher, sonra Principal olsun.",
        p: [
          `#include <iostream>
using namespace std;`,
          `class Teacher {
public:
    virtual void print() const { cout << "Teacher" << endl; }
};`,
          `class Principal : public Teacher {
public:
    void print() const { cout << "Principal" << endl; }
};`,
          `void show(const Teacher &tp) {
    tp.print();
}`,
          `int main() {
    Teacher t1;
    Principal p1;`,
          "    show(t1);",
          "    show(p1);",
          `    return 0;
}`
        ],
        cikti: `Teacher
Principal`
      },
      {
        z: "lab",
        b: "Seçime göre nesne",
        g: "İşaretçi tanımlansın, seçim yapılsın, en sonda show çağrılsın.",
        p: [
          `int main() {
    Teacher t1;
    Principal p1;`,
          `    Teacher *ptr;
    char c;`,
          "    cin >> c;",
          "    if (c == 't') ptr = &t1;",
          "    else ptr = &p1;",
          "    show(ptr);",
          `    return 0;
}`
        ]
      }
    ],
    yaz: [
      {
        z: "temel",
        b: "Bakan ve personel",
        g: [
          "`Personel` sınıfı yaz: sanal `yazdir()` ekrana `Personel` yazsın.",
          "`Ogretmen` ve `Mudur` sınıflarını türet, `yazdir()` kendi adlarını yazsın.",
          "`void direktif(Personel *p)` fonksiyonu `yazdir` çağırsın. main'de bir öğretmen ve bir müdürle dene."
        ],
        ipucu: "virtual yalnız tabanda gerekli. direktif(&o); diye adres gönder.",
        denet: [
          ["Personel sınıfı", /class Personel\{/],
          ["Sanal yazdir", /virtual void yazdir\(\)/],
          ["Ogretmen türemiş", /class Ogretmen:public Personel\{/],
          ["Mudur türemiş", /class Mudur:public Personel\{/],
          ["direktif fonksiyonu", /void direktif\(Personel\*\w+\)\{\w+->yazdir\(\);/],
          ["İki direktif çağrısı", /direktif\(&\w+\);[^]*direktif\(&\w+\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Personel {
public:
    virtual void yazdir() { cout << "Personel" << endl; }
};

class Ogretmen : public Personel {
public:
    void yazdir() { cout << "Ogretmen" << endl; }
};

class Mudur : public Personel {
public:
    void yazdir() { cout << "Mudur" << endl; }
};

void direktif(Personel *p) {
    p->yazdir();
}

int main() {
    Ogretmen o;
    Mudur m;
    direktif(&o);
    direktif(&m);
    return 0;
}`,
        cikti: `Ogretmen
Mudur`
      },
      {
        z: "temel",
        b: "Farkı kendin gör",
        g: [
          "`A` sınıfı yaz: normal `erken()` ekrana `A erken`, sanal `gec()` ekrana `A gec` yazsın.",
          "`B` sınıfını türet, ikisini de `B erken` ve `B gec` olarak yeniden yaz.",
          "main'de bir B nesnesini `A *` işaretçisiyle göster, iki fonksiyonu da işaretçiyle çağır."
        ],
        ipucu: "Çıktı A erken ve B gec olmalı. İkisi de B çıkıyorsa erken'e de virtual yazmışsındır.",
        denet: [
          ["A sınıfı", /class A\{/],
          ["erken sanal değil", /[^l] ?void erken\(\)/],
          ["gec sanal", /virtual void gec\(\)/],
          ["B türemiş", /class B:public A\{/],
          ["Taban işaretçisi", /A\*\w+(=&\w+)?;/],
          ["erken çağrısı", /\w+->erken\(\);/],
          ["gec çağrısı", /\w+->gec\(\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class A {
public:
    void erken() { cout << "A erken" << endl; }
    virtual void gec() { cout << "A gec" << endl; }
};

class B : public A {
public:
    void erken() { cout << "B erken" << endl; }
    void gec() { cout << "B gec" << endl; }
};

int main() {
    B b;
    A *p = &b;
    p->erken();
    p->gec();
    return 0;
}`,
        cikti: `A erken
B gec`
      },
      {
        z: "orta",
        b: "Referansla bildirim",
        g: [
          "`Bildirim` sınıfı yaz: sanal `gonder() const` ekrana `Bildirim` yazsın.",
          "`Sms` ve `Eposta` sınıflarını türet, kendi adlarını yazsınlar.",
          "`void yolla(const Bildirim &b)` fonksiyonu gonder çağırsın. main'de bir Sms ve bir Eposta yolla."
        ],
        ipucu: "yolla const referans aldığı için gonder'lerin hepsi const olmalı.",
        denet: [
          ["Bildirim sınıfı", /class Bildirim\{/],
          ["Sanal ve const gonder", /virtual void gonder\(\)const/],
          ["Sms türemiş", /class Sms:public Bildirim\{/],
          ["Eposta türemiş", /class Eposta:public Bildirim\{/],
          ["Türemişlerde de const", /class Sms[^]*void gonder\(\)const[^]*void gonder\(\)const/],
          ["yolla const referans alıyor", /void yolla\(const Bildirim&\w+\)/],
          ["İki yolla çağrısı", /yolla\(\w+\);[^]*yolla\(\w+\);/]
        ],
        cozum: `#include <iostream>
using namespace std;

class Bildirim {
public:
    virtual void gonder() const { cout << "Bildirim" << endl; }
};

class Sms : public Bildirim {
public:
    void gonder() const { cout << "Sms" << endl; }
};

class Eposta : public Bildirim {
public:
    void gonder() const { cout << "Eposta" << endl; }
};

void yolla(const Bildirim &b) {
    b.gonder();
}

int main() {
    Sms s;
    Eposta e;
    yolla(s);
    yolla(e);
    return 0;
}`,
        cikti: `Sms
Eposta`
      },
      {
        z: "lab",
        b: "Teacher, Principal, InternTeacher",
        g: [
          "`Teacher`: private `string name`, `int numOfStudents`. Kurucusu ikisini alsın. Sanal `print() const` ekrana `Can 50` gibi yazsın.",
          "`Principal` türesin: private `string SchoolName`. print önce Teacher'ınkini çağırsın, sonra `Okul: School` yazsın.",
          "`InternTeacher` türesin: yalnız ad alsın, tabana 0 öğrenci göndersin. print önce `Stajyer` yazsın, sonra Teacher'ınkini çağırsın.",
          "`show(Teacher *tp)` yaz. main'de üç nesneyi taban işaretçisi dizisine koyup döngüyle show'a gönder: Can 50, Elif 40 School, Ece."
        ],
        ipucu: "Dizi: Teacher *d[3] = { &t, &p, &i };   InternTeacher(const string &n) : Teacher(n, 0) {}",
        denet: [
          ["Teacher sınıfı", /class Teacher\{/],
          ["Sanal ve const print", /virtual void print\(\)const/],
          ["Principal kurucusu tabanı çağırıyor", /Principal\([^)]*\):Teacher\(\w+,\w+\)/],
          ["Principal türemiş", /class Principal:public Teacher\{/],
          ["InternTeacher türemiş", /class InternTeacher:public Teacher\{/],
          ["InternTeacher tabana 0 gönderiyor", /InternTeacher\([^)]*\):Teacher\(\w+,0\)/],
          ["Teacher::print() çağrıları", /Teacher::print\(\);[^]*Teacher::print\(\);/],
          ["show fonksiyonu", /void show\((const )?Teacher\*\w+\)\{\w+->print\(\);/],
          ["Taban işaretçisi dizisi", /Teacher\*\w+\[3\]/],
          ["Döngüyle show", /for\([^]*show\(\w+\[\w+\]\);/]
        ],
        cozum: `#include <iostream>
#include <string>
using namespace std;

class Teacher {
    string name;
    int numOfStudents;
public:
    Teacher(const string &n, int nos) : name(n), numOfStudents(nos) {}
    virtual void print() const { cout << name << " " << numOfStudents << endl; }
};

class Principal : public Teacher {
    string SchoolName;
public:
    Principal(const string &n, int nos, const string &s) : Teacher(n, nos), SchoolName(s) {}
    void print() const {
        Teacher::print();
        cout << "Okul: " << SchoolName << endl;
    }
};

class InternTeacher : public Teacher {
public:
    InternTeacher(const string &n) : Teacher(n, 0) {}
    void print() const {
        cout << "Stajyer" << endl;
        Teacher::print();
    }
};

void show(Teacher *tp) {
    tp->print();
}

int main() {
    Teacher t("Can", 50);
    Principal p("Elif", 40, "School");
    InternTeacher i("Ece");
    Teacher *d[3] = { &t, &p, &i };
    for (int k = 0; k < 3; k++)
        show(d[k]);
    return 0;
}`,
        cikti: `Can 50
Elif 40
Okul: School
Stajyer
Ece 0`
      }
    ]
  }
];
})();
