// Service Worker для PWA приложения
// Кеширует все и работает offline

const CACHE_NAME = 'krepya-karty-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Установка Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// Активирование Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Обработка запросов (кеширование при наличии, сеть при наличии интернета)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Вернуть из кеша если есть
      if (response) {
        return response;
      }

      return fetch(event.request).then(response => {
        // Не кешировать не-200 ответы
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // Клонировать ответ
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseToCache);
        });

        return response;
      });
    }).catch(() => {
      // Если нет интернета и нет в кеше, вернуть index.html
      return caches.match('/index.html');
    })
  );
});
