import crypto from 'crypto';
import fs from 'fs';
import { config } from '../config/env.ts';

export type MarathiVoiceName =
  | 'mr-IN-Chirp3-HD-Aoede'
  | 'mr-IN-Chirp3-HD-Kore'
  | 'mr-IN-Chirp3-HD-Charon';

export interface MarathiVoiceInfo {
  name: MarathiVoiceName;
  label: string;
  gender: 'Female' | 'Male';
  isDefault: boolean;
}

export const MARATHI_VOICES: MarathiVoiceInfo[] = [
  { name: 'mr-IN-Chirp3-HD-Aoede', label: 'Aoede', gender: 'Female', isDefault: true },
  { name: 'mr-IN-Chirp3-HD-Kore', label: 'Kore', gender: 'Female', isDefault: false },
  { name: 'mr-IN-Chirp3-HD-Charon', label: 'Charon', gender: 'Male', isDefault: false },
];

export const ALLOWED_MARATHI_VOICES = new Set<string>(MARATHI_VOICES.map((v) => v.name));

export function getDefaultMarathiVoice(): MarathiVoiceName {
  const configured = config.googleCloudTtsMarathiVoice?.trim();
  if (configured && ALLOWED_MARATHI_VOICES.has(configured)) {
    return configured as MarathiVoiceName;
  }
  return 'mr-IN-Chirp3-HD-Aoede';
}

export function resolveMarathiVoice(requested?: string | null): MarathiVoiceName {
  if (requested && ALLOWED_MARATHI_VOICES.has(requested)) {
    return requested as MarathiVoiceName;
  }
  return getDefaultMarathiVoice();
}

interface ServiceAccountJson {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

export interface TtsStatus {
  configured: boolean;
  authMode: 'api_key' | 'service_account' | 'none';
  languageCode: 'mr-IN';
  defaultVoice: MarathiVoiceName;
  voices: MarathiVoiceInfo[];
}

function loadServiceAccountFromEnv(): ServiceAccountJson | null {
  const rawJson = config.googleCloudTtsServiceAccountJson?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as ServiceAccountJson;
      if (parsed.client_email && parsed.private_key) return parsed;
    } catch {
      return null;
    }
  }

  const credPath = config.googleApplicationCredentials?.trim();
  if (credPath && fs.existsSync(credPath)) {
    try {
      const raw = fs.readFileSync(credPath, 'utf-8');
      const parsed = JSON.parse(raw) as ServiceAccountJson;
      if (parsed.client_email && parsed.private_key) return parsed;
    } catch {
      return null;
    }
  }
  return null;
}

export function getMarathiTtsStatus(): TtsStatus {
  const hasApiKey = Boolean(
    config.googleCloudTtsApiKey &&
      config.googleCloudTtsApiKey !== 'MY_GOOGLE_CLOUD_TTS_API_KEY' &&
      config.googleCloudTtsApiKey.trim().length > 10
  );
  const hasServiceAccount = Boolean(loadServiceAccountFromEnv());

  return {
    configured: hasApiKey || hasServiceAccount,
    authMode: hasApiKey ? 'api_key' : hasServiceAccount ? 'service_account' : 'none',
    languageCode: 'mr-IN',
    defaultVoice: getDefaultMarathiVoice(),
    voices: MARATHI_VOICES,
  };
}

