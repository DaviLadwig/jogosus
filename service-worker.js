/* Atualize VERSION a cada entrega que alterar o jogo, para substituir o cache completo. */
'use strict';
const VERSION = '0.7.1';
const PREFIX = 'jornada-sus-shell:';
const CACHE = PREFIX + self.registration.scope + ':' + VERSION;
const ASSETS = [
  './index.html', './styles.css', './conteudo.js', './agentes.js',
  './mapa.js', './app.js', './pwa.js', './manifest.webmanifest',
  './assets/cidade.webp', './assets/abertura.webp', './assets/avatares.webp', './assets/veiculos.webp',
  './assets/logo-prefeitura.webp', './assets/logo-semus.webp',
  './assets/icons/jornada-192.png', './assets/icons/jornada-512.png',
  './assets/icons/jornada-maskable-512.png', './assets/icons/jornada-180.png',
  './assets/icons/jornada-32.png'
];
const URLS = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));
const HOME = new URL('./index.html', self.registration.scope).href;
const ROOT = new URL('./', self.registration.scope).href;

// Instala de maneira integral: se um recurso falhar, a versão anterior continua ativa.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...URLS].map(url => new Request(url, {cache: 'reload', credentials: 'same-origin'})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const scopePrefix = PREFIX + self.registration.scope + ':';
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(scopePrefix) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Atualiza somente após ação do usuário (ou fechamento de todas as abas).
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const normalized = new URL(url.href);
  normalized.search = '';
  normalized.hash = '';
  const eligibleNav = request.mode === 'navigate' && (normalized.href === ROOT || normalized.href === HOME);
  if (!eligibleNav && !URLS.has(normalized.href)) return;
  // Sempre entrega os arquivos da mesma versão; nunca guarda URLs externas ou dados pessoais.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(eligibleNav ? HOME : normalized.href);
    if (cached) return cached;
    try { return await fetch(request); }
    catch {
      return new Response('Arquivo indisponível offline. Conecte-se à internet e abra o jogo novamente.', {
        status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}
      });
    }
  })());
});
