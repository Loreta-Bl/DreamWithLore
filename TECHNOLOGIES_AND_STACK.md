# DreamWithLore – Teknologjitë dhe stacku i përdorur

Ky dokument liston **krejt** ato që janë përdorur në këtë projekt (gjuhë, librari, mjete). Mund ta përdorësh kur profesori të pyesë çfarë ke përdorur.

---

## 1. Gjuhët

| Gjuha | Ku përdoret |
|-------|--------------|
| **HTML5** | `index.html`, `admin.html` – struktura e dyqanit dhe e panelit të adminit |
| **CSS3** | Kompilohet nga SCSS → `css/main.css`, `css/admin.css` |
| **SCSS (Sass)** | `scss/main.scss`, `scss/admin.scss`, `scss/_variables.scss`, `scss/_constants.scss`, `scss/_mixins.scss` – stilizim dhe temë; **Flexbox** përdoret gjerësisht për layout (navbar, features, produkte, footer, modals, admin KPI) |
| **JavaScript (ES6+)** | Të gjitha skedarët në `js/` – logjika, thirrjet API, sjellja e ndërfaqes |
| **JSON** | `db.json` – të dhëna për produkte, përdorues, porosi; `package.json` – konfigurimi i projektit dhe npm |

---

## 2. Libraritë front-end (CDN)

| Libraria | Versioni | Qëllimi |
|----------|----------|---------|
| **Bootstrap 5** | 5.3.2 | Layout (grid, container), komponentë (navbar, modals, butona, forma, tabela), utility (hapësira, display) |
| **Font Awesome** | 6.4.2 | Ikona (përdorues, shportë, zemër, kamion, etj.) |
| **Google Fonts** | – | **Playfair Display** (tituj), **Poppins** (tekst kryesor) |
| **Chart.js** | (i fundit nga CDN) | Admin – grafiku “Shitjet këtë muaj” (shtylla + vijë) |
| **EmailJS (Browser)** | v4 | Dërgimi i emailit të konfirmimit të porosisë nga shfletuesi pas checkout |

- Bootstrap CSS: `https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css`  
- Bootstrap JS: `https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js`  
- Font Awesome: `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css`  
- Google Fonts: `https://fonts.googleapis.com/css2?family=Playfair+Display...&family=Poppins...`  
- Chart.js: `https://cdn.jsdelivr.net/npm/chart.js`  
- EmailJS: `https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js`  

---

## 3. Back-end / server

| Mjeti | Qëllimi |
|-------|---------|
| **json-server** | REST API në `http://localhost:3000`: lexon/shkruan `db.json` për **produkte**, **përdorues**, **porosi**. Përdoret nga dyqani dhe nga admini. |
| **Node.js** | Ekon json-server dhe (opsionalisht) `server.js` |
| **npm** | Instalon varësitë dhe ekzekuton skriptet (`npm start`, `npm run sass`, etj.) |

Opsionale (në projekt por jo të nevojshme për rrjedhën kryesore):

- **Express** – përdoret vetëm nëse ekzekuton `server.js` (server i personalizuar me proxy).
- **http-proxy-middleware** – përdoret vetëm në `server.js` për të përfaqësuar kërkesat API.

---

## 4. Mjetet e build / zhvillimit

| Mjeti | Qëllimi |
|-------|---------|
| **Sass (Dart Sass)** | Kompilon SCSS në CSS: `scss/main.scss` → `css/main.css`, `scss/admin.scss` → `css/admin.css` |
| **npm scripts** | `npm start` (json-server + skedarë statikë), `npm run sass` (watch SCSS), `npm run api-only` (vetëm API) |

---

## 5. Struktura e projektit (skedarët kryesorë)

