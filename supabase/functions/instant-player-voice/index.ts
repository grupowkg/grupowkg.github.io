const origin = 'https://player.wkgplay.com.br';
const cors = {
  'access-control-allow-origin': origin,
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  vary: 'Origin',
  'cache-control': 'no-store',
};
const reply = (status: number, data: unknown) => Response.json(data, { status, headers: cors });
const voices: Record<string, { id: string; style: string }> = {
  puck: {
    id: 'Puck',
    style: 'Fale em português brasileiro, com voz masculina madura, grave, energética e clara. Faça uma locução curta de academia, sem música e sem efeitos.',
  },
  kore: {
    id: 'Kore',
    style: 'Fale em português brasileiro, com voz feminina clara, energética e convidativa. Faça uma locução curta de academia, sem música e sem efeitos.',
  },
};
const stations: Record<string, { id: number; name: string; mediaPath: string; uploadFolder: string; playlistId: number }> = {
  'wkg-play-fitness': {
    id: 42,
    name: 'WKG Play Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Fitness',
    playlistId: 1382,
  },
  tecfit: {
    id: 137,
    name: 'Tecfit',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Tecfit',
    playlistId: 1383,
  },
  'ad-fintess': {
    id: 3,
    name: 'AD Fintess',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas AD Fintess',
    playlistId: 1400,
  },
  vidativa: {
    id: 41,
    name: 'Vidativa',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Vidativa',
    playlistId: 1401,
  },
  atittude: {
    id: 68,
    name: 'Atittude',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Atittude',
    playlistId: 1402,
  },
  'ct-ruy-bouchardet': {
    id: 9,
    name: 'CT Ruy Bouchardet',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas CT Ruy Bouchardet',
    playlistId: 1403,
  },
  'dark-gym': {
    id: 10,
    name: 'Dark Gym',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Dark Gym',
    playlistId: 1404,
  },
  endurance: {
    id: 63,
    name: 'Endurance',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Endurance',
    playlistId: 1405,
  },
  'fenix-academia': {
    id: 89,
    name: 'Fenix Academia',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Fenix Academia',
    playlistId: 1406,
  },
  'greyce-clinica-de-performance': {
    id: 58,
    name: 'Greyce Clinica de Performance',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Greyce Clinica de Performance',
    playlistId: 1407,
  },
  'house-fitness': {
    id: 13,
    name: 'House Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas House Fitness',
    playlistId: 1408,
  },
  khiper: {
    id: 18,
    name: 'Khiper',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Khiper',
    playlistId: 1409,
  },
  'lets-prime': {
    id: 19,
    name: 'Lets Prime',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Lets Prime',
    playlistId: 1410,
  },
  'belo-gym': {
    id: 127,
    name: 'Belo Gym',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Belo Gym',
    playlistId: 1412,
  },
  'level-up': {
    id: 20,
    name: 'Level Up',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Level Up',
    playlistId: 1413,
  },
  'nova-fitness': {
    id: 57,
    name: 'Nova Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Nova Fitness',
    playlistId: 1414,
  },
  stetica: {
    id: 34,
    name: 'Stetica',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Stetica',
    playlistId: 1415,
  },
  'studio-dez': {
    id: 35,
    name: 'Studio Dez',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Studio Dez',
    playlistId: 1416,
  },
  'espaco-fitness': {
    id: 12,
    name: 'Espaco Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Espaco Fitness',
    playlistId: 1417,
  },
  'studio-fitness': {
    id: 36,
    name: 'Studio Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Studio Fitness',
    playlistId: 1418,
  },
  'total-fit': {
    id: 39,
    name: 'Total Fit',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Total Fit',
    playlistId: 1419,
  },
  'world-fitness': {
    id: 43,
    name: 'World Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas World Fitness',
    playlistId: 1420,
  },
  'irece-fitness': {
    id: 132,
    name: 'Irece Fitness',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Irece Fitness',
    playlistId: 1421,
  },
  'ct-brucutus-paixao': {
    id: 126,
    name: 'CT Brucutus Paixao',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas CT Brucutus',
    playlistId: 1422,
  },
  corpoemente_play: {
    id: 45,
    name: 'Corpo e Mente Play',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Corpo e Mente',
    playlistId: 1423,
  },
  mais: {
    id: 24,
    name: 'Mais',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Mais',
    playlistId: 1424,
  },
  'placidio-team-jiu-jitsu': {
    id: 69,
    name: 'Placidio Team Jiu-Jitsu',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Placidio Team',
    playlistId: 1425,
  },
  'corpo-perfeito': {
    id: 6,
    name: 'Corpo Perfeito',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Corpo Perfeito',
    playlistId: 1426,
  },
  movimento: {
    id: 28,
    name: 'Movimento',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Movimento',
    playlistId: 1398,
  },
  'iron-pagani': {
    id: 108,
    name: 'Iron Pagani',
    mediaPath: '/var/azuracast/stations/wkg_play/media',
    uploadFolder: '00 - Spots Clientes/Locucoes Instantaneas Iron Pagani',
    playlistId: 1399,
  },
};
let lastRequestAt = 0;

