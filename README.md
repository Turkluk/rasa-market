# 🛍️ Rasa Market

Türkiye'nin yeni nesil e-ticaret deneyimi - Trendyol/Migros/Teknosa tarzı tam özellikli alışveriş sitesi.

## 🚀 Çalıştırma (Live Server)

1. Bu klasörü VSCode'da aç
2. **Live Server** uzantısını yükle (yoksa)
3. `index.html`'e sağ tıkla → **Open with Live Server**
4. Tarayıcıda otomatik açılır 🎉

Alternatif: herhangi bir HTTP sunucusu yeterli
```bash
# Python
python3 -m http.server 8000
# veya Node
npx serve .
```

## ✨ Özellikler

- **100 ürün** — 6 kategori (Market, Elektronik, Moda, Kozmetik, Kitap, Ev & Yaşam)
- **Her ürünün kendi PNG'si** (`images/` klasöründe)
- **Kategori filtreleme** — üst menüden kategori seç
- **Arama** — ürün adı/açıklamada arama
- **Ürün detay sayfası** — büyük görsel, açıklama, stok, fiyat, indirim %
- **Sepet** — adet artır/azalt, sil, toplam tutar, sipariş tamamlama
- **Favoriler** — kalp ikonu ile ekle/çıkar
- **Yıldız puanlama & yorumlar** — giriş yapan kullanıcılar yorum yazabilir
- **Kayıt Ol / Giriş Yap** — modal pencerede
- **İndirim rozetleri** — fiyatlandırmada eski fiyat üstü çizili
- **Tamamen responsive** (mobil uyumlu)
- **Toast bildirimleri**

## 🗂️ Backend

Tamamen **client-side** çalışır — veriler tarayıcı `localStorage`'ında tutulur:

| Anahtar | İçerik |
|---|---|
| `rasa_users` | Kayıtlı kullanıcılar |
| `rasa_session` | Aktif oturum |
| `rasa_cart` | Sepet |
| `rasa_fav` | Favoriler |
| `rasa_reviews` | Ürün yorumları |

> Veriler tarayıcıdan silinirse sıfırlanır. Birden çok kullanıcı görmek için farklı tarayıcı/Incognito kullan.

## 📁 Yapı

```
rasa-market/
├── index.html       # Ana sayfa iskeleti
├── styles.css       # Tüm stiller
├── app.js           # Tüm uygulama mantığı (SPA)
├── products.json    # 100 ürünün katalog verisi
├── images/          # 100 adet PNG (1.png ... 100.png)
└── README.md
```

İyi alışverişler! 🛒
