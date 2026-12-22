#!/usr/bin/env node
/* Gerador local. Nunca coloque a chave no site, no Git ou na Vercel.
 * Node.js >= 20, FFmpeg no PATH. Nenhum pacote npm necessário.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');

const ROOT = path.resolve(__dirname, '..');
const CATALOG = 'assets/vozes/catalogo.js';
const PREFIX = '/* Gerado por ferramentas/gerar-vozes.cjs. Sem credenciais. */\nglobalThis.JORNADA_AUDIO_HD = ';
const SAFE_AUDIO = /^assets\/vozes\/[a-z]+\/(apresentacao|resposta-\d{2})-[a-f0-9]{20}\.mp3$/;
const MODEL = 'gemini-3.8-flash-tts';
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const BASE_STYLE = 'Leia exatamente o texto em português brasileiro, com dicção clara, pausas naturais, sem improvisar, sem cantar e sem acrescentar palavras.';
const VOICES = {
    ubs: ['Achird', 'MALE', 'Tom amistoso, acolhedor e próximo da comunidade.'],
    hospital: ['Kore', 'FEMALE', 'Tom profissional, firme, sereno e respeitoso.'],
    caps: ['Leda', 'FEMALE', 'Tom empático, calmo e gentil; sem pressa.'],
    pharmacy: ['Charon', 'MALE', 'Tom explicativo, cuidadoso e paciente.'],
    regulation: ['Aoede', 'FEMALE', 'Tom organizado, claro e cordial.'],
    school: ['Despina', 'FEMALE', 'Tom de professora, alegre, caloroso e didático.'],
    samu: ['Puck', 'MALE', 'Tom seguro, responsável e tranquilo, sem dramatizar.']
};
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const spoken = text => text.replace(/\b192\b/g, 'um, nove, dois');
const styleFor = id => BASE_STYLE + ' ' + VOICES[id][2];

function createPlan(root = ROOT) {
    const context = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'explorar.js'), 'utf8'), context, { filename: 'explorar.js', timeout: 2000 });
    const guides = context.window.JORNADA_GUIDES;
    const used = new Set(), jobs = [];
    for (const [id, g] of Object.entries(guides)) {
        const config = VOICES[id];
        if (!config || !/^[a-z]+$/.test(id) || g.voice?.id !== config[0] || g.voice.gender !== config[1] || used.has(config[0]))
            throw Error('Identidade vocal inválida ou compartilhada: ' + id);
        used.add(config[0]);
        for (const [slot, text] of [['apresentacao', g.intro], ...g.qa.map(([, answer], i) => ['resposta-' + String(i + 1).padStart(2, '0'), answer])]) {
            if (typeof text !== 'string' || !text.trim() || Buffer.byteLength(text, 'utf8') > 5000) throw Error('Texto inválido: ' + id + '/' + slot);
            const speech = spoken(text), voice = config[0], style = styleFor(id);
            const sourceHash = digest(JSON.stringify({ model: MODEL, voice, speech, style, format: 'MP3', bitrate: '64k', rate: 24000 }));
            jobs.push({ key: id + '/' + slot, id, slot, person: g.person, gender: config[1], voice, text, speech, style, sourceHash });
        }
    }
    if (!jobs.length || used.size !== Object.keys(VOICES).length) throw Error('Catálogo de vozes vazio ou inconsistente.');
    return jobs;
}