```
Projekti Final/
├── index.html          # Dyqani (faqja kryesore, produkte, shportë, checkout modals)
├── admin.html          # Admin dashboard (produkte, porosi, klientë)
├── db.json             # Të dhëna: produkte, përdorues, porosi (për json-server)
├── package.json        # Varësitë dhe skriptet
├── server.js           # Opsional – server Express (proxy + statik)
├── css/
│   ├── main.css        # Kompilohet nga scss/main.scss
│   └── admin.css       # Kompilohet nga scss/admin.scss
├── scss/
│   ├── main.scss       # Stilet e dyqanit (importon variables, constants, mixins)
│   ├── admin.scss      # Stilet e adminit
│   ├── _variables.scss # Ngjyra, fontet, hapësirat, etj.
│   ├── _constants.scss # Përmasa fikse, breakpoints
│   └── _mixins.scss    # Mixins SCSS të ripërdorshëm (p.sh. respond-down)
├── js/
│   ├── main.js         # Hyrja e app-it, inicializimi i moduleve
│   ├── api.js          # Thirrjet HTTP te json-server (produkte, përdorues, porosi)
│   ├── storage.js      # localStorage (shporta, përdoruesi aktual)
│   ├── products.js     # Ngarkimi dhe shfaqja e produkteve, quick view
│   ├── cart.js         # Shtim/heqje nga shporta, toast, modal
│   ├── auth.js         # Login, regjistrim, logout, sesioni
│   ├── checkout.js     # Hapat e checkout, vendosja e porosisë, EmailJS
│   └── admin.js        # Admin: dashboard, produkte CRUD, porosi, klientë, kërkim
└── images/             # Imazhet e produkteve dhe hero
```

---

## 6. Çfarë bën secila pjesë (shkurt)

- **HTML**: Struktura e dyqanit dhe e adminit (seksione, modals, forma, tabela).  
- **Bootstrap**: Layout përgjigjës dhe ndërfaqe (navbar, butona, modals, forma, tabela).  
- **SCSS/CSS**: Pamja e personalizuar (ngjyra, fontet, hero, karta, footer, panelet e adminit).  
- **JavaScript**:  
  - **api.js**: Të gjitha kërkesat te json-server (GET/POST/PUT/DELETE për produkte, përdorues, porosi).  
  - **storage.js**: Shporta dhe përdoruesi aktual në `localStorage`.  
  - **products.js**: Merr produktet, i vizaton në karta, quick view.  
  - **cart.js**: Shtim/heqje nga shporta, përditësim numri, shfaqje toasts.  
  - **auth.js**: Regjistrim, login, logout; vetëm `loretabilalli8@gmail.com` mund të hajë adminin.  
  - **checkout.js**: Checkout me hapa, ruajtja e porosisë në API, dërgimi i emailit përmes EmailJS.  
  - **admin.js**: KPI-të e dashboard-it, produkte (shto/ndrysho/fshi), porosi (status, fshi), klientë (listë, fshi), kërkim.  
- **json-server**: Simulon një backend; të dhënat ruhen në `db.json`.  
- **EmailJS**: Dërgon email te pronari kur një porosi përfundon (duhen çelësat tuaj në `checkout.js`).  
- **Chart.js**: Vizaton grafikun “Shitjet këtë muaj” në admin.  

---

## 7. Përmbledhje për profesorin

- **Front-end**: HTML5, CSS3 (nga SCSS), JavaScript (ES6+).  
- **UI framework**: Bootstrap 5.  
- **Ikona**: Font Awesome.  
- **Fontet**: Google Fonts (Playfair Display, Poppins).  
- **Grafikë**: Chart.js (vetëm në admin).  
- **Email**: EmailJS (konfirmimi i porosisë).  
- **Back-end / API**: json-server (REST API mbi `db.json`).  
- **Të dhëna**: JSON (`db.json` për produkte, përdorues, porosi).  
- **Build**: Sass (SCSS → CSS), skriptet npm.  
- **Opsionale**: Node.js, Express, http-proxy-middleware (vetëm nëse përdoret `server.js`).  

Krejt ato që janë listuar këtu janë përdorur në të vërtetë në këtë projekt.
