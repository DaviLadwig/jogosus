/* Testes locais, sem chave e sem rede. Os arquivos simulados ficam em pasta temporária. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const g = require('./gerar-vozes.cjs');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jornada-tts-test-'));
function makeWav() {
    const n = 12000, b = Buffer.alloc(44 + n);
    b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(24000, 24); b.writeUInt32LE(48000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
    return b;
}
async function run() {
    fs.cpSync(root, tmp, { recursive: true, filter: src => !src.includes('.vozes-cache') && !src.endsWith('.tmp') });
    const plan = g.createPlan(tmp);
    assert.equal(plan.length, 45);
    assert.equal(plan.filter(j => j.slot === 'apresentacao').length, 7);
    assert.equal(new Set(plan.map(j => j.voice)).size, 7);
    assert.equal(plan.filter(j => j.slot === 'apresentacao' && j.gender === 'MALE').length, 3);
    assert.equal(plan.filter(j => j.slot === 'apresentacao' && j.gender === 'FEMALE').length, 4);
    const wav = makeWav(), mp3 = g.encodeMp3(wav);
    g.preflightEncoder();
    let calls = 0;
    const t = g.geminiTransport('TESTE-LOCAL', async (url, opts) => {
        assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/interactions');
        assert.equal(opts.headers['x-goog-api-key'], 'TESTE-LOCAL');
        const body = JSON.parse(opts.body); assert.equal(body.model, g.MODEL); assert.equal(body.store, false);
        assert.equal(body.response_format.mime_type, 'audio/wav');
        assert.ok(body.input[0].content[0].annotations[0].style.includes('português brasileiro'));
        calls++;
        return { ok: true, json: async () => ({ status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'audio', data: wav.toString('base64') }] }] }) };
    });
    const opt = { root: tmp, plan, transport: t, delayMs: 0, encode: () => mp3, log: () => { } };
    let entries = await g.generate({ ...opt, mode: 'teste' });
    assert.equal(Object.keys(entries).length, 1); assert.ok(entries['samu/apresentacao']);
    assert.equal(calls, 1);
    entries = await g.generate({ ...opt, mode: 'apresentacoes' });
    assert.equal(Object.keys(entries).length, 7); assert.equal(calls, 7);
    // Cota atingida: nenhuma chamada repetida, catálogo mantido.
    const quota = g.geminiTransport('TESTE-LOCAL', async () => ({ ok: false, status: 429 }));
    await assert.rejects(g.generate({ ...opt, transport: quota, mode: 'todos' }), /429/);
    assert.equal(Object.keys(g.existing(tmp, plan)).length, 7);
    // Falha de conversão após a resposta: WAV salvo, reexecução não chama API.
    await assert.rejects(g.generate({ ...opt, mode: 'todos', limit: 1, encode: () => { throw Error('conversão simulada') } }), /conversão simulada/);
    assert.equal(calls, 8);
    entries = await g.generate({ ...opt, mode: 'todos', limit: 1 });
    assert.equal(calls, 8); assert.equal(Object.keys(entries).length, 8);
    entries = await g.generate({ ...opt, mode: 'todos' });
    assert.equal(calls, 45); assert.equal(Object.keys(entries).length, 45);
    await g.generate({ ...opt, mode: 'todos' }); assert.equal(calls, 45);
    assert.equal(Object.keys(g.existing(tmp, plan)).length, 45);
    // Leitura dos 80 recursos no cache PWA, com os arquivos realmente gerados no teste.
    const hooks = {}, cached = new Map();
    const scope = 'https://jornada.test/';
    const sw = {
        URL, Set, Response, Request, console,
        self: { registration: { scope }, location: { origin: 'https://jornada.test' }, clients: { claim: async () => { } }, addEventListener: (event, cb) => hooks[event] = cb },
        caches: {
            open: async () => ({
                addAll: async requests => {
                    for (const req of requests) {
                        const rel = new URL(req.url).pathname.slice(1);
                        const bytes = fs.readFileSync(path.join(tmp, rel));
                        cached.set(req.url, new Response(bytes));
                    }
                }, match: async key => cached.get(key)?.clone()
            }), keys: async () => []
        },
        fetch: async () => { throw Error('Offline simulado') }
    };
    sw.importScripts = rel => vm.runInContext(fs.readFileSync(path.join(tmp, rel), 'utf8'), ctx);
    const ctx = vm.createContext(sw);
    vm.runInContext(fs.readFileSync(path.join(tmp, 'service-worker.js'), 'utf8'), ctx);
    let done; hooks.install({ waitUntil: p => done = p }); await done;
    assert.equal(cached.size, 80);
    let reply;
    hooks.fetch({ request: new Request(scope + entries['samu/apresentacao'].path, { headers: { Range: 'bytes=0-127' } }), respondWith: p => reply = p });
    const partial = await reply; assert.equal(partial.status, 206); assert.equal((await partial.arrayBuffer()).byteLength, 128);
    // O player reconhece os 45 áudios e para ao sair.
    let played = 0, paused = 0;
    const window = {
        addEventListener: () => { }, Audio: class {
            constructor(src) { this.src = src }
            addEventListener() { }; play() { played++; return Promise.resolve() }; pause() { paused++ }
        }
    };
    const vc = vm.createContext({ window, document: { addEventListener: () => { } }, console });
    vm.runInContext(fs.readFileSync(path.join(tmp, 'explorar.js'), 'utf8'), vc);
    // Em navegador, window e globalThis são o mesmo objeto.
    window.JORNADA_AUDIO_HD = { entries };
    vm.runInContext(fs.readFileSync(path.join(tmp, 'voz.js'), 'utf8'), vc);
    for (const guide of Object.values(window.JORNADA_GUIDES)) {
        assert.ok(window.JORNADA_VOICE.available(guide));
        for (let i = 0; i < guide.qa.length; i++)assert.ok(window.JORNADA_VOICE.available(guide, i));
    }
    assert.ok(window.JORNADA_VOICE.speak(window.JORNADA_GUIDES.samu));
    window.JORNADA_VOICE.stop(); assert.equal(played, 1); assert.equal(paused, 1);
    // Corromper um MP3 invalida apenas aquela entrada.
    fs.writeFileSync(path.join(tmp, entries['samu/apresentacao'].path), 'inválido');
    assert.equal(Object.keys(g.existing(tmp, plan)).length, 44);
    console.log('OK: 45 falas / 7 vozes / conversão MP3 / API simulada / retomada / cota / 80 arquivos offline / Range / player.');
}
run().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => fs.rmSync(tmp, { recursive: true, force: true }));