// Cached OAuth2 access token when using Service Account JWT auth
let cachedAccessToken: { token: string; expiresAtMs: number } | null = null;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function getServiceAccountAccessToken(sa: ServiceAccountJson): Promise<string> {
  const nowMs = Date.now();
  if (cachedAccessToken && cachedAccessToken.expiresAtMs - 60_000 > nowMs) {
    return cachedAccessToken.token;
  }

  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const nowSec = Math.floor(nowMs / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      aud: tokenUri,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const unsigned = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64UrlEncode(signer.sign(sa.private_key));
  const assertion = `${unsigned}.${signature}`;

  const tokenRes = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!tokenRes.ok) {
    throw Object.assign(
      new Error('Google Cloud service account authentication failed for Text-to-Speech.'),
      { statusCode: 502, code: 'TTS_AUTH_FAILED' }
    );
  }

  const data = (await tokenRes.json()) as { access_token: string; expires_in?: number };
  cachedAccessToken = {
    token: data.access_token,
    expiresAtMs: nowMs + (data.expires_in || 3600) * 1000,
  };
  return data.access_token;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Cleans assistant text for natural Marathi speech synthesis WITHOUT transliterating Devanagari.
 */
export function cleanMarathiSpeechText(raw: string): string {
  return raw
    .replace(/\s*\[id=[^\]]*\]/gi, '')
    .replace(/\s*\[src-[^\]]*\]/gi, '')
    .replace(/[*_`#>]+/g, '')
    .replace(/₹\s*/g, 'रुपये ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Builds valid SSML preserving Marathi Devanagari characters (including ळ, ण, ऱ),
 * adding natural sentence pauses and clear pronunciation for acronyms/business terms.
 */
export function buildMarathiSsml(rawText: string, includeAdvancedTags = true): string {
  const cleaned = cleanMarathiSpeechText(rawText);
  if (!cleaned) return '<speak></speak>';

  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').trim())
    .filter(Boolean);

  const renderSegment = (text: string): string => {
    const escaped = escapeXml(text);
    if (!includeAdvancedTags) return escaped;

    // Only wrap known uppercase business acronyms so Devanagari words are never altered
    return escaped
      .replace(/\b(PAN|OTP|GST|DIC|ITR|KYC|INR|CA|PSL|LLP|HUF)\b/g, '<say-as interpret-as="characters">$1</say-as>')
      .replace(/\budyamregistration\.gov\.in\b/gi, 'उद्यम रजिस्ट्रेशन डॉट जी ओ व्ही डॉट इन')
      .replace(/\bmsme\.gov\.in\b/gi, 'एम एस एम ई डॉट जी ओ व्ही डॉट इन');
  };

  const renderedParagraphs = paragraphs.map((para) => {
    // Split on Devanagari danda (।), period (not decimals like 2.2), exclamation, or question mark
    const sentences = para
      .split(/(?<=[।!?]|(?<!\d)\.(?!\d))\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sentences.length <= 1) {
      return `<s>${renderSegment(para)}</s>`;
    }
    return sentences.map((s) => `<s>${renderSegment(s)}</s>`).join('<break time="280ms"/>');
  });

  return `<speak>${renderedParagraphs.join('<break time="420ms"/>')}</speak>`;
}

// Small bounded in-memory LRU cache to make replay instant and reduce redundant API calls
const MAX_CACHE_ENTRIES = 40;
const audioCache = new Map<string, { buffer: Buffer; createdAt: number }>();

function getCachedAudio(key: string): Buffer | null {
  const hit = audioCache.get(key);
  if (!hit) return null;
  // Refresh insertion order for simple LRU
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit.buffer;
}

function setCachedAudio(key: string, buffer: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, { buffer, createdAt: Date.now() });
}

export interface SynthesizeMarathiResult {
  audioBuffer: Buffer;
  contentType: 'audio/mpeg';
  voice: MarathiVoiceName;
  languageCode: 'mr-IN';
  cached: boolean;
  inputMode: 'ssml' | 'ssml-basic' | 'text';
}

const CLOUD_TTS_ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize';

async function callCloudTts(params: {
  headers: Record<string, string>;
  input: { ssml: string } | { text: string };
  voice: MarathiVoiceName;
}): Promise<{ ok: boolean; status: number; body: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(CLOUD_TTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...params.headers,
      },
      body: JSON.stringify({
        input: params.input,
        voice: {
          languageCode: 'mr-IN',
          name: params.voice,
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate: 0.96,
        },
      }),
      signal: controller.signal,
    });
    return { ok: res.ok, status: res.status, body: await res.text() };
  } finally {
    clearTimeout(timer);
  }
}

export async function synthesizeMarathiSpeech(
  rawText: string,
  requestedVoice?: string | null
): Promise<SynthesizeMarathiResult> {
  const voice = resolveMarathiVoice(requestedVoice);
  const cleanedText = cleanMarathiSpeechText(rawText);
  if (!cleanedText) {
    throw Object.assign(new Error('No Marathi text provided for speech synthesis.'), {
      statusCode: 400,
      code: 'TTS_EMPTY_TEXT',
    });
  }

  const cacheKey = `${voice}::${cleanedText}`;
  const cached = getCachedAudio(cacheKey);
  if (cached) {
    return {
      audioBuffer: cached,
      contentType: 'audio/mpeg',
      voice,
      languageCode: 'mr-IN',
      cached: true,
      inputMode: 'ssml',
    };
  }

  const status = getMarathiTtsStatus();
  if (!status.configured) {
    throw Object.assign(
      new Error(
        'Natural Marathi voice (Google Cloud Text-to-Speech Chirp 3: HD) is not configured yet. Add GOOGLE_CLOUD_TTS_API_KEY (or service account credentials) on the server to enable Marathi audio.'
      ),
      { statusCode: 503, code: 'TTS_NOT_CONFIGURED' }
    );
  }

  const authHeaders: Record<string, string> = {};
  if (status.authMode === 'api_key') {
    authHeaders['X-Goog-Api-Key'] = config.googleCloudTtsApiKey.trim();
  } else {
    const sa = loadServiceAccountFromEnv();
    if (!sa) {
      throw Object.assign(
        new Error('Google Cloud Text-to-Speech service account configuration could not be read.'),
        { statusCode: 503, code: 'TTS_NOT_CONFIGURED' }
      );
    }
    const token = await getServiceAccountAccessToken(sa);
    authHeaders['Authorization'] = `Bearer ${token}`;
  }

  const attempts: Array<{ mode: 'ssml' | 'ssml-basic' | 'text'; input: { ssml: string } | { text: string } }> = [
    { mode: 'ssml', input: { ssml: buildMarathiSsml(rawText, true) } },
    { mode: 'ssml-basic', input: { ssml: buildMarathiSsml(rawText, false) } },
    { mode: 'text', input: { text: cleanedText } },
  ];

  let lastErrorMsg = 'Natural Marathi voice generation is temporarily unavailable.';
  let lastStatus = 502;

  for (const attempt of attempts) {
    try {
      const resp = await callCloudTts({ headers: authHeaders, input: attempt.input, voice });
      if (resp.ok) {
        const parsed = JSON.parse(resp.body) as { audioContent?: string };
        if (!parsed.audioContent) {
          throw new Error('Cloud Text-to-Speech returned empty audio content.');
        }
        const audioBuffer = Buffer.from(parsed.audioContent, 'base64');
        setCachedAudio(cacheKey, audioBuffer);
        return {
          audioBuffer,
          contentType: 'audio/mpeg',
          voice,
          languageCode: 'mr-IN',
          cached: false,
          inputMode: attempt.mode,
        };
      }

      lastStatus = resp.status;
      let apiReason = '';
      try {
        const errObj = JSON.parse(resp.body) as { error?: { message?: string } };
        apiReason = errObj?.error?.message || '';
      } catch {
        apiReason = '';
      }

      // Only retry with simpler SSML / plain text when Cloud TTS indicates an input/SSML format 400
      const isSsmlRejection =
        resp.status === 400 && /ssml|say-as|tag|markup|unsupported|invalid/i.test(apiReason);
      if (isSsmlRejection && attempt.mode !== 'text') {
        lastErrorMsg = apiReason || lastErrorMsg;
        continue;
      }

      if (resp.status === 401 || resp.status === 403) {
        throw Object.assign(
          new Error(
            'Google Cloud Text-to-Speech authentication failed or API is not enabled. Verify GOOGLE_CLOUD_TTS_API_KEY and Cloud Text-to-Speech API access.'
          ),
          { statusCode: 503, code: 'TTS_AUTH_ERROR' }
        );
      }
      if (resp.status === 429) {
        throw Object.assign(
          new Error('Natural Marathi voice quota is temporarily reached. Please retry shortly.'),
          { statusCode: 429, code: 'TTS_RATE_LIMIT' }
        );
      }

      lastErrorMsg = apiReason
        ? `Natural Marathi voice service error: ${apiReason}`
        : 'Natural Marathi voice service is temporarily unavailable.';
      break;
    } catch (err) {
      const e = err as { name?: string; code?: string; statusCode?: number; message?: string };
      if (e.code === 'TTS_AUTH_ERROR' || e.code === 'TTS_RATE_LIMIT') throw err;
      if (e.name === 'AbortError') {
        throw Object.assign(
          new Error('Natural Marathi voice generation timed out. Please retry.'),
          { statusCode: 504, code: 'TTS_TIMEOUT' }
        );
      }
      lastErrorMsg = e.message || lastErrorMsg;
      break;
    }
  }

  throw Object.assign(new Error(lastErrorMsg), {
    statusCode: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502,
    code: 'TTS_UNAVAILABLE',
  });
}
