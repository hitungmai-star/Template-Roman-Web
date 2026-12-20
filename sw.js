const CACHE_NAME = 'doanhso-v19';
const urlsToCache = [
  './index.html',
  './assets/css/style.css',
  './assets/js/app.js',
  './favicon.png'
];

self.addEventListener('install', event => {
  self.skipWaiting(); // Bắt buộc SW mới kích hoạt ngay lập tức
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('activate', event => {
  // Xóa các cache cũ
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Chiếm quyền điều khiển ngay
  );
});

self.addEventListener('fetch', event => {
  // Chiến lược: Ưu tiên mạng (Network First)
  // Luôn tải bản mới nhất từ server, nếu mất mạng mới dùng Cache
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Có thể update lại cache ở đây nếu muốn, nhưng hiện tại tạm return
        return response;
      })
      .catch(() => {
        // Mất mạng -> fallback về cache
        return caches.match(event.request);
      })
  );
});
