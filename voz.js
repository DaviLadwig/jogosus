/* Reprodução de MP3 Gemini TTS pré-gerados. Nunca chama a API em tempo de jogo. */
(() => {
    'use strict';
    const supported = () => typeof window.Audio === 'function';
    let generation = 0, current = null, state = 'idle';
    const manifest = window.JORNADA_AUDIO_HD?.entries || {};
    function entryFor(guide, index = null) {
        const id = guide?.id, slot = Number.isInteger(index) ? 'resposta-' + String(index + 1).padStart(2, '0') : 'apresentacao';
        const text = Number.isInteger(index) ? guide?.qa?.[index]?.[1] : guide?.intro;
        const entry = manifest[id + '/' + slot];
        if (!entry || !text || entry.text !== text || entry.voice !== guide.voice?.id || typeof entry.path !== 'string' || !entry.path.startsWith('assets/vozes/' + id + '/' + slot + '-') || !/^assets\/vozes\/[a-z]+\/(apresentacao|resposta-\d{2})-[a-f0-9]{20}\.mp3$/.test(entry.path)) return null;
        return entry;
    }
    function available(guide, index = null) { return supported() && Boolean(entryFor(guide, index)) }
    function stop() {
        generation++; const audio = current; current = null; state = 'idle';
        if (audio) { try { audio.pause(); audio.removeAttribute?.('src'); audio.load?.() } catch { } }
    }
    function speak(guide, index = null, status = () => { }) {
        stop();
        if (!supported()) { status('A reprodução de áudio não está disponível neste aparelho.'); return false }
        const entry = entryFor(guide, index);
        if (!entry) { status('Áudio HD ainda não gerado. Leia o texto.'); return false }
        const token = generation;
        const active = () => token === generation;
        let audio;
        try {
            audio = new window.Audio(entry.path); current = audio; state = 'loading';
            audio.preload = 'auto';
            const fail = message => { if (!active()) return; stop(); status(message) };
            audio.addEventListener('playing', () => { if (active()) { state = 'playing'; status('Falando…') } });
            audio.addEventListener('waiting', () => { if (active()) { state = 'loading'; status('Preparando o áudio HD…') } });
            audio.addEventListener('ended', () => { if (active()) { current = null; state = 'idle'; status('Narração concluída.') } });
            audio.addEventListener('error', () => fail('Não foi possível carregar o áudio HD. Leia o texto ou tente novamente.'));
            status('Preparando o áudio HD…');
            // Chamado diretamente no gesto de entrada / seleção. Sem aguardar requisição de síntese.
            const p = audio.play();
            if (p && typeof p.catch === 'function') p.catch(error => fail(error?.name === 'NotAllowedError' ? 'Toque em Ouvir para iniciar o áudio.' : 'Não foi possível reproduzir o áudio HD. Leia o texto ou tente novamente.'));
            return true;
        } catch { stop(); status('Não foi possível reproduzir o áudio HD. Leia o texto.'); return false }
    }
    window.JORNADA_VOICE = { supported, available, stop, speak, active: () => state !== 'idle' };
    window.addEventListener?.('pagehide', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
})();
