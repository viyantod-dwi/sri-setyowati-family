# Sri Setyowati Memorial Moment

A dedicated memorial web application created to commemorate the 40th day of the passing of **Almarhumah Ibu Hj. Sri Setyowati binti Soeseno** (Palembang, 5 Februari 1942 – Bogor, 15 November 2026).

This application is designed for family members, relatives, and attendees during tahlilan, yasinan, ziarah kubur, and daily remembrance. It runs smoothly on mobile phones, tablets, and desktop browsers, as well as on Google Apps Script Web Apps.

---

## 🌟 Key Features

1. **Title & Aesthetic Typography**:
   - Memorial title in **Dancing Script** (27px, centered).
   - Navigation menus in **Josefin Sans** (15px, centered) with custom gradient backgrounds (`linear-gradient(to top, #cfd9df 0%, #e2ebf0 100%)`).
   - Authentic Uthmani Quranic Arabic font (**Amiri** and **Scheherazade New**) paired with **Plus Jakarta Sans** for clear readability.

2. **Beranda (Home & Tribute)**:
   - Kalimat Istirja' (*Innaa lillaahi wa innaa ilaihi raaji'uun*) in Arabic, Latin transliteration, and Indonesian translation.
   - 40-Day commemoration remembrance card.
   - Commemorative portrait frame with Google Drive photo integration (supports paste and automatic parsing of Google Drive sharing links).
   - Almarhumah biodata (birth, passing, and prayers).

3. **Keluarga Almarhumah (Family Lineage)**:
   - Structured rectangular cards with `linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)`.
   - **2.1 Kakak Beradik & Ipar**
   - **2.2 Anak & Menantu**
   - **2.3 Cucu**
   - **2.4 Cicit**

4. **Surat-Surat Pilihan**:
   - **3.1 Surat Yā-Sīn**: Full 83 verses (Arabic, Latin, Indonesian), Hadiths and virtues (*Qalbul Qur'an*), and complete Do'a after reading Yasin.
   - **3.2 Surat Al-Kahfi**: Full 110 verses with virtues (Friday light, Dajjal protection).
   - **3.3 Surat Al-Fath**: Full 29 verses with virtues (*Ahabbu ilayya mimma thala'at 'alaihisy-syams*).
   - **3.4 Surat Ar-Rahmān**: Full 78 verses with virtues (*'Arusul Qur'an*).
   - **3.5 Surat Al-Wāqi'ah**: Full 96 verses with virtues (Protection from hardship).
   - **3.6 Surat Al-Mulk**: Full 30 verses with virtues (*Al-Mani'ah / Al-Munjiyah* from grave torment).

5. **Ayat Mustajabah**:
   - **4.1 Ayat Kursi** (QS. Al-Baqarah: 255).
   - **4.2 Ayat 1000 Dinar** (QS. Ath-Thalaq: 2-3).

6. **Kumpulan Shalawat Nabi**:
   - **5.1 Shalawat Nariyah** (Tafrijiyyah)
   - **5.2 Shalawat Munjiyyah**
   - **5.3 Shalawat Thibil Quluub** (Syifa)
   - **5.4 Shalawat An-Nur** (Nurid Dzat)
   - **5.5 Shalawat Darajat** (Uluwwil Qadri)

7. **Zikir & Do'a**:
   - **6.1 Tahlil**: Complete step-by-step recitation guide.
   - **6.2 Do'a Tahlil**: Full arwah prayer specifically mentioning Almarhumah Ibu Hj. Sri Setyowati binti Soeseno.
   - **6.3 Do'a Khusus Bagi Jenazah Perempuan**: *Allahummaghfir lahaa warhamhaa...*
   - **6.4 Do'a Memasuki Kuburan**
   - **6.5 Do'a Menguburkan Mayit**
   - **6.6 Do'a Memasukkan Mayit ke Liang Lahat**
   - **6.7 Do'a Ta'ziyah**
   - **6.8 Do'a Membimbing Sakaratul Maut (Talqin)**
   - **6.9 Do'a Selamat**
   - **6.10 Do'a Tolak Bala**
   - **6.11 Do'a Husnul Khaatimah**

8. **Surat-Surat Pendek**:
   - **7.1 Surat Al-Ikhlas**
   - **7.2 Surat Al-Falaq**
   - **7.3 Surat An-Nas**
   - **7.4 Surat Al-Insyirah (Asy-Syarh)**
   - **7.5 Surat Al-Qadr**

9. **Lokasi Tempat Pemakaman Umum (TPU)**:
   - **TPU LEUWEUNG GEUDE** (Pasir Jambu, Sukaraja, Bogor Regency, West Java 16710).
   - Direct link to Google Maps (`https://maps.app.goo.gl/jx8sWyJMUbGBCBP68`).
   - Interactive embedded map view, navigation buttons, and copy address shortcut.

10. **Interactive Reading & Devotional Tools**:
    - Full Quranic Audio Player with Mishary Rashid Al-Afasy recitation for surahs and verses.
    - Digital Tasbih with 33 / 100 / 1000 count presets and vibration feedback.
    - Font size adjusters (A- / A+) for family members of all ages.
    - Toggle switches to show/hide Latin transliteration or Indonesian translation.

---

## 💻 Technical Architecture

- **Frontend**: Pure HTML5, CSS3, Modern ES6+ JavaScript.
- **No Heavy Build Steps**: Zero runtime dependencies, instant first paint on mobile networks.
- **Dual Deployment Ready**:
  1. **Netlify**: Deployed directly as a static high-speed website.
  2. **Google Apps Script**: Ready-to-deploy `Code.gs` and bundled `gas/Index.html` for Google Workspace.

---

## 🚀 Deployment Instructions

### Deploy to Netlify
Push to repository branch `main`. Netlify automatically serves `index.html` from the root directory with instant edge caching.

### Deploy to Google Apps Script
1. Go to [Google Apps Script](https://script.google.com) and create a **New Project**.
2. Name the project `Sri Setyowati Memorial Moment`.
3. Copy the contents of `Code.gs` into the script editor.
4. Click the `+` icon next to Files, choose **HTML**, and name it `Index`.
5. Copy the contents of `gas/Index.html` into the newly created `Index.html` file.
6. Click **Deploy** -> **New deployment** -> Select **Web app**.
7. Set *Execute as*: `Me` and *Who has access*: `Anyone` (or `Only myself`).
8. Click **Deploy** and open the web app URL.
