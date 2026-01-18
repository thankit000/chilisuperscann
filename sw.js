const CACHE_NAME = 'chili-app-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/styless.css', // ตรวจสอบชื่อไฟล์ให้ตรงกับที่ในเครื่องคุณ (เห็นในรูปชื่อ styless.css)
  '/app.js',
  '/icon-192.png',
  '/icon-512.png'
];

// ขั้นตอนติดตั้งและเก็บไฟล์ลง Cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// ขั้นตอนดึงข้อมูล (ช่วยให้เปิดแอปตอน Offline ได้)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response; // คืนค่าจาก Cache
        }
        return fetch(event.request); // หรือดึงจาก Internet
      })
  );
});