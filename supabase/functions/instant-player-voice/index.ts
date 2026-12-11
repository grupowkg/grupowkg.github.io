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

const isWave = (encoded: string) => {
  try {
    const header = atob(encoded.slice(0, 24));
    return header.slice(0, 4) === 'RIFF' && header.slice(8, 12) === 'WAVE';
  } catch {
    return false;
  }
};

Deno.serve(async (request) => {
  if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers: { vary: 'Origin' } });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' });

  try {
    const body = await request.json();
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const voice = typeof body?.voice === 'string' ? body.voice.toLowerCase() : '';
    if (body?.radio_slug !== 'wkg-play-fitness' || body?.station_id !== 42 || !voices[voice] || text.length < 3 || text.length > 500) {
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
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: voices[voice].id }] },
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!tts.ok) {
      console.error('gemini_tts_status', tts.status);
      return reply(503, { error: 'Não foi possível gerar a locução agora.' });
    }
    const audio = findAudio(await tts.json());
    if (!audio || !isWave(audio)) return reply(503, { error: 'A locução não passou na validação de áudio.' });

    const fileName = `instant-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.wav`;
    const relativePath = `00 - Spots Clientes/Locucoes Instantaneas Fitness/${fileName}`;
    const upload = await fetch(`${azuraBase}/api/station/42/files`, {
      method: 'POST',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ path: relativePath, file: audio }),
      signal: AbortSignal.timeout(30000),
    });
    if (!upload.ok) {
      console.error('azura_upload_status', upload.status);
      return reply(503, { error: 'Não foi possível preparar a locução na rádio.' });
    }

    const mediaPath = `/var/azuracast/stations/wkg_play/media/${relativePath}`;
    const command = `interrupting_requests.push annotate:title="Locução Instantânea",artist="WKG Play Fitness":${mediaPath}`;
    const enqueue = await fetch(`${azuraBase}/api/admin/debug/station/42/telnet`, {
      method: 'PUT',
      headers: { authorization: `Bearer ${azuraKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ command }),
      signal: AbortSignal.timeout(10000),
    });
    if (!enqueue.ok) {
      console.error('azura_enqueue_status', enqueue.status);
      return reply(503, { error: 'Não foi possível inserir a locução na programação.' });
    }
    lastRequestAt = Date.now();
    return reply(200, { status: 'queued', voice, file_name: fileName });
  } catch (error) {
    console.error('instant_voice_error', error instanceof Error ? error.message : 'unknown');
    return reply(503, { error: 'Locução temporariamente indisponível.' });
  }
});
