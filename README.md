# MID — Multilingual Ingredient & Nutrition Information Display

MID lets anyone scan or type a product barcode and instantly see its full
ingredient list and nutrition facts — in clean English, and again fully
translated into Arabic — sourced live from [Open Food Facts](https://world.openfoodfacts.org).

> **Note on translation:** the project spec requires using the Arabic
> Translator Service at `https://arabic-translator-sage.vercel.app/`. That
> service currently sits behind a team login wall rather than being a fully
> open public API. MID's backend is wired to call it directly and will use
> it automatically if you configure credentials (see [Environment
> Variables](#environment-variables)). If the service is unreachable for any
> reason, MID **automatically falls back** to a bundled offline glossary of
> common food-label terms so the app keeps working end-to-end instead of
> failing. The API response tells you which path was used via the
> `translation_source` field — see [`docs/API.md`](docs/API.md).

---

## ✨ Features

- 📷 **Live camera barcode scanning** using `html5-qrcode`
- ⌨️ **Manual barcode entry** with validation
- 🌍 **Real product data** from the Open Food Facts database
- 🇬🇧🇸🇦 **Side-by-side English & Arabic** product sections, each with correct
  text direction (LTR/RTL) and Arabic typography (Cairo font)
- 📊 **Professional nutrition facts table** covering energy, macros, fats,
  vitamins, and minerals — plus any extra nutrients the product provides
- 🛡️ **Robust error handling** for invalid barcodes, missing products, slow
  networks, and unavailable services, each with a friendly message
- 🎨 **Modern, responsive UI** built with Tailwind CSS — gradient hero,
  animated transitions, and a clean component library
- 🧱 **Clean architecture** on both ends: routes / services / models / utils

---

## 🖼️ Screenshots

> Add screenshots of the running app here after your first launch.

| Home / Scanner | English Result | Arabic Result |
|---|---|---|
| `screenshots/home.png` | `screenshots/english.png` | `screenshots/arabic.png` |

---

## 🧰 Tech Stack

**Frontend:** React (Vite), Tailwind CSS, Axios, `html5-qrcode`, React Router
**Backend:** Python, Flask, Flask-CORS, Requests, python-dotenv
**APIs:** Open Food Facts (product data), Arabic Translator Service (translation)

---

## 📁 Folder Structure

```
MID/
├── frontend/
│   ├── src/
│   │   ├── assets/          # static assets
│   │   ├── components/      # reusable UI components
│   │   ├── pages/           # route-level pages (Home, ProductResult, NotFound)
│   │   ├── services/        # api.js (axios), labels.js (EN/AR UI strings)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/
│   ├── routes/               # Flask blueprints (product, translate, health)
│   ├── services/             # Open Food Facts client, translator client
│   ├── models/                # product data normalization
│   ├── utils/                 # validators, error handlers, nutrient mapping
│   ├── app.py                 # application factory / entry point
│   └── requirements.txt
├── docs/
│   └── API.md
├── screenshots/
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- A webcam (optional, for live barcode scanning — manual entry always works)

### 1. Clone & enter the project
```bash
git clone <your-repo-url> MID
cd MID
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env          # then edit .env if needed
python app.py                 # runs on http://localhost:5000
```

### 3. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env          # then edit .env if needed
npm run dev                   # runs on http://localhost:5173
```

### 4. Open the app
Visit **http://localhost:5173** in your browser, allow camera access if you
want to scan live, or just type a barcode (try `3017620422003` for Nutella).

---

## 🔑 Environment Variables

### `backend/.env`
| Variable                     | Description                                              | Default |
|-------------------------------|------------------------------------------------------------|---------|
| `FLASK_ENV`                  | Flask environment                                          | `development` |
| `FLASK_DEBUG`                | Enable Flask debug mode                                    | `True` |
| `PORT`                       | Backend port                                               | `5000` |
| `CORS_ORIGINS`                | Comma-separated allowed origins (or `*`)                    | `http://localhost:5173` |
| `OFF_API_BASE_URL`            | Open Food Facts product endpoint base                      | `https://world.openfoodfacts.org/api/v0/product` |
| `OFF_REQUEST_TIMEOUT`         | Timeout (seconds) for OFF requests                          | `10` |
| `TRANSLATOR_API_BASE_URL`      | Base URL of the Arabic Translator Service                   | `https://arabic-translator-sage.vercel.app` |
| `TRANSLATOR_API_KEY`          | Bearer token, if the translator issues one to you            | *(empty)* |
| `TRANSLATOR_TEAM_PASSWORD`     | Team password, if required by the translator's access wall   | *(empty)* |
| `TRANSLATOR_REQUEST_TIMEOUT`   | Timeout (seconds) for translator requests                    | `10` |

### `frontend/.env`
| Variable              | Description                    | Default |
|------------------------|----------------------------------|---------|
| `VITE_API_BASE_URL`   | URL of the running Flask backend | `http://localhost:5000` |

---

## 🔌 API Endpoints

Full reference in [`docs/API.md`](docs/API.md).

| Method | Endpoint                  | Description                                   |
|--------|----------------------------|-------------------------------------------------|
| GET    | `/health`                  | Backend health check                            |
| GET    | `/api/product/<barcode>`    | Fetch English + Arabic product details          |
| POST   | `/api/translate`            | Translate arbitrary English text to Arabic      |

---

## 🧭 User Workflow

1. Open the site.
2. Scan a barcode with your camera **or** type it manually.
3. The backend fetches the product from Open Food Facts.
4. The full label is displayed in English.
5. The relevant text fields are sent to the Arabic translator.
6. The Arabic translation is displayed in a fully separate section, matching
   the structure of the English one (with correct RTL layout).
7. If the product isn't found, a friendly error state explains why and lets
   you try again.

---

## 🛠️ Error Handling

MID distinguishes between and gives a friendly message for:
- Invalid barcode format
- Product not found in Open Food Facts
- Upstream API timeout
- Upstream API unavailable
- Translator service unavailable (falls back to offline glossary automatically)
- General network/connectivity errors

---

## 🔭 Future Enhancements

- User accounts with scan history
- Offline-first PWA mode with cached recent scans
- Support for additional languages beyond English/Arabic
- Nutri-Score / Eco-Score visual badges
- Batch/expiry date lookup via manufacturer APIs where available
- Automated tests (Pytest for backend, Vitest/RTL for frontend)
- CI/CD pipeline with linting, tests, and preview deployments

---

## 📄 License

This project is provided under the MIT License. See below.

```
MIT License

Copyright (c) 2026 MID Project Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
```