const findAudio = (value: unknown): string | null => {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.data === 'string' && candidate.data.length > 1000) return candidate.data;
  for (const child of Object.values(candidate)) {
    const audio = findAudio(child);
    if (audio) return audio;
  }
  return null;
};

const isMp3 = (encoded: string) => {
  try {
    const header = atob(encoded.slice(0, 24));
    return header.startsWith('ID3') || (header.charCodeAt(0) === 0xff && (header.charCodeAt(1) & 0xe0) === 0xe0);
  } catch {
    return false;
  }
};

const decodeWave = (encoded: string) => {
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 44 || String.fromCharCode(...bytes.slice(0, 4)) !== 'RIFF' || String.fromCharCode(...bytes.slice(8, 12)) !== 'WAVE') return null;
    let offset = 12, channels = 0, sampleRate = 0, bitsPerSample = 0, dataOffset = 0, dataLength = 0;
    while (offset + 8 <= bytes.length) {
      const id = String.fromCharCode(...bytes.slice(offset, offset + 4));
      const length = view.getUint32(offset + 4, true);
      const next = offset + 8 + length + (length % 2);
      if (next > bytes.length) return null;
      if (id === 'fmt ') {
        if (length < 16 || view.getUint16(offset + 8, true) !== 1) return null;
        channels = view.getUint16(offset + 10, true);
        sampleRate = view.getUint32(offset + 12, true);
        bitsPerSample = view.getUint16(offset + 22, true);
      }
      if (id === 'data') { dataOffset = offset + 8; dataLength = length; break; }
      offset = next;
    }
    if (!dataOffset || !dataLength || ![1, 2].includes(channels) || bitsPerSample !== 16 || !sampleRate) return null;
    const frameCount = Math.floor(dataLength / (channels * 2));
    if (frameCount < 100) return null;
    const samples = new Int16Array(frameCount * channels);
    for (let index = 0; index < samples.length; index++) samples[index] = view.getInt16(dataOffset + index * 2, true);
    return { channels, sampleRate, samples, frameCount };
  } catch {
    return null;
  }
};

