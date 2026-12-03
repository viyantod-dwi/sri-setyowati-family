# AGENTS.md — Sri Setyowati Memorial Moment

This document serves as an operational architecture and maintenance guide for AI coding agents and developers working on this repository.

## 1. Project Overview & Context
This project is an Islamic memorial web application for the 40-day commemoration of **Almarhumah Ibu Hj. Sri Setyowati binti Soeseno** (1942–2026). It contains devotional materials: family lineage, selective Qur'anic surahs, Ayat Mustajabah, Shalawat, Zikir & Do'a, short surahs, and cemetery location coordinates.

It is architected for dual compatibility:
1. **Netlify Deployment**: Runs as a high-speed, zero-dependency static web application hosted at repository root.
2. **Google Apps Script**: Has a pre-bundled single-page template (`gas/Index.html`) and backend controller (`Code.gs`) allowing direct execution on `script.google.com`.

## 2. Directory Structure
```
├── Code.gs                # Google Apps Script web app controller (doGet)
├── README.md              # Public project readme & deployment manual
├── AGENTS.md              # Technical instructions for AI agents
├── index.html             # Main entry point for Netlify and web browsers
├── netlify.toml           # Netlify publish & header security configuration
├── assets/                # Static vector graphics & portrait frames
│   └── portrait-frame.svg # Memorial portrait frame
├── css/
│   └── style.css          # Core stylesheet matching strict design rules
├── js/
│   ├── app.js             # Main interactivity, tabs, audio, tasbih, photo modal
│   ├── prayers-data.js    # Data definitions for virtues, shalawat, zikir & do'a
│   └── surah-data.js      # Complete Quranic texts, Latin & translation for 11 surahs
├── data/
│   └── surahs.json        # Raw source data from Kemenag / equran.id
└── gas/
    └── Index.html         # Bundled standalone file for Google Apps Script HtmlService
```

## 3. Strict Style & Constraint Rules
When modifying the application, preserve the following specific user requirements:
- **Header Title**: Must maintain `font-family: 'Dancing Script', cursive`, centered alignment, font-size `27px`.
- **Navigation Menu**: Must maintain `font-family: 'Josefin Sans', sans-serif`, centered alignment, font-size `15px`, and background gradient `linear-gradient(to top, #cfd9df 0%, #e2ebf0 100%)`.
- **Family Cards**: Must maintain `linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)` with rectangular border-radius.
- **Arabic Typography**: Uses `Amiri` and `Scheherazade New` with complete harakat (tasykil), RTL direction, and proportional line-height (`2.2`).

## 4. Google Drive Photo Mechanism
The prompt requires displaying a photo from Google Drive. Since Google Drive share links (`https://drive.google.com/file/d/.../view`) cannot be directly used in an `<img>` tag due to HTML frame protections, `js/app.js` features a regex parser `parseGoogleDriveUrl()` that extracts the file ID and converts it to:
`https://drive.google.com/thumbnail?id={FILE_ID}&sz=w1000` or `https://lh3.googleusercontent.com/d/{FILE_ID}`.
The user's photo preference is persisted in `localStorage['sri_memorial_photo_url']`.

## 5. Synchronizing Google Apps Script Bundle
Whenever changes are made to `css/style.css`, `js/*.js`, or `index.html`, re-bundle `gas/Index.html` so that the standalone Google Apps Script file remains in sync.
