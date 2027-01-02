const CACHE_NAME = 'ql-gdnn-hoaian-v1.7-r2';
const ASSETS = [
  './',
  './index.html',
  './in-chung-chi.html',
  './manifest.json',
  './css/style.css',
  './css/ui-menu-win11.css',
  './css/chuyenmon.css',
  './css/print.css',
  './assets/logo-gdnn.svg',
  './assets/header-campus-bg.svg',
  "./assets/slides/slide_01.svg",
  "./assets/slides/slide_02.svg",
  "./assets/slides/slide_03.svg",
  "./assets/slides/slide_04.svg",
  "./assets/slides/slide_05.svg",
  "./assets/slides/slide_06.svg",
  "./assets/slides/slide_07.svg",
  "./assets/slides/slide_08.svg",
  "./assets/slides/slide_09.svg",
  "./assets/slides/slide_10.svg",
  "./assets/slides/banner_01.jpg",
  "./assets/slides/banner_02.jpg",
  "./assets/slides/banner_03.jpg",
  "./assets/slides/banner_04.jpg",
  "./assets/slides/banner_05.jpg",
  "./assets/slides/banner_06.jpg",
  "./assets/slides/banner_07.jpg",
  "./assets/slides/banner_08.jpg",
  "./assets/slides/banner_09.jpg",
  "./assets/slides/banner_10.jpg",
  "./assets/slides/banner_11.jpg",
  "./assets/slides/banner_12.jpg",
  "./assets/slides/banner_13.jpg",
  './icons/icon.svg',
  './js/data-catalog.js',
  './js/tt77-catalog.js',
  './js/sample-data.js',
  './js/db.js',
  './js/supabase-sync.js',
  './js/qr-gen.js',
  './js/auth.js',
  './js/workflow.js',
  './js/signature.js',
  './js/file-saver.js',
  './js/cert-engine.js',
  './js/raw-student-converter.js',
  './js/admission-board.js',
  './js/exam-bank.js',
  './js/ooxml-export.js',
  './js/docs-templates.js',
  './js/lesson-ai-engine.js',
  './js/ppct-engine.js',
  './js/word2010-editor.js',
  './assets/book-cover-art.png',
  './js/cover-art.js',
  './js/schedule-60days.js',
  './js/teacher-books.js',
  './js/staff-hr.js',
  './js/library-workflow.js',
  './js/center-records.js',
  './js/template-hub.js',
  './js/class-vouchers.js',
  './js/notifications.js',
  './js/agency-hub.js',
  './js/search-engine.js',
  './js/ui-menu-win11.js',
  './js/lich-van-nien.js',
  './js/chuyenmon.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