const bytesToBase64 = (bytes: Uint8Array) => {
  let value = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) value += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(value);
};
const encodeWav48 = (wave: NonNullable<ReturnType<typeof decodeWave>>) => {
  const rate=48000, frames=Math.max(1,Math.round(wave.frameCount*rate/wave.sampleRate)), bytes=new Uint8Array(44+frames*4), view=new DataView(bytes.buffer);
  ['RIFF','WAVE','fmt ','data'].forEach((text,index)=>{const at=[0,8,12,36][index];for(let i=0;i<4;i++)bytes[at+i]=text.charCodeAt(i)});
  view.setUint32(4,bytes.length-8,true);view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,2,true);view.setUint32(24,rate,true);view.setUint32(28,rate*4,true);view.setUint16(32,4,true);view.setUint16(34,16,true);view.setUint32(40,frames*4,true);
  for(let i=0;i<frames;i++){const p=i*wave.sampleRate/rate,a=Math.min(wave.frameCount-1,Math.floor(p)),b=Math.min(wave.frameCount-1,a+1),f=p-a,s=(c:number)=>Math.round(wave.samples[a*wave.channels+c]+(wave.samples[b*wave.channels+c]-wave.samples[a*wave.channels+c])*f),left=s(0),right=wave.channels===2?s(1):left;view.setInt16(44+i*4,left,true);view.setInt16(46+i*4,right,true)}
  return bytesToBase64(bytes);
};

const stripId3 = (encoded: string) => {
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    let offset = 0;
    if (String.fromCharCode(...bytes.slice(0, 3)) === 'ID3' && bytes.length >= 10) {
      offset = 10 + ((bytes[6] & 0x7f) << 21) + ((bytes[7] & 0x7f) << 14) + ((bytes[8] & 0x7f) << 7) + (bytes[9] & 0x7f);
    }
    const audio = bytes.slice(offset);
    if (audio.length < 1000 || audio[0] !== 0xff || (audio[1] & 0xe0) !== 0xe0) return null;
    return bytesToBase64(audio);
  } catch {
    return null;
  }
};

const encodeMp3 = (wave: NonNullable<ReturnType<typeof decodeWave>>) => {
  const targetRate = 48000;
  const targetFrames = Math.max(1, Math.round(wave.frameCount * targetRate / wave.sampleRate));
  const left = new Int16Array(targetFrames);
  const right = new Int16Array(targetFrames);
  for (let frame = 0; frame < targetFrames; frame++) {
    const source = frame * wave.sampleRate / targetRate;
    const before = Math.min(wave.frameCount - 1, Math.floor(source));
    const after = Math.min(wave.frameCount - 1, before + 1);
    const ratio = source - before;
    const sample = (channel: number) => {
      const first = wave.samples[before * wave.channels + channel];
      const second = wave.samples[after * wave.channels + channel];
      return Math.round(first + (second - first) * ratio);
    };
    left[frame] = sample(0);
    right[frame] = wave.channels === 2 ? sample(1) : left[frame];
  }
  const encoder = new lamejs.Mp3Encoder(2, targetRate, 128);
  const parts: Uint8Array[] = [];
  for (let offset = 0; offset < wave.frameCount; offset += 1152) {
    const encoded = encoder.encodeBuffer(left.subarray(offset, offset + 1152), right.subarray(offset, offset + 1152));
    if (encoded.length) parts.push(new Uint8Array(encoded));
  }
  const finished = encoder.flush();
  if (finished.length) parts.push(new Uint8Array(finished));
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  if (size < 1000) return null;
  const mp3 = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { mp3.set(part, offset); offset += part.length; }
  return bytesToBase64(mp3);
};

