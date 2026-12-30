import { LANGUAGE_OPTIONS, type SupportedLanguage } from '../types';
import { formatNativeVoiceUnavailable, getMitraErrors } from './mitraI18n';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}
export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export interface DetectedVoiceInfo {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
}

export function getBcp47(lang: SupportedLanguage): string {
  return LANGUAGE_OPTIONS.find((l) => l.code === lang)?.bcp47 || 'en-IN';
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as SpeechWindow;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createSpeechRecognition(
  lang: SupportedLanguage,
  onTranscript: (text: string, isFinal: boolean) => void,
  onError: (msg: string) => void,
  onEnd: () => void,
  errorMessages?: { denied?: string; noSpeech?: string }
): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const w = window as SpeechWindow;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = getBcp47(lang);
  rec.continuous = false;
  rec.interimResults = true;

  rec.onresult = (event) => {
    let combined = '';
    let isFinal = false;
    for (let i = 0; i < event.results.length; i += 1) {
      combined += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    onTranscript(combined.trim(), isFinal);
  };

  rec.onerror = (event) => {
    const errCopy = getMitraErrors(lang);
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      onError(errorMessages?.denied || 'Microphone permission was denied. Please allow mic access or use text input.');
    } else if (event.error === 'no-speech') {
      onError(errorMessages?.noSpeech || 'No speech detected. Try speaking clearly closer to the microphone.');
    } else {
      onError(errCopy.micStopped.replace('{code}', event.error));
    }
  };

  rec.onend = () => onEnd();
  return rec;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function normalizeLangTag(tag: string): string {
  return (tag || '').trim().toLowerCase().replace(/_/g, '-');
}

function isGenuineMarathiVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = normalizeLangTag(voice.lang);
  const name = (voice.name || '').toLowerCase();
  if (lang === 'mr-in' || lang === 'mr' || lang.startsWith('mr-')) {
    return true;
  }
  if (name.includes('marathi') && !lang.startsWith('en')) {
    return true;
  }
  return false;
}

function scoreMarathiVoice(voice: SpeechSynthesisVoice): number {
  const lang = normalizeLangTag(voice.lang);
  const name = (voice.name || '').toLowerCase();
  let score = 0;
  if (lang === 'mr-in') score += 100;
  else if (lang.startsWith('mr-')) score += 60;
  else if (lang === 'mr') score += 40;
  if (name.includes('natural') || name.includes('online') || name.includes('neural')) score += 25;
  if (name.includes('google') || name.includes('microsoft')) score += 15;
  if (name.includes('aarohi') || name.includes('manohar')) score += 10; // Well-known Microsoft mr-IN voices
  if (name.includes('marathi')) score += 5;
  return score;
}

export function getMarathiVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter(isGenuineMarathiVoice)
    .sort((a, b) => scoreMarathiVoice(b) - scoreMarathiVoice(a));
}

export function listMarathiVoiceInfos(): DetectedVoiceInfo[] {
  return getMarathiVoices().map((v) => ({
    name: v.name,
    lang: v.lang,
    voiceURI: v.voiceURI,
    localService: v.localService,
  }));
}

/**
 * Waits briefly for Chrome/Edge to populate speechSynthesis.getVoices() asynchronously.
 */
export function loadVoicesAsync(timeoutMs = 900): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };
    const handleVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().length > 0) {
        finish();
      }
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoicesChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

export function findBestVoice(lang: SupportedLanguage, preferredVoiceURI?: string): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;

  if (lang === 'mr') {
    const marathiVoices = getMarathiVoices();
    if (marathiVoices.length === 0) return null;
    if (preferredVoiceURI) {
      const picked = marathiVoices.find((v) => v.voiceURI === preferredVoiceURI);
      if (picked) return picked;
    }
    return marathiVoices[0];
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const meta = LANGUAGE_OPTIONS.find((l) => l.code === lang);
  const bcp47 = normalizeLangTag(meta?.bcp47 || 'en-IN');
  const langName = (meta?.name || '').toLowerCase();

  return (
    voices.find((v) => normalizeLangTag(v.lang) === bcp47) ||
    voices.find((v) => normalizeLangTag(v.lang).startsWith(`${lang}-`)) ||
    voices.find((v) => normalizeLangTag(v.lang) === lang) ||
    (langName ? voices.find((v) => v.name.toLowerCase().includes(langName)) : undefined) ||
    null
  );
}

