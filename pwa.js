/* Instalação, estado offline e atualização, independentes da lógica do jogo. */
(() => {
  'use strict';
  const view = document.getElementById('view');
  const dialog = document.getElementById('install-dialog');
  const message = document.getElementById('install-message');
  const standaloneMedia = window.matchMedia('(display-mode: standalone)');
  const isStandalone = () => standaloneMedia.matches || navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let sw = null;
  try { sw = navigator.serviceWorker; } catch { /* Contexto bloqueado: mantém o jogo web. */ }
  const eligible = window.isSecureContext && location.protocol !== 'file:' && Boolean(sw);
  let promptEvent = null, registration = null, ready = false, installed = isStandalone(), applying = false;
  let newVersion = false, failed = false;

  function sync() {
    const install = view.querySelector('[data-pwa="install"]');
    const status = view.querySelector('[data-pwa-status]');
    const update = view.querySelector('[data-pwa="update"]');
    if (install) install.hidden = installed || isStandalone();
    if (status) {
      const text = ready ? (navigator.onLine ? 'Disponível offline' : 'Modo offline') :
        failed ? 'Conecte-se para preparar o modo offline' :
          eligible ? 'Preparando acesso offline…' : '';
      status.hidden = !text;
      status.textContent = text;
    }
    if (update) {
      update.hidden = !newVersion;
      update.disabled = !navigator.onLine || applying;
      update.textContent = applying ? 'Atualizando…' : 'Atualizar jogo';
    }
  }

  function explain() {
    let text;
    if (!window.isSecureContext || location.protocol === 'file:') text = 'Para instalar, abra a versão publicada em HTTPS (por exemplo, na Vercel). Arquivos abertos diretamente da pasta não permitem a instalação da PWA.';
    else if (isIOS) text = 'No Safari, toque no botão Compartilhar, escolha “Adicionar à Tela de Início” (se necessário, role a lista) e confirme. Se aparecer “Abrir como App da Web”, mantenha essa opção ativada.';
    else text = 'No Chrome ou Edge, abra o menu do navegador (⋮ ou …) e procure “Instalar app”, “Instalar Jornada do SUS” ou “Adicionar à Tela de Início”. Se a opção não aparecer, aguarde o carregamento e verifique se seu navegador aceita aplicativos web.';
    message.textContent = text;
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else window.alert(text);
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); promptEvent = event; sync();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null; installed = true; sync();
  });
  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  standaloneMedia.addEventListener?.('change', () => { installed = isStandalone(); sync(); });

  document.addEventListener('click', async event => {
    const action = event.target.closest?.('[data-pwa]')?.dataset.pwa;
    if (!action) return;
    if (action === 'close') { dialog.close?.(); return; }
    if (action === 'install') {
      if (installed || isStandalone()) return;
      const prompt = promptEvent;
      if (!prompt) { explain(); return; }
      promptEvent = null;
      try {
        await prompt.prompt();
        const result = await prompt.userChoice;
        if (result?.outcome === 'accepted') { installed = true; sync(); }
      } catch { explain(); }
    }
    if (action === 'update' && registration?.waiting && navigator.onLine) {
      applying = true; sync();
      try { registration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' }); }
      catch { applying = false; sync(); }
    }
  });

  // O jogo recria o conteúdo de cada tela; atualiza o botão ao retornar à abertura.
  const observer = new MutationObserver(sync);
  observer.observe(view, { childList: true });
  sync();

  if (!eligible || location.protocol === 'file:') return;
  sw.addEventListener('controllerchange', () => {
    ready = Boolean(sw.controller);
    if (applying) { location.reload(); return; }
    newVersion = Boolean(registration?.waiting);
    sync();
  });
  function inspectUpdate() {
    newVersion = Boolean(registration?.waiting && sw.controller);
    sync();
  }
  function watch(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') inspectUpdate();
      if (worker.state === 'redundant' && !sw.controller) { failed = true; sync(); }
    });
  }
  sw.register('./service-worker.js', { scope: './', updateViaCache: 'none' }).then(reg => {
    registration = reg;
    inspectUpdate();
    watch(reg.installing);
    reg.addEventListener('updatefound', () => watch(reg.installing));
    return sw.ready;
  }).then(() => {
    ready = true; failed = false; sync();
  }).catch(() => {
    failed = true; sync();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine && registration) {
      registration.update().catch(() => { });
    }
  });
})();