Deno.serve(async (request) => {
  if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers: { vary: 'Origin' } });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' });

  try {
    const body = await request.json();
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const voice = typeof body?.voice === 'string' ? body.voice.toLowerCase() : '';
    const station = typeof body?.radio_slug === 'string' ? stations[body.radio_slug] : undefined;
    if (!station || body?.station_id !== station.id || !voices[voice] || text.length < 3 || text.length > 500) {
      return reply(400, { error: 'Dados inválidos para a locução instantânea.' });
    }
    if (Date.now() - lastRequestAt < 10000) return reply(429, { error: 'Aguarde alguns segundos antes de enviar outra locução.' });

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const azuraBase = Deno.env.get('AZURA_VERONE_BASE_URL');
    const azuraKey = Deno.env.get('AZURA_VERONE_API_KEY');
    if (!geminiKey || !azuraBase || !azuraKey) return reply(503, { error: 'Locução temporariamente indisponível.' });

    const tts = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': geminiKey },
      body: JSON.stringify({
        model: 'gemini-3.8-flash-tts',
        input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: voices[voice].style }] }] }],
        response_format: { type: 'audio', mime_type: 'audio/wav' },
        generation_config: { speech_config: [{ voice: voices[voice].id }] },
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!tts.ok) {
      console.error('gemini_tts_status', tts.status);
      return reply(503, { error: 'Não foi possível gerar a locução agora.' });
    }
    const rawAudio = findAudio(await tts.json());
    const wave = rawAudio ? decodeWave(rawAudio) : null;
    const audio = wave ? encodeWav48(wave) : null;
    if (!audio) return reply(503, { error: 'A locução não passou na validação de áudio.' });

    const fileName = `instant-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.wav`;
    const relativePath = `${station.uploadFolder}/${fileName}`;
    const upload = await fetch(`${azuraBase}/api/station/${station.id}/files`, {
      method: 'POST',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ path: relativePath, file: audio }),
      signal: AbortSignal.timeout(30000),
    });
    if (!upload.ok) {
      console.error('azura_upload_status', upload.status);
      return reply(503, { error: 'Não foi possível preparar a locução na rádio.' });
    }
    const uploaded = await upload.json();
    const mediaId = Number(uploaded?.id);
    if (!Number.isInteger(mediaId)) return reply(503, { error: 'A mídia da locução não foi identificada.' });
    const bind = await fetch(`${azuraBase}/api/station/${station.id}/file/${mediaId}`, {
      method: 'PUT',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ playlists: [station.playlistId] }),
      signal: AbortSignal.timeout(10000),
    });
    if (!bind.ok) {
      console.error('azura_bind_status', bind.status);
      return reply(503, { error: 'Não foi possível preparar a locução na programação.' });
    }

    const mediaPath = `${station.mediaPath}/${relativePath}`;
    const command = `interrupting_requests.push annotate:title="Locução Instantânea",artist="${station.name}":${mediaPath}`;
    const enqueue = await fetch(`${azuraBase}/api/admin/debug/station/${station.id}/telnet`, {
      method: 'PUT',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ command }),
      signal: AbortSignal.timeout(10000),
    });
    if (!enqueue.ok) {
      console.error('azura_enqueue_status', enqueue.status);
      return reply(503, { error: 'Não foi possível inserir a locução na programação.' });
    }
    // The playlist registers the file with Liquidsoap for the one-off interrupt.
    // Give the live queue time to consume the just-enqueued item before removing
    // that membership; otherwise Liquidsoap can lose the source before playback.
    await new Promise((resolve) => setTimeout(resolve, 8000));
    // It must not remain in normal automatic rotation after that one request.
    const unlink = await fetch(`${azuraBase}/api/station/${station.id}/file/${mediaId}`, {
      method: 'PUT',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ playlists: [] }),
      signal: AbortSignal.timeout(10000),
    });
    if (!unlink.ok) {
      console.error('azura_unlink_status', unlink.status);
      return reply(503, { error: 'A locução foi interrompida para evitar repetição automática.' });
    }
    lastRequestAt = Date.now();
    return reply(200, { status: 'queued', voice, file_name: fileName });
  } catch (error) {
    console.error('instant_voice_error', error instanceof Error ? error.message : 'unknown');
    return reply(503, { error: 'Locução temporariamente indisponível.' });
  }
});
import Lame from 'npm:lamejs/src/js/Lame.js';
import MPEGMode from 'npm:lamejs/src/js/MPEGMode.js';
import BitStream from 'npm:lamejs/src/js/BitStream.js';
import lamejs from 'npm:lamejs';

// The package is CommonJS and references these two constructors as globals.
// Deno isolates modules, so expose them before Mp3Encoder is instantiated.
Object.assign(globalThis, { Lame, MPEGMode, BitStream });