function readCatalog(root) {
    const raw = fs.readFileSync(path.join(root, CATALOG), 'utf8');
    if (!raw.startsWith(PREFIX) || !raw.trimEnd().endsWith(';')) throw Error('Catálogo inválido; restaure o arquivo original.');
    const catalog = JSON.parse(raw.slice(PREFIX.length).trimEnd().slice(0, -1));
    if (!catalog.entries || typeof catalog.entries !== 'object') throw Error('Entradas do catálogo inválidas.');
    return catalog;
}
function mp3Valid(buf) {
    return Buffer.isBuffer(buf) && buf.length > 128 && (buf.subarray(0, 3).toString() === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0));
}
function wavValid(buf) {
    return Buffer.isBuffer(buf) && buf.length > 44 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WAVE';
}
function existing(root, plan) {
    const previous = readCatalog(root), entries = {};
    for (const job of plan) {
        const e = previous.entries[job.key];
        if (!e || e.text !== job.text || e.voice !== job.voice || e.sourceHash !== job.sourceHash || !SAFE_AUDIO.test(e.path) || !e.path.startsWith('assets/vozes/' + job.id + '/' + job.slot + '-')) continue;
        try { const bytes = fs.readFileSync(path.join(root, e.path)); if (mp3Valid(bytes) && digest(bytes) === e.audioHash) entries[job.key] = e } catch { }
    }
    return entries;
}
function atomicWrite(file, content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp'; fs.writeFileSync(tmp, content); fs.renameSync(tmp, file);
}
function writeCatalog(root, entries) {
    const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
    const revision = Object.keys(sorted).length ? digest(JSON.stringify(sorted)).slice(0, 16) : 'pendente';
    atomicWrite(path.join(root, CATALOG), PREFIX + JSON.stringify({ revision, entries: sorted }, null, 2) + ';\n');
    return revision;
}
function encodeMp3(wav) {
    if (!wavValid(wav)) throw Error('O Gemini não retornou um WAV válido.');
    const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-f', 'wav', '-i', 'pipe:0', '-map', '0:a:0', '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', '-f', 'mp3', 'pipe:1'], {
        input: wav, maxBuffer: 64 * 1024 * 1024, timeout: 120000, windowsHide: true
    });
    if (r.error || r.status !== 0 || !mp3Valid(r.stdout)) throw Error('Falha na conversão MP3. Confira se o FFmpeg está instalado com libmp3lame.');
    return r.stdout;
}
function preflightEncoder() {
    // Testa o conversor com silêncio local de 250 ms, sem chamadas nem gravação.
    const bytes = 12000, b = Buffer.alloc(44 + bytes);
    b.write('RIFF', 0); b.writeUInt32LE(36 + bytes, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(24000, 24); b.writeUInt32LE(48000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(bytes, 40);
    encodeMp3(b);
}
function requestBody(job) {
    return {
        model: MODEL, store: false,
        input: [{ type: 'user_input', content: [{ type: 'text', text: job.speech, annotations: [{ type: 'speech_metadata', style: job.style }] }] }],
        response_format: { type: 'audio', mime_type: 'audio/wav' },
        generation_config: { speech_config: [{ voice: job.voice }] }
    };
}
function extractWav(result) {
    if (result.status && result.status !== 'completed') throw Error('A geração não foi concluída. Verifique a cota e o modelo.');
    const blocks = (result.steps || []).filter(s => s.type === 'model_output').flatMap(s => s.content || []).filter(c => c.type === 'audio');
    const data = blocks.at(-1)?.data;
    if (typeof data !== 'string' || data.length > 80 * 1024 * 1024) throw Error('O Gemini não retornou áudio utilizável.');
    const wav = Buffer.from(data, 'base64');
    if (!wavValid(wav)) throw Error('Resposta de áudio inválida: esperado WAV.');
    return wav;
}
function geminiTransport(key, fetchImpl = fetch) {
    return {
        async synthesize(job) {
            let response;
            try {
                response = await fetchImpl(ENDPOINT, {
                    method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestBody(job)), redirect: 'error', signal: AbortSignal.timeout(180000)
                });
            } catch { throw Error('Não foi possível conectar ao Gemini. Confira a internet e reexecute; não faremos novas tentativas automáticas.'); }
            if (!response.ok) {
                const code = response.status;
                const reason = code === 429 ? 'Cota atingida. Confira os limites em AI Studio e aguarde a renovação.' : code === 401 || code === 403 ? 'Verifique a chave, o projeto Free Tier, a validação do projeto e a disponibilidade do modelo.' : code === 404 ? 'Modelo indisponível para este projeto; confira a lista de modelos no AI Studio.' : code === 400 ? 'Verifique o modelo e a disponibilidade do recurso de voz no seu projeto.' : 'Confira o status do serviço e tente novamente mais tarde.';
                throw Error('Gemini HTTP ' + code + '. ' + reason);
            }
            return extractWav(await response.json());
        }
    };
}
function selectedJobs(plan, mode) {
    return plan.filter(j => mode === 'teste' ? j.id === 'samu' && j.slot === 'apresentacao' : mode === 'apresentacoes' ? j.slot === 'apresentacao' : true);
}
async function generate({ root = ROOT, plan = createPlan(root), mode = 'todos', limit = Infinity, transport, encode = encodeMp3, delayMs = 25000, log = console.log }) {
    const entries = existing(root, plan);
    const selected = selectedJobs(plan, mode);
    const pending = selected.filter(j => !entries[j.key]).slice(0, limit);
    if (!pending.length) { log('Todos os ' + selected.length + ' áudios selecionados já estão gerados e verificados.'); return entries; }
    // Preserva WAV local quando o áudio foi recebido mas a conversão falhar.
    // A pasta não é publicada, nem contém chaves.
    let lastCall = 0;
    for (let i = 0; i < pending.length; i++) {
        const job = pending[i], stash = path.join(root, '.vozes-cache', job.sourceHash + '.wav');
        let wav; try { const saved = fs.readFileSync(stash); if (wavValid(saved)) wav = saved } catch { }
        if (!wav) {
            if (lastCall && delayMs > 0) await sleep(Math.max(0, delayMs - (Date.now() - lastCall)));
            log('Gerando ' + job.person + ' — ' + job.slot + ' (' + (i + 1) + '/' + pending.length + ')...');
            lastCall = Date.now();
            wav = await transport.synthesize(job);
            if (!wavValid(wav)) throw Error('Áudio recebido inválido para ' + job.key + '.');
            atomicWrite(stash, wav);
        }
        const audio = encode(wav);
        if (!mp3Valid(audio)) throw Error('MP3 inválido para ' + job.key + '.');
        const audioHash = digest(audio), filename = job.slot + '-' + digest(job.sourceHash + audioHash).slice(0, 20) + '.mp3';
        const relative = 'assets/vozes/' + job.id + '/' + filename;
        atomicWrite(path.join(root, relative), audio);
        entries[job.key] = { path: relative, text: job.text, voice: job.voice, sourceHash: job.sourceHash, audioHash };
        writeCatalog(root, entries);
        fs.rmSync(stash, { force: true });
        log('Salvo: ' + relative);
    }
    log(Object.keys(entries).length + ' de ' + plan.length + ' áudios no catálogo. Reexecute para completar os que faltam.');
    return entries;
}
function argumentsFor(argv) {
    const opt = { mode: 'planejar', limit: Infinity };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (['--teste', '--todos', '--apresentacoes', '--planejar'].includes(a)) opt.mode = a.slice(2);
        else if (a === '--limite') {
            opt.limit = Number(argv[++i]);
            if (!Number.isSafeInteger(opt.limit) || opt.limit < 1) throw Error('Use --limite com um número inteiro positivo.');
        } else throw Error('Opção desconhecida. Use --planejar, --teste, --apresentacoes, --todos ou --limite N.');
    }
    return opt;
}
function report(plan, entries, opt) {
    const selected = selectedJobs(plan, opt.mode), pending = selected.filter(j => !entries[j.key]).slice(0, opt.limit);
    console.log(MODEL + ' — ' + selected.length + ' falas selecionadas, ' + pending.length + ' a gerar nesta execução.');
    for (const j of selected.filter(j => j.slot === 'apresentacao')) console.log('  ' + j.person + ' | ' + j.voice + ' | ' + j.gender);
    console.log('Texto pendente: ' + pending.reduce((n, j) => n + [...j.speech].length, 0) + ' caracteres (fora instruções de estilo).');
    console.log(Object.keys(entries).length + ' de ' + plan.length + ' MP3 disponíveis.');
    return pending;
}
async function main() {
    const opt = argumentsFor(process.argv.slice(2)), plan = createPlan(), entries = existing(ROOT, plan), pending = report(plan, entries, opt);
    if (opt.mode === 'planejar') { console.log('Simulação: nenhuma chamada à API.'); return; }
    if (!pending.length) return;
    const key = (process.env.GEMINI_API_KEY || '').trim();
    if (!key) throw Error('Chave ausente. Abra GERAR-VOZES.cmd ou configure GEMINI_API_KEY apenas nesta sessão.');
    preflightEncoder();
    console.log('Em geração sequencial, com pausa entre chamadas. Use somente uma chave Free Tier; o script não confirma o tipo de faturamento.');
    await generate({ plan, mode: opt.mode, limit: opt.limit, transport: geminiTransport(key) });
    console.log('MP3 e catálogo prontos para teste. Publique somente os arquivos do jogo; nunca a chave.');
}
if (require.main === module) main().catch(e => {
    console.error('Geração interrompida: ' + e.message);
    console.error('Os áudios concluídos foram mantidos. Reexecute o mesmo comando depois de resolver a causa.');
    process.exitCode = 1;
});
module.exports = { MODEL, createPlan, existing, generate, geminiTransport, spoken, report, requestBody, extractWav, encodeMp3, preflightEncoder, selectedJobs, argumentsFor };