export function hasMatchingVoice(lang: SupportedLanguage): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return false;
  return Boolean(findBestVoice(lang));
}

function cleanTextForBrowserSpeech(raw: string, lang: SupportedLanguage): string {
  // Never transliterate Devanagari or other Indic scripts — preserve original text verbatim
  let cleaned = raw
    .replace(/\s*\[id=[^\]]*\]/gi, '')
    .replace(/\s*\[src-[^\]]*\]/gi, '')
    .replace(/[*_`#>]+/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (lang === 'mr' || lang === 'hi') {
    cleaned = cleaned.replace(/₹\s*/g, 'रुपये ');
  }
  return cleaned;
}

export const MARATHI_NO_VOICE_MESSAGE = formatNativeVoiceUnavailable('mr');

let activeSpeechToken = 0;

export function stopSpeaking(): void {
  activeSpeechToken += 1;
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeakCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string, code?: string) => void;
}

/**
 * Free, browser-native Web Speech API synthesis for all 8 languages.
 * For Marathi (mr): strictly selects a genuine mr-IN / Marathi voice and NEVER silently substitutes an English voice.
 */
export async function speakWithBrowserTts(
  text: string,
  lang: SupportedLanguage,
  callbacks: SpeakCallbacks = {},
  preferredVoiceURI?: string
): Promise<void> {
  stopSpeaking();
  const token = activeSpeechToken;

  if (!isSpeechSynthesisSupported()) {
    callbacks.onError?.(getMitraErrors(lang).ttsUnsupported, 'TTS_UNSUPPORTED');
    return;
  }

  const cleaned = cleanTextForBrowserSpeech(text, lang);
  if (!cleaned) {
    callbacks.onEnd?.();
    return;
  }

  if (window.speechSynthesis.getVoices().length === 0) {
    callbacks.onLoading?.();
    await loadVoicesAsync(1000);
    if (token !== activeSpeechToken) return; // Cancelled while waiting for voices
  }

  const matched = findBestVoice(lang, preferredVoiceURI);

  // Strict safeguard: NEVER silently fall back to an English voice when a native Indian language is selected
  if (lang === 'mr' && !matched) {
    callbacks.onError?.(formatNativeVoiceUnavailable('mr'), 'MR_VOICE_NOT_AVAILABLE');
    return;
  }
  if (lang !== 'en' && !matched) {
    callbacks.onError?.(formatNativeVoiceUnavailable(lang), 'NATIVE_VOICE_NOT_AVAILABLE');
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = lang === 'mr' ? 'mr-IN' : getBcp47(lang);
  utterance.rate = lang === 'mr' ? 0.94 : 0.96;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  if (matched) {
    utterance.voice = matched;
    if (lang !== 'mr') {
      utterance.lang = matched.lang || getBcp47(lang);
    }
  }

  utterance.onstart = () => {
    if (token !== activeSpeechToken) return;
    callbacks.onStart?.();
  };

  utterance.onend = () => {
    if (token !== activeSpeechToken) return;
    callbacks.onEnd?.();
  };

  utterance.onerror = (ev) => {
    if (token !== activeSpeechToken) return;
    if (ev.error === 'canceled' || ev.error === 'interrupted') {
      callbacks.onEnd?.();
      return;
    }
    callbacks.onError?.(getMitraErrors(lang).ttsPlaybackError, 'TTS_PLAYBACK_ERROR');
  };

  callbacks.onLoading?.();
  window.speechSynthesis.speak(utterance);

  // Fallback timer in case a browser does not fire onstart synchronously after speak()
  window.setTimeout(() => {
    if (token === activeSpeechToken && window.speechSynthesis.speaking) {
      callbacks.onStart?.();
    }
  }, 150);
}
