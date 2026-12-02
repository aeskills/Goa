# Goa X Adobe Express for Education

A responsive single-page web application built with vanilla HTML5, CSS3, and modern JavaScript modules. No build steps, no package managers, and zero dependencies — fully hostable directly on GitHub Pages.

Designed with the exact visual design system, typography, colors, and components of the [AIM Portal](https://aeskills.github.io/AIM/) and structured with the information architecture of the Goa education portal.

---

## Table of Contents
1. [Key Features](#key-features)
2. [Folder Structure](#folder-structure)
3. [Configuration Guide (`js/config.js`)](#configuration-guide-jsconfigjs)
   - [Editing Project Name](#editing-project-name)
   - [Adding Tutorial Videos](#adding-tutorial-videos)
   - [Adding / Editing Activity Cards](#adding--editing-activity-cards)
   - [Store & Portal Links](#store--portal-links)
   - [Replacing Images & Assets](#replacing-images--assets)
4. [Data Layer & Google Sheets Integration](#data-layer--google-sheets-integration)
   - [Switching Data Source](#switching-data-source)
   - [Mock JSON Schema](#mock-json-schema)
   - [Google Sheets & Apps Script Setup](#google-sheets--apps-script-setup)
5. [Hosting on GitHub Pages](#hosting-on-github-pages)
6. [PWA Installation](#pwa-installation)
7. [Accessibility & Testing](#accessibility--testing)

---

## Key Features
- **App-Like SPA Architecture**: Single app shell with smooth client-side hash routing (`#/student`, `#/student/login`, `#/educator/cpd`, etc.), smooth view transitions, and zero full-page reloads.
- **AIM Design System**: Faithful reuse of AIM's color palette (Adobe Red `#eb1000`, Indigo Accent `#5448ff`, Slate typography), glassmorphic header, button styles, cards, modals, and animations.
- **Adaptive Brand Name**: The exact project name `"Goa X Adobe Express for Education"` stays cleanly on one desktop line and wraps gracefully without awkward truncation down to 360px mobile viewports.
- **Student Login Flow**: Full 4-step interactive credentials retrieval with searchable combobox (accessible type-ahead), district filtering, class selection, name or roll number search, and copyable credentials modal.
- **Security & Privacy**: Client-side rate-limiting on searches and credential reveals; student credentials are only fetched individually on demand and never cached by the Service Worker.
- **Video Fallback Slots**: Responsive 16:9 `<VideoPlayer>` component displays polished "Tutorial video coming soon" slots when URLs are empty, and seamlessly embeds YouTube, Vimeo, Google Drive, or MP4 files when URLs are provided.

---

## Folder Structure

```
├── index.html                   # Single app shell entry point
├── manifest.webmanifest         # PWA Web App Manifest
├── sw.js                        # Progressive Web App Service Worker (shell caching)
├── css/
│   ├── theme.css                # AIM design tokens, variables, resets & animations
│   ├── components.css           # Button, Card, Modal, SearchableSelect, Video styles
│   └── app.css                  # App shell, Navbar, Drawer, Bottom Nav, Views & Responsive
├── js/
│   ├── main.js                  # App bootstrap, PWA registration, route setup
│   ├── router.js                # Client-side hash router with transitions & title updates
│   ├── config.js                # Central configuration (ALL editable content lives here)
│   ├── components/              # Reusable front-end components
│   │   ├── Navbar.js            # Sticky header, mobile drawer & bottom tab bar
│   │   ├── Footer.js            # Site footer with section links
│   │   ├── Modal.js             # Accessible modal with focus trap & scroll lock
│   │   ├── Toast.js             # Polite notification toasts ("Copied!")
│   │   ├── Skeleton.js          # Loading pulse skeletons
│   │   ├── VideoPlayer.js       # Reusable 16:9 video player / coming-soon slot
│   │   ├── ContentCard.js       # Action cards for AIM and CPD portals
│   │   ├── AppDownload.js       # Shared app download view (QR codes + store links)
│   │   └── SearchableSelect.js  # Accessible type-ahead combobox
│   ├── services/
│   │   ├── credentialsService.js# Credentials facade & client rate-limiting
│   │   └── adapters/
│   │       ├── mockAdapter.js   # Local JSON adapter (data/mock/)
│   │       └── sheetsAdapter.js # Google Sheets / Apps Script adapter
│   ├── utils/                   # DOM, icon, clipboard, and brand helpers
│   └── views/                   # Single-page view modules (lazy loaded)
│       ├── studentHome.js
│       ├── studentLogin.js
│       ├── studentActivities.js
│       ├── appDownload.js
│       ├── educatorHome.js
│       ├── educatorLogin.js
│       ├── educatorCpd.js
│       └── notFound.js
├── data/
│   └── mock/
│       ├── schools.json         # Mock Goa schools & classes
│       └── students.json        # Mock student records
└── assets/
    └── img/                     # Logos, thumbnails, QR codes, icons, and favicon
```

---

## Configuration Guide (`js/config.js`)

All editable content lives in **`js/config.js`**. You do not need to edit HTML or JavaScript view files to update content.

### Editing Project Name
The project name is defined as a constant at the top of `js/config.js`:
```javascript
export const APP_NAME = 'Goa X Adobe Express for Education';
export const APP_SHORT_NAME = 'Goa X Adobe Express';
```
Changing this constant automatically updates the desktop navbar brand, mobile drawer header, footer, `document.title`, and metadata.

> **Note on static tags in `index.html`**: Because search engine crawlers and social share previews do not execute JavaScript, also update the 6 marked lines in `index.html` and `manifest.webmanifest` if you ever permanently rename the project.

### Adding Tutorial Videos
Video URLs come from the `VIDEOS` object in `js/config.js`:
```javascript
const VIDEOS = {
  studentLogin: 'https://www.youtube.com/watch?v=YOUR_STUDENT_VIDEO_ID',
  studentAppHelp: '',   // Empty = uses studentLogin video
  educatorLogin: 'https://www.youtube.com/watch?v=YOUR_TEACHER_VIDEO_ID',
  educatorCpd: 'https://www.youtube.com/watch?v=YOUR_CPD_VIDEO_ID',
  educatorAppHelp: '',  // Empty = uses educatorLogin video
};
```
- **Empty (`''`)**: Renders a polished 16:9 slot with a play icon and "Tutorial video coming soon".
- **Supported URLs**: YouTube (`youtube.com/watch?v=...`, `youtu.be/...`, shorts), Google Drive preview links (`drive.google.com/file/d/.../view`), Vimeo, or direct `.mp4` / `.webm` video URLs.

### Adding / Editing Activity Cards
Activity cards for the Student Activities page are configured in `CONFIG.student.activities.cards`:
```javascript
cards: [
  {
    title: 'AIM',
    description: 'Explore interactive activities, quizzes and learning tasks...',
    thumbnail: 'assets/img/aim-thumbnail.png',
    thumbnailAlt: 'AIM activity portal preview',
    href: 'https://aeskills.github.io/AIM/',
    cta: 'Open Portal',
    badge: 'Activity Portal',
    badgeVariant: 'red', // 'red' | 'blue' | 'teal' | 'amber'
  },
  // To add a new card, simply append an object here!
]
```

### Store & Portal Links
App Store, Google Play, and portal URLs are defined in `LINKS`:
```javascript
const LINKS = {
  googlePlay: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
  appStore: 'https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863',
  adobeExpressWeb: 'https://new.express.adobe.com/',
  aim: 'https://aeskills.github.io/AIM/',
  cpd: 'https://aeskills.github.io/CPD/?/goa',
};
```

### Replacing Images & Assets
To replace placeholder assets with official creative files, simply overwrite the corresponding file in `assets/img/`:
- **Logo**: `assets/img/logo.png` (Recommended: square PNG, min 128×128px)
- **Student Activities Thumbnail**: `assets/img/aim-thumbnail.png` (16:9 ratio, min 640×360px)
- **Teacher CPD Thumbnail**: `assets/img/cpd-thumbnail.png` (16:9 ratio, min 640×360px)
- **Android QR Code**: `assets/img/qr-android.png` (Square, crisp black on white, min 512×512px)
- **iOS QR Code**: `assets/img/qr-ios.png` (Square, crisp black on white, min 512×512px)

---

## Data Layer & Google Sheets Integration

The application isolates all credential lookups inside `js/services/credentialsService.js` and interchangeable adapters (`js/services/adapters/`).

### Switching Data Source
In `js/config.js`, change:
```javascript
DATA_SOURCE: 'mock', // Change to 'sheets' to connect live Google Sheets
```

### Mock JSON Schema

#### `data/mock/schools.json`:
```json
[
  {
    "id": "sch-001",
    "name": "Government High School, Panaji",
    "district": "North Goa",
    "block": "Tiswadi",
    "classes": [
      { "id": "cls-6", "label": "Class 6" },
      { "id": "cls-7", "label": "Class 7" }
    ]
  }
]
```

#### `data/mock/students.json`:
```json
[
  {
    "id": "STU-001-6-01",
    "schoolId": "sch-001",
    "classId": "cls-6",
    "name": "Aarav Naik",
    "rollNo": "1",
    "admissionNo": "ADM-P01",
    "password": "GoaExpress#2025"
  }
]
```

### Google Sheets & Apps Script Setup

When deploying with a real Google Spreadsheet, configure a Google Apps Script Web App.

#### 1. Spreadsheet Structure
Create two tabs in your Google Sheet:
- **Schools Tab** (`Schools`):
  - Column A: `id` (e.g., `sch-001`)
  - Column B: `name` (e.g., `Government High School, Panaji`)
  - Column C: `district` (e.g., `North Goa`)
  - Column D: `classes` (JSON string or comma-separated, e.g., `Class 6,Class 7,Class 8`)
- **Students Tab** (`Students`):
  - Column A: `id` (Student ID, e.g., `STU-001`)
  - Column B: `schoolId` (e.g., `sch-001`)
  - Column C: `classId` (e.g., `cls-6`)
  - Column D: `name` (Student Full Name)
  - Column E: `rollNo` (e.g., `1`)
  - Column F: `admissionNo` (Optional, e.g., `ADM-001`)
  - Column G: `password` (Confidential password)

#### 2. Apps Script Dispatcher (`Code.gs`)
```javascript
function doGet(e) {
  var action = e.parameter.action;
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (action === 'getSchools') {
    var query = (e.parameter.query || '').toLowerCase();
    // Return array of { id, name, district }
  } else if (action === 'getClasses') {
    var schoolId = e.parameter.schoolId;
    // Return array of { id, label }
  } else if (action === 'getStudents') {
    var schoolId = e.parameter.schoolId;
    var classId = e.parameter.classId;
    var query = (e.parameter.query || '').toLowerCase();
    // Return array of { id, name, rollNo, admissionNo }
    // IMPORTANT: DO NOT return the password column here!
  } else if (action === 'getCredentials') {
    var studentId = e.parameter.studentId;
    // Look up student by studentId and return { studentId, password, name }
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
```

#### 3. Update `js/config.js`:
```javascript
DATA_SOURCE: 'sheets',
dataSources: {
  sheets: {
    endpoint: 'https://script.google.com/macros/s/AKfycbx.../exec',
    timeoutMs: 15000,
  }
}
```

---

## Hosting on GitHub Pages

1. Push this repository to GitHub.
2. In your repository, go to **Settings** → **Pages**.
3. Under **Branch**, select `main` (or `master`) and directory `/ (root)`.
4. Click **Save**.
5. Your application will be live at:
   `https://<your-username>.github.io/<repository-name>/`

Because this application uses standard client-side hash routing (`#/student`, etc.), no 404 rewrite hacks or build pipelines are required!

---

## PWA Installation

The application includes a `manifest.webmanifest` and `sw.js` Service Worker. Users on Android, iOS, Windows, and macOS can install it directly to their home screens or desktop application menus.

- While testing locally on `localhost`, service worker registration is disabled by default in `js/config.js` (`pwa.registerOnLocalhost: false`) to avoid cached files masking your edits.

---

## Accessibility & Testing
- **Contrast**: Text colors meet WCAG AA standards against pure white card surfaces and soft page backgrounds.
- **Keyboard Navigation**: The combobox and modal feature full keyboard trapping, `Escape` key listeners, and accessible `aria-expanded` / `aria-activedescendant` states.
- **Screen Reader Announcements**: An invisible polite `aria-live` region announces route navigation and combobox search result counts.
