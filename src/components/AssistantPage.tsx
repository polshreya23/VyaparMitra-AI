import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { ChatMessage, PageId, SupportedLanguage, WorkspaceData } from '../types';
import { LANGUAGE_OPTIONS, formatInrShort } from '../types';
import {
  MARATHI_NO_VOICE_MESSAGE,
  createSpeechRecognition,
  hasMatchingVoice,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  listMarathiVoiceInfos,
  loadVoicesAsync,
  speakWithBrowserTts,
  stopSpeaking,
  type DetectedVoiceInfo,
  type SpeechRecognitionLike,
} from '../utils/speech';
import { getMitraCopy, resolveLocalizedError, type MitraUiCopy } from '../utils/mitraI18n';

const MR_VOICE_URI_STORAGE_KEY = 'vyaparmitra_mr_browser_voice_uri';

function readStoredMarathiVoiceUri(): string {
  try {
    return localStorage.getItem(MR_VOICE_URI_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

interface AssistantPageProps {
  workspace: WorkspaceData;
  onWorkspacePatch: (patch: Partial<WorkspaceData>) => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onNavigate: (page: PageId) => void;
}

const EXAMPLE_PROMPTS = [
  'Namaskar, majhya business che naav Sahyadri Spices aahe. Mi Nashik Maharashtra madhe food manufacturing karto. Investment 2.2 koti ani turnover 8 koti aahe.',
  'Mera ek chhota services business hai Jaipur mein, naam Sharma Digital Works. Investment lagbhag 35 lakh aur annual turnover 1.5 crore hai.',
  'Mala Udyam registration chi fees kiti aahe ani exports turnover madhe count hotat ka?',
  'Mujhe batao kya Udyam registration ke liye PAN aur Aadhaar zaroori hai?',
];

const FIELD_LABELS: Record<string, string> = {
  businessName: 'Business Name',
  ownerName: 'Owner Name',
  organizationType: 'Organization Type',
  sectorClassification: 'Sector',
  businessActivity: 'Business Activity',
  businessAddress: 'Business Address',
  state: 'State',
  district: 'District',
  pinCode: 'PIN Code',
  commencementDate: 'Commencement Date',
  employeeCount: 'Employees',
  investmentInr: 'Plant & Machinery Investment (INR)',
  annualTurnoverInr: 'Annual Turnover (INR)',
  exportsExcludedConfirmed: 'Exports Excluded from Turnover',
  panAvailable: 'PAN Available',
  gstinStatus: 'GSTIN Status',
  aadhaarPrerequisiteConfirmed: 'Aadhaar-linked OTP Ready',
  existingUdyamStatus: 'Existing Udyam Status',
};

const ENUM_OPTIONS: Record<string, string[]> = {
  sectorClassification: ['Manufacturing', 'Services', 'Trading'],
  gstinStatus: ['Registered', 'Exempt / Below Threshold', 'Applied', 'Not Sure'],
  existingUdyamStatus: ['None', 'Already Registered (Udyam)', 'Legacy UAM / EM-II', 'Not Sure'],
};

const BOOLEAN_KEYS = new Set(['exportsExcludedConfirmed', 'panAvailable', 'aadhaarPrerequisiteConfirmed']);
const NUMERIC_KEYS = new Set(['employeeCount', 'investmentInr', 'annualTurnoverInr']);
const CURRENCY_KEYS = new Set(['investmentInr', 'annualTurnoverInr']);

function formatFieldPreview(key: string, val: string | number | boolean | null): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (CURRENCY_KEYS.has(key) && typeof val === 'number') return formatInrShort(val);
  return String(val);
}

interface PendingConfirmationCardProps {
  message: ChatMessage;
  copy: MitraUiCopy;
  onConfirm: (messageId: string, fields: Record<string, string | number | boolean | null>) => Promise<void>;
  onDismiss: (messageId: string) => Promise<void>;
}

function PendingConfirmationCard({ message, copy, onConfirm, onDismiss }: PendingConfirmationCardProps) {
  const initial = message.extractedFields || {};
  const [draft, setDraft] = useState<Record<string, string | number | boolean | null>>(() => ({ ...initial }));
  const [busy, setBusy] = useState<'confirm' | 'dismiss' | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  const keys = Object.keys(initial).filter((k) => initial[k] !== null && initial[k] !== undefined && initial[k] !== '');
  if (keys.length === 0) return null;

  const handleConfirm = async () => {
    setCardError(null);
    setBusy('confirm');
    try {
      await onConfirm(message.id, draft);
    } catch (err) {
      setCardError(resolveLocalizedError(err, message.language || 'en', 'profileSaveFailed'));
    } finally {
      setBusy(null);
    }
  };

  const handleDismiss = async () => {
    setCardError(null);
    setBusy('dismiss');
    try {
      await onDismiss(message.id);
    } catch (err) {
      setCardError(resolveLocalizedError(err, message.language || 'en', 'requestFailed'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-2.5 w-full max-w-[92%] rounded-xl border border-amber-300 bg-[#FFFDF8] p-4 space-y-3">
      <div>
        <p className="text-xs font-bold text-[#0B1F3A]">{copy.confirmCardTitle}</p>
        <p className="text-[11px] text-slate-600 mt-0.5">{copy.confirmCardDesc}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {keys.map((key) => {
          const label = FIELD_LABELS[key] || key;
          const val = draft[key];

          if (ENUM_OPTIONS[key]) {
            return (
              <label key={key} className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700">{label}</span>
                <select
                  value={typeof val === 'string' ? val : ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                  disabled={busy !== null}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
                >
                  <option value="">{copy.selectPlaceholder}</option>
                  {ENUM_OPTIONS[key].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            );
          }

          if (BOOLEAN_KEYS.has(key)) {
            return (
              <label key={key} className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-700">{label}</span>
                <select
                  value={val === true ? 'true' : val === false ? 'false' : ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [key]: e.target.value === '' ? null : e.target.value === 'true',
                    }))
                  }
                  disabled={busy !== null}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
                >
                  <option value="">{copy.notSpecified}</option>
                  <option value="true">{copy.yes}</option>
                  <option value="false">{copy.no}</option>
                </select>
              </label>
            );
          }

          if (NUMERIC_KEYS.has(key)) {
            const numVal = typeof val === 'number' && Number.isFinite(val) ? val : null;
            return (
              <label key={key} className="block space-y-1">
                <span className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-700">
                  <span>{label}</span>
                  {CURRENCY_KEYS.has(key) && numVal !== null && (
                    <span className="font-mono font-medium text-[#0F766E]">{formatInrShort(numVal)}</span>
                  )}
                </span>
                <input
                  type="number"
                  min={0}
                  value={val === null || val === undefined ? '' : String(val)}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [key]: e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  disabled={busy !== null}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
                />
              </label>
            );
          }

          return (
            <label key={key} className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-700">{label}</span>
              <input
                type="text"
                value={val === null || val === undefined ? '' : String(val)}
                onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                disabled={busy !== null}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
            </label>
          );
        })}
      </div>

      {cardError && <p className="text-[11px] text-[#B91C1C]">{cardError}</p>}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleDismiss}
          disabled={busy !== null}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <X className="h-3.5 w-3.5" />
          <span>{busy === 'dismiss' ? copy.dismissingBtn : copy.dismissBtn}</span>
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={busy !== null}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625C] rounded-lg disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{busy === 'confirm' ? copy.savingBtn : copy.confirmSaveBtn}</span>
        </button>
      </div>
    </div>
  );
}

export function AssistantPage({
  workspace,
  onWorkspacePatch,
  onLanguageChange,
  onNavigate,
}: AssistantPageProps) {
  const { messages, profile, assessment, aiConfigured } = workspace;
  const language = profile.preferredLanguage || 'en';
  const copy = getMitraCopy(language);
  const activeLangOption = LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [textInput, setTextInput] = useState('');
  const [pendingTranscript, setPendingTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [sending, setSending] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingAudioMsgId, setLoadingAudioMsgId] = useState<string | null>(null);
  const [playedMsgIds, setPlayedMsgIds] = useState<Record<string, boolean>>({});
  const [ttsErrorByMsg, setTtsErrorByMsg] = useState<Record<string, string>>({});
  const [detectedMarathiVoices, setDetectedMarathiVoices] = useState<DetectedVoiceInfo[]>([]);
  const [selectedMarathiVoiceUri, setSelectedMarathiVoiceUri] = useState<string>(readStoredMarathiVoiceUri);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastApplied, setLastApplied] = useState<string[]>([]);
  const [voiceAvailable, setVoiceAvailable] = useState(true);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const languageRef = useRef<SupportedLanguage>(language);
  const selectedMarathiVoiceUriRef = useRef<string>(selectedMarathiVoiceUri);
  const endOfChatRef = useRef<HTMLDivElement | null>(null);
  const speechSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    selectedMarathiVoiceUriRef.current = selectedMarathiVoiceUri;
    try {
      if (selectedMarathiVoiceUri) {
        localStorage.setItem(MR_VOICE_URI_STORAGE_KEY, selectedMarathiVoiceUri);
      } else {
        localStorage.removeItem(MR_VOICE_URI_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [selectedMarathiVoiceUri]);

  useEffect(() => {
    if (!ttsSupported) {
      setVoicesLoaded(true);
      return;
    }

    let cancelled = false;
    const syncVoices = () => {
      if (cancelled) return;
      const mrVoices = listMarathiVoiceInfos();
      setDetectedMarathiVoices(mrVoices);
      setVoiceAvailable(hasMatchingVoice(languageRef.current));
      setVoicesLoaded(true);
      if (
        selectedMarathiVoiceUriRef.current &&
        mrVoices.length > 0 &&
        !mrVoices.some((v) => v.voiceURI === selectedMarathiVoiceUriRef.current)
      ) {
        setSelectedMarathiVoiceUri('');
      }
    };

    loadVoicesAsync(900).then(syncVoices);
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      cancelled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      recRef.current?.stop();
      stopSpeaking();
    };
  }, [ttsSupported]);

  useEffect(() => {
    languageRef.current = language;
    // Immediately stop active STT/TTS so the next turn strictly obeys the newly selected language
    if (recRef.current) {
      recRef.current.stop();
      recRef.current = null;
      setIsRecording(false);
    }
    stopSpeaking();
    setSpeakingMsgId(null);
    setLoadingAudioMsgId(null);
    setTtsErrorByMsg({});
    setErrorMsg(null);
    if (ttsSupported && voicesLoaded) {
      setVoiceAvailable(hasMatchingVoice(language));
    }
  }, [language, ttsSupported, voicesLoaded]);

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const handleStartRecording = () => {
    setErrorMsg(null);
    if (!speechSupported) {
      setErrorMsg(copy.micUnsupported);
      setMode('text');
      return;
    }
    stopSpeaking();
    setSpeakingMsgId(null);

    const rec = createSpeechRecognition(
      language,
      (transcript) => setPendingTranscript(transcript),
      (err) => {
        setErrorMsg(err);
        setIsRecording(false);
      },
      () => setIsRecording(false),
      { denied: copy.micDenied, noSpeech: copy.micNoSpeech }
    );
    if (!rec) return;
    recRef.current = rec;
    setIsRecording(true);
    try {
      rec.start();
    } catch {
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    recRef.current?.stop();
    setIsRecording(false);
  };

  const playAssistantMessageAudio = (msg: ChatMessage) => {
    const msgLang = msg.language || languageRef.current;
    setTtsErrorByMsg((prev) => {
      if (!prev[msg.id]) return prev;
      const next = { ...prev };
      delete next[msg.id];
      return next;
    });

    speakWithBrowserTts(
      msg.content,
      msgLang,
      {
        onLoading: () => {
          setSpeakingMsgId(null);
          setLoadingAudioMsgId(msg.id);
        },
        onStart: () => {
          setLoadingAudioMsgId(null);
          setSpeakingMsgId(msg.id);
          setPlayedMsgIds((prev) => ({ ...prev, [msg.id]: true }));
        },
        onEnd: () => {
          setLoadingAudioMsgId(null);
          setSpeakingMsgId(null);
        },
        onError: (errText, code) => {
          setLoadingAudioMsgId(null);
          setSpeakingMsgId(null);
          if (code === 'MR_VOICE_NOT_AVAILABLE' || code === 'NATIVE_VOICE_NOT_AVAILABLE') {
            setDetectedMarathiVoices(listMarathiVoiceInfos());
            setVoiceAvailable(false);
          }
          setTtsErrorByMsg((prev) => ({ ...prev, [msg.id]: errText }));
        },
      },
      msgLang === 'mr' ? selectedMarathiVoiceUriRef.current || undefined : undefined
    );
  };

  const submitMessage = async (content: string, wasVoice: boolean) => {
    const trimmed = content.trim();
    if (!trimmed || sending) return;
    setErrorMsg(null);
    setSending(true);
    setLastApplied([]);

    const activeLang = languageRef.current;
    try {
      const res = await api.sendAssistantMessage(trimmed, activeLang, wasVoice);
      onWorkspacePatch({
        messages: [...messages, res.userMessage, res.assistantMessage],
        profile: res.profile,
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setTextInput('');
      setPendingTranscript('');

      if (autoSpeak) {
        playAssistantMessageAudio(res.assistantMessage);
      }
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, languageRef.current, 'networkError'));
    } finally {
      setSending(false);
    }
  };

  const handleConfirmExtraction = async (
    messageId: string,
    fields: Record<string, string | number | boolean | null>
  ) => {
    setErrorMsg(null);
    try {
      const res = await api.confirmAssistantMessage(messageId, fields);
      onWorkspacePatch({
        messages: messages.map((m) => (m.id === messageId ? res.message : m)),
        profile: res.profile,
        assessment: res.assessment,
        guidance: res.guidance,
      });
      setLastApplied(Object.keys(res.appliedFields || {}).map((k) => FIELD_LABELS[k] || k));
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, languageRef.current, 'profileSaveFailed'));
    }
  };

  const handleDismissExtraction = async (messageId: string) => {
    setErrorMsg(null);
    try {
      const res = await api.dismissAssistantMessage(messageId);
      onWorkspacePatch({
        messages: messages.map((m) => (m.id === messageId ? res.message : m)),
      });
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, languageRef.current, 'requestFailed'));
    }
  };

  const handlePlayMessage = (msg: ChatMessage) => {
    if (speakingMsgId === msg.id || loadingAudioMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      setLoadingAudioMsgId(null);
      return;
    }
    playAssistantMessageAudio(msg);
  };

  const handleClearChat = async () => {
    stopSpeaking();
    setSpeakingMsgId(null);
    setLoadingAudioMsgId(null);
    setTtsErrorByMsg({});
    try {
      const res = await api.clearAssistantMessages(languageRef.current);
      onWorkspacePatch({ messages: res.messages });
      setLastApplied([]);
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, languageRef.current, 'requestFailed'));
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Main Chat Column */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[640px] max-h-[calc(100vh-140px)]">
        {/* Assistant Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/mitra_voice_emblem_1798198823443.jpg"
              alt="Mitra voice guide emblem"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
            />
            <div>
              <h2 className="font-display font-bold text-[#0B1F3A] text-base leading-tight">
                Mitra — Voice-First Guide
              </h2>
              <p className="text-xs text-slate-500">
                {copy.subtitlePrefix} · {activeLangOption.native} ({activeLangOption.name})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Segmented Mode Control */}
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
              <button
                onClick={() => setMode('voice')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'voice' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>{copy.voiceMode}</span>
              </button>
              <button
                onClick={() => setMode('text')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'text' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                <span>{copy.textMode}</span>
              </button>
            </div>

            {ttsSupported && (
              <button
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                  }
                }}
                className="p-2 text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title={autoSpeak ? 'Mute auto speech playback' : 'Enable auto speech playback'}
                aria-label="Toggle auto text-to-speech"
              >
                {autoSpeak ? <Volume2 className="h-4 w-4 text-[#0F766E]" /> : <VolumeX className="h-4 w-4" />}
              </button>
            )}

            {ttsSupported && messages.some((m) => m.role === 'assistant') && (
              <button
                onClick={() => {
                  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
                  if (latestAssistant) playAssistantMessageAudio(latestAssistant);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                title="Repeat Mitra's latest question"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Repeat Question</span>
              </button>
            )}

            <button
              onClick={handleClearChat}
              className="p-2 text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Reset conversation"
              aria-label="Reset conversation"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Missing Key Notice */}
        {!aiConfigured && (
          <div className="mx-5 mt-4 p-3.5 rounded-lg bg-[#FFF8EE] border border-amber-200 text-xs text-[#9A4D06]">
            Gemini API key is not configured on the server yet. Add <code className="font-mono">GEMINI_API_KEY</code> in environment secrets to enable live multilingual replies from Mitra.
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-[#F7F8FA] text-[#0F172A] border border-slate-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 px-1">
                  <span>
                    {isUser ? (msg.wasVoice ? copy.youVoiceLabel : copy.youLabel) : 'Mitra'}
                    {!isUser && (
                      <span className="text-slate-400">
                        {' '}
                        · {(() => {
                          const opt = LANGUAGE_OPTIONS.find((l) => l.code === msg.language);
                          return opt ? `${opt.native} (${opt.name})` : msg.language;
                        })()}
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {!isUser && ttsSupported && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        onClick={() => handlePlayMessage(msg)}
                        className="inline-flex items-center gap-1 font-medium text-[#0B1F3A] hover:text-[#C2640A] cursor-pointer"
                      >
                        {loadingAudioMsgId === msg.id ? (
                          <Loader2 className="h-3 w-3 animate-spin text-[#C2640A]" />
                        ) : speakingMsgId === msg.id ? (
                          <Square className="h-3 w-3" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                        <span>
                          {loadingAudioMsgId === msg.id
                            ? msg.language === 'mr'
                              ? 'आवाज तपासत आहे…'
                              : 'Loading…'
                            : speakingMsgId === msg.id
                            ? copy.stop
                            : copy.listen}
                        </span>
                      </button>
                      {playedMsgIds[msg.id] &&
                        speakingMsgId !== msg.id &&
                        loadingAudioMsgId !== msg.id && (
                          <button
                            onClick={() => playAssistantMessageAudio(msg)}
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                            title={msg.language === 'mr' ? 'पुन्हा ऐका (Replay)' : 'Replay'}
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>{msg.language === 'mr' ? 'पुन्हा ऐका' : 'Replay'}</span>
                          </button>
                        )}
                    </>
                  )}
                </div>

                {!isUser && ttsErrorByMsg[msg.id] && (
                  <div className="mt-1.5 max-w-[85%] rounded-lg border border-amber-200 bg-[#FFF8EE] px-3 py-2 text-[11px] text-[#9A4D06] flex flex-wrap items-center gap-2">
                    <span>{ttsErrorByMsg[msg.id]}</span>
                    <button
                      onClick={() => playAssistantMessageAudio(msg)}
                      className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] underline hover:text-[#C2640A] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{msg.language === 'mr' ? 'पुन्हा प्रयत्न करा' : 'Retry'}</span>
                    </button>
                  </div>
                )}

                {!isUser && msg.explanationOfNeed && (
                  <p className="mt-1 px-1 text-[11px] text-slate-500 max-w-[85%]">
                    {copy.whyAsked} {msg.explanationOfNeed}
                  </p>
                )}

                {!isUser &&
                  msg.extractedFields &&
                  Object.keys(msg.extractedFields).length > 0 &&
                  msg.confirmationState === 'pending' && (
                    <PendingConfirmationCard
                      message={msg}
                      copy={copy}
                      onConfirm={handleConfirmExtraction}
                      onDismiss={handleDismissExtraction}
                    />
                  )}

                {!isUser &&
                  msg.extractedFields &&
                  Object.keys(msg.extractedFields).length > 0 &&
                  msg.confirmationState === 'confirmed' && (
                    <div className="mt-1.5 px-1 inline-flex flex-wrap items-center gap-1.5 text-[11px] text-[#0F766E] font-medium">
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {copy.confirmedSaved}{' '}
                        {Object.entries(msg.extractedFields)
                          .map(([k, v]) => `${FIELD_LABELS[k] || k} = ${formatFieldPreview(k, v)}`)
                          .join(' · ')}
                      </span>
                    </div>
                  )}

                {!isUser && msg.confirmationState === 'dismissed' && (
                  <div className="mt-1.5 px-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <X className="h-3 w-3 shrink-0" />
                    <span>{copy.dismissedNote}</span>
                  </div>
                )}

                {!isUser &&
                  msg.extractedFields &&
                  Object.keys(msg.extractedFields).length > 0 &&
                  !msg.confirmationState && (
                    <div className="mt-1.5 px-1 text-[11px] text-[#0F766E] font-medium">
                      {copy.confirmedSaved}{' '}
                      {Object.keys(msg.extractedFields)
                        .map((k) => FIELD_LABELS[k] || k)
                        .join(', ')}
                    </div>
                  )}

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-1.5 px-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span>{copy.sourcesLabel}</span>
                    {msg.citations.map((c, idx) => (
                      <a
                        key={idx}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1D4373] hover:underline"
                      >
                        <span>{c.title.slice(0, 38)}{c.title.length > 38 ? '…' : ''}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start">
              <div className="rounded-xl px-4 py-3 text-sm bg-[#F7F8FA] border border-slate-200 text-slate-600 inline-flex items-center gap-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-[#C2640A] shrink-0" />
                <span>{copy.thinking}</span>
              </div>
            </div>
          )}
          <div ref={endOfChatRef} />
        </div>

        {/* Error notice */}
        {errorMsg && (
          <div className="mx-5 mb-3 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
            {errorMsg}
          </div>
        )}

        {/* Composer Area */}
        <div className="border-t border-slate-200 p-4 bg-[#F7F8FA] rounded-b-xl space-y-3">
          {mode === 'voice' ? (
            <div className="space-y-3">
              {/* Step 1: Record Button */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={isRecording ? handleStopRecording : handleStartRecording}
                  disabled={sending}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isRecording
                      ? 'bg-[#B91C1C] text-white hover:bg-red-800'
                      : 'bg-[#C2640A] text-white hover:bg-[#9A4D06]'
                  } disabled:opacity-50`}
                >
                  {isRecording ? <MicOff className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                  <span>{isRecording ? copy.listeningStop : copy.startSpeaking}</span>
                </button>
                <span className="text-xs text-slate-500">
                  {speechSupported
                    ? `${copy.listeningLangLabel}: ${activeLangOption.native} (${activeLangOption.name})`
                    : copy.micUnavailable}
                </span>
              </div>

              {ttsSupported && autoSpeak && voicesLoaded && !voiceAvailable && language !== 'mr' && (
                <p className="text-[11px] text-slate-500 px-0.5">{copy.ttsNoVoiceHint}</p>
              )}

              {/* Step 2: Editable Transcript Confirmation Box */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2.5">
                <label htmlFor="transcript-confirm" className="block text-[11px] font-semibold text-slate-500">
                  {copy.transcriptLabel}
                </label>
                <textarea
                  id="transcript-confirm"
                  rows={2}
                  value={pendingTranscript}
                  onChange={(e) => setPendingTranscript(e.target.value)}
                  placeholder={copy.transcriptPlaceholder}
                  className="w-full text-sm text-[#0F172A] resize-none focus:outline-none placeholder:text-slate-400"
                />
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] text-slate-500">
                  <span>Quick term fix:</span>
                  {['Udyam', 'Crore', 'Lakh', 'GSTIN', 'Proprietorship', 'Manufacturing', 'Services'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() =>
                        setPendingTranscript((prev) => (prev.trim() ? `${prev.trim()} ${term}` : term))
                      }
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                    >
                      +{term}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 border-t border-slate-100 pt-2">
                  <span>
                    Browser voice: {speechSupported ? 'STT supported' : 'Text input recommended'} ·{' '}
                    {ttsSupported
                      ? !voicesLoaded
                        ? 'Checking voices…'
                        : voiceAvailable
                        ? `Native ${activeLangOption.name} TTS detected`
                        : `No native ${activeLangOption.name} TTS (no English fallback)`
                      : 'TTS unsupported'}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  {pendingTranscript && (
                    <button
                      onClick={() => setPendingTranscript('')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {copy.clear}
                    </button>
                  )}
                  <button
                    onClick={() => submitMessage(pendingTranscript, true)}
                    disabled={!pendingTranscript.trim() || sending}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-40 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{copy.confirmSend}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitMessage(textInput, false);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={copy.textPlaceholder}
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || sending}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                <span>{copy.send}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Right Context Sidebar */}
      <div className="lg:col-span-4 space-y-5">
        {/* Language Selector Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-3">{copy.preferredLanguage}</h3>
          <div className="grid grid-cols-2 gap-1.5">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => onLanguageChange(opt.code)}
                className={`px-3 py-2 text-left rounded-lg text-xs border transition-colors cursor-pointer ${
                  language === opt.code
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="block font-semibold">{opt.native}</span>
                <span className={language === opt.code ? 'text-slate-300' : 'text-slate-500'}>{opt.name}</span>
              </button>
            ))}
          </div>

          {language === 'mr' && (
            <div className="mt-4 pt-3.5 border-t border-slate-200 space-y-2">
              <p className="text-[11px] font-semibold text-[#0B1F3A]">मराठी आवाज (ब्राउझर · mr-IN)</p>
              {!voicesLoaded ? (
                <p className="text-[11px] text-slate-500 inline-flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>उपलब्ध मराठी आवाज शोधत आहे…</span>
                </p>
              ) : detectedMarathiVoices.length > 0 ? (
                <select
                  id="marathi-voice-select"
                  value={selectedMarathiVoiceUri || detectedMarathiVoices[0].voiceURI}
                  onChange={(e) => {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                    setLoadingAudioMsgId(null);
                    setSelectedMarathiVoiceUri(e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 cursor-pointer"
                >
                  {detectedMarathiVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-[11px] leading-relaxed text-[#9A4D06]">{MARATHI_NO_VOICE_MESSAGE}</p>
              )}
            </div>
          )}
        </div>

        {/* Live Context Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0B1F3A]">{copy.liveProgress}</h3>
            <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
              {assessment.completenessPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
              style={{ width: `${assessment.completenessPercent}%` }}
            />
          </div>
          {messages.some((m) => m.role === 'assistant' && m.confirmationState === 'pending') && (
            <p className="text-xs text-[#9A4D06] font-medium">{copy.pendingConfirmNotice}</p>
          )}
          {lastApplied.length > 0 && (
            <p className="text-xs text-[#0F766E] font-medium">
              {copy.confirmedSaved} {lastApplied.join(', ')}
            </p>
          )}
          <div className="text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-700">
              {copy.stillNeeded} ({assessment.missingFields.length}):
            </p>
            <p className="leading-relaxed">
              {assessment.missingFields.length > 0
                ? assessment.missingFields.slice(0, 6).join(' · ')
                : copy.allCollected}
            </p>
          </div>
          <button
            onClick={() => onNavigate('profile')}
            className="w-full py-2 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {copy.reviewFieldsBtn}
          </button>
        </div>

        {/* Sample Code-Mixed Prompts */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <h3 className="font-display text-sm font-bold text-[#0B1F3A]">{copy.tryExamples}</h3>
          <div className="space-y-1.5">
            {EXAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                onClick={() => {
                  if (mode === 'voice') setPendingTranscript(sample);
                  else setTextInput(sample);
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-700 bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                “{sample}”
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 pt-1">{copy.privacyRule}</p>
        </div>
      </div>
    </div>
  );
}
