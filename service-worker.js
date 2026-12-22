/* Atualize VERSION a cada entrega que alterar o jogo, para substituir o cache completo. */
'use strict';
const VERSION = '0.11.1';
// Catálogo contém apenas caminhos de MP3 já gerados, sem segredos.
importScripts('./assets/vozes/catalogo.js');
const CATALOG = globalThis.JORNADA_AUDIO_HD || { revision: 'pendente', entries: {} };
const AUDIO_ASSETS = [...new Set(Object.values(CATALOG.entries || {}).map(e => e.path).filter(p => typeof p === 'string' && /^assets\/vozes\/[a-z]+\/(apresentacao|resposta-\d{2})-[a-f0-9]{20}\.mp3$/.test(p)))];
const AUDIO_REVISION = /^[a-f0-9]{16}$/.test(CATALOG.revision) ? CATALOG.revision : 'pendente';
const PREFIX = 'jornada-sus-shell:';
const CACHE = PREFIX + self.registration.scope + ':' + VERSION + ':' + AUDIO_REVISION;
const ASSETS = [
  './index.html', './styles.css', './conteudo.js', './agentes.js', './historias.js', './explorar.js', './voz.js',
  './mapa.js', './app.js', './pwa.js', './manifest.webmanifest',
  './assets/cidade.webp', './assets/abertura.webp', './assets/avatares.webp', './assets/veiculos.webp', './assets/pedestres.webp',
  './assets/historias/casa.webp', './assets/historias/visita.webp',
  './assets/historias/escola.webp', './assets/historias/acao-escola.webp',
  './assets/explorar/ubs.webp', './assets/explorar/hospital.webp', './assets/explorar/caps.webp', './assets/explorar/pharmacy.webp', './assets/explorar/school.webp', './assets/explorar/regulation.webp', './assets/explorar/samu.webp', './assets/explorar/cidade.webp',
  './assets/logo-prefeitura.webp', './assets/logo-semus.webp',
  './assets/icons/jornada-192.png', './assets/icons/jornada-512.png',
  './assets/icons/jornada-maskable-512.png', './assets/icons/jornada-180.png',
  './assets/icons/jornada-32.png', './assets/vozes/catalogo.js',
  ...AUDIO_ASSETS.map(path => './' + path)
];
const AUDIO_URLS = new Set(AUDIO_ASSETS.map(path => new URL('./' + path, self.registration.scope).href));
const URLS = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));
const HOME = new URL('./index.html', self.registration.scope).href;
const ROOT = new URL('./', self.registration.scope).href;

// Instala de maneira integral: se um recurso falhar, a versão anterior continua ativa.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...URLS].map(url => new Request(url, { cache: 'reload', credentials: 'same-origin' })));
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

// Safari/iOS e outros players podem pedir trechos de áudio. O cache guarda o MP3 completo.
async function audioRange(response, header) {
  const blob = await response.blob(), size = blob.size;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  const invalid = () => new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size, 'Accept-Ranges': 'bytes' } });
  if (!match || (!match[1] && !match[2]) || !size) return invalid();
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]); if (!Number.isSafeInteger(suffix) || suffix <= 0) return invalid();
    start = Math.max(0, size - suffix); end = size - 1;
  } else {
    start = Number(match[1]); end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return invalid();
  }
  const chunk = blob.slice(start, end + 1, 'audio/mpeg');
  return new Response(chunk, { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(chunk.size), 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Accept-Ranges': 'bytes' } });
}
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
    if (cached) {
      const range = request.headers?.get('Range');
      if (range && AUDIO_URLS.has(normalized.href)) return audioRange(cached, range);
      return cached;
    }
    try { return await fetch(request); }
    catch {
      return new Response('Arquivo indisponível offline. Conecte-se à internet e abra o jogo novamente.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
