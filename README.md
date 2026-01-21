# 8D Problem Çözme Platformu – Kurulum Talimatları

Bu proje, **React (Siemens iX Design System)** ve **Native PHP** ile geliştirilmiş, 8D Problem Çözme Metodolojisi için hazırlanmış bir Full Stack MVP projesidir.

Kullanıcıların problemleri tanımlamasını (D1–D2), tekrarlayan ağaç yapısı ile kök neden analizi yapmasını (D4) ve kalıcı düzeltici faaliyetler atamasını (D5) sağlar.

## Ön Gereksinimler

Aşağıdakilerin sisteminizde kurulu olduğundan emin olun:

- **Node.js** – Frontend için gereklidir
- **PHP** – Backend için gereklidir 


## Kurulum Adımları

### 1. Veritabanı Kurulumu

**Manuel kurulum gerekmez.**
Uygulama, verileri yapılandırmaya bağlı olarak otomatik olarak aşağıdaki dosyalarda yönetir:
- `api/data.json` veya
- `api/database.sqlite`

### 2. Backend Kurulumu (PHP API)

PHP'nin yerleşik sunucusunu başlatmak için şu komutu çalıştırın:

```powershell
php -S localhost:8000 -t api
```

**Backend şu adreste çalışacaktır:**
[http://localhost:8000](http://localhost:8000)



### 3. Frontend Kurulumu (React)

Proje ana dizininde **yeni** bir terminal açın ve aşağıdaki komutları çalıştırın:

1. **Bağımlılıkları yükleyin:**
   ```powershell
   npm install
   ```

2. **Geliştirme sunucusunu başlatın:**
   ```powershell
   npm run dev
   ```

✔ **Frontend genellikle şu adreste çalışacaktır:**
[http://localhost:5173](http://localhost:5173)

## Kullanım Kılavuzu

### Dashboard (Panel)
Oluşturulan tüm problemleri listeler.

### New Problem (Yeni Problem)
1. **+ New Problem** butonuna tıklayın.
2. Aşağıdaki bilgileri girerek problemi oluşturun:
   - **D1**: Sorumlu Ekip (Çoklu seçim yapılabilir)
   - **D2**: 5W2H Problem Tanımı

### Root Cause Analysis (Kök Neden Analizi)
1. Bir problem üzerindeki **Analyze** butonuna tıklayın.
2. Sebepleri özyinelemeli olarak ekleyerek bir **5-Why (5 Neden) Analiz Ağacı** oluşturun.
3. Tespit ettiğiniz kök nedenin üzerine tıklayıp **"Mark as Root Cause"** diyerek işaretleyin.
4. Kök neden işaretlendiğinde **Corrective Action (D5)** formu açılacaktır.
5. **Sorumlu**, **Hedef Tarih**, **Durum** bilgilerini doldurun ve **Save Action Plan** butonuna tıklayarak kaydedin.

## Kullanılan Teknolojiler

- **Frontend**: React, Vite, Siemens iX Design System (@siemens/ix)
- **Backend**: PHP Native
- **Veritabanı**: JSON / SQLite (Sunucu kurulumu gerektirmez)
- **API**: RESTful JSON API

## Notlar

- Frontend ve Backend eş zamanlı olarak çalışmalıdır.

