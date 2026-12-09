import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  formatCleanMedicalSummary,
  matchMedicinesFromSpeech,
  parsePrescriptionSpeech,
} from '../utils/speechParser';
import { supabase } from '../lib/supabase';

export default function SpeechInputPanel({
  voiceLang,
  onVoiceLangChange,
  medicines,
  onSelectMatchedMedicine,
  onApplyParsedFields,
  onClearVoiceFields,
}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const hasMediaRecorder =
    typeof window !== 'undefined' &&
    Boolean(navigator?.mediaDevices?.getUserMedia) &&
    Boolean(window.MediaRecorder);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const onSelectRef = useRef(onSelectMatchedMedicine);
  const onApplyRef = useRef(onApplyParsedFields);

  useEffect(() => {
    onSelectRef.current = onSelectMatchedMedicine;
    onApplyRef.current = onApplyParsedFields;
  }, [onSelectMatchedMedicine, onApplyParsedFields]);

  // 'groq' (Server-side Groq Whisper via Supabase Edge Function) | 'browser' (Web Speech API)
  const [engine, setEngine] = useState(hasMediaRecorder ? 'groq' : 'browser');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [finalText, setFinalText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [manualText, setManualText] = useState('');
  const [isManualMode, setIsManualMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
    };
  }, []);

  const rawSpeechText = useMemo(
    () =>
      [finalText, interimText]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    [finalText, interimText]
  );

  const activeInputText = isManualMode ? manualText : rawSpeechText;

  const matchedMedicines = useMemo(
    () => matchMedicinesFromSpeech(activeInputText, medicines),
    [activeInputText, medicines]
  );

  const parsedFields = useMemo(
    () => parsePrescriptionSpeech(activeInputText, voiceLang),
    [activeInputText, voiceLang]
  );

  const cleanSummary = useMemo(
    () => formatCleanMedicalSummary(matchedMedicines, parsedFields, voiceLang),
    [matchedMedicines, parsedFields, voiceLang]
  );

  useEffect(() => {
    if (!activeInputText) return;
    if (matchedMedicines.length > 0) {
      onSelectRef.current?.(matchedMedicines[0]);
    }
    if (
      parsedFields.dosage ||
      parsedFields.frequency ||
      parsedFields.timing ||
      parsedFields.duration ||
      parsedFields.consultationFees
    ) {
      onApplyRef.current?.(parsedFields);
    }
  }, [activeInputText, matchedMedicines, parsedFields]);

  // --- Groq Whisper via Supabase Edge Function ---
  const sendAudioToGroq = async (audioBlob) => {
    if (!supabase) {
      setErrorMsg('Supabase is not configured.');
      return;
    }
    setIsTranscribing(true);
    setErrorMsg('');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setErrorMsg('Please sign in again to use Voice AI.');
        return;
      }

      const formData = new FormData();
      formData.append('audio', audioBlob, 'dictation.webm');
      formData.append(
        'medicineHints',
        medicines.map((m) => m.name).join(', ')
      );
      formData.append('language', voiceLang);

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const res = await fetch(`${supabaseUrl}/functions/v1/transcribe`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: anonKey,
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404 || res.status === 503) {
          setErrorMsg(
            data.error ||
              'Groq transcribe Edge Function is not deployed yet. Switch to Browser Mic or type manually.'
          );
        } else {
          setErrorMsg(data.error || 'Voice transcription failed.');
        }
        return;
      }

      const spoken = (data.text || '').trim();
      if (spoken) {
        setFinalText((prev) =>
          [prev, spoken].filter(Boolean).join(' ').trim()
        );
      } else {
        setErrorMsg('No speech detected. Speak clearly near the mic.');
      }
    } catch {
      setErrorMsg(
        'Unable to reach voice transcription service. Check internet or use Browser Mic.'
      );
    } finally {
      setIsTranscribing(false);
    }
  };

  const toggleGroqRecording = async () => {
    if (isListening) {
      mediaRecorderRef.current?.stop();
      setIsListening(false);
      return;
    }

    setErrorMsg('');
    setIsManualMode(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (audioBlob.size > 0) {
          sendAudioToGroq(audioBlob);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsListening(true);
    } catch {
      setErrorMsg(
        'Microphone permission denied or no mic found. Use manual text entry below.'
      );
      setIsListening(false);
    }
  };

  // --- Browser Web Speech API fallback ---
  const toggleBrowserSpeech = () => {
    if (!SpeechRecognition) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimText('');
      return;
    }

    setErrorMsg('');
    setIsManualMode(false);
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event) => {
      let newlyFinal = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        let bestText = res[0]?.transcript || '';

        for (let a = 1; a < res.length; a += 1) {
          const altText = res[a]?.transcript || '';
          if (
            matchMedicinesFromSpeech(altText, medicines).length >
            matchMedicinesFromSpeech(bestText, medicines).length
          ) {
            bestText = altText;
          }
        }

        if (res.isFinal) {
          if (res[0]?.confidence > 0 && res[0].confidence < 0.3) continue;
          newlyFinal += bestText + ' ';
        } else {
          currentInterim += bestText + ' ';
        }
      }

      if (newlyFinal.trim()) {
        setFinalText((prev) =>
          [prev, newlyFinal.trim()].filter(Boolean).join(' ').trim()
        );
      }
      setInterimText(currentInterim.trim());
    };

    recognition.onerror = (event) => {
      setErrorMsg(
        event.error === 'not-allowed'
          ? 'Microphone permission denied. Use manual text entry below.'
          : event.error === 'network'
            ? 'Browser Speech unavailable here. Use Groq AI Mic or type manually.'
            : `Speech recognition error (${event.error}).`
      );
      setIsListening(false);
      setInterimText('');
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText('');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setErrorMsg('Unable to start microphone.');
      setIsListening(false);
    }
  };

  const handleToggleMic = () => {
    if (engine === 'groq') {
      toggleGroqRecording();
    } else {
      toggleBrowserSpeech();
    }
  };

  const handleClear = () => {
    setFinalText('');
    setInterimText('');
    setManualText('');
    setIsManualMode(false);
    setErrorMsg('');
    onClearVoiceFields?.();
  };

  const micUnavailable =
    (engine === 'groq' && !hasMediaRecorder) ||
    (engine === 'browser' && !SpeechRecognition);

  const hasParsedFields = Boolean(
    parsedFields.dosage ||
      parsedFields.frequency ||
      parsedFields.timing ||
      parsedFields.duration ||
      parsedFields.consultationFees
  );

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Voice Dictation
          </h3>

          {/* Engine Selector */}
          <div
            role="group"
            aria-label="Voice engine"
            className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5"
          >
            <button
              type="button"
              disabled={isListening || isTranscribing}
              onClick={() => setEngine('groq')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                engine === 'groq'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Groq AI (Accurate)
            </button>
            <button
              type="button"
              disabled={isListening || isTranscribing}
              onClick={() => setEngine('browser')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                engine === 'browser'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Browser Mic
            </button>
          </div>

          {/* Language Selector */}
          <div
            role="group"
            aria-label="Voice language"
            className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5"
          >
            <button
              type="button"
              disabled={isListening || isTranscribing}
              onClick={() => onVoiceLangChange('mr')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                voiceLang === 'mr'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              मराठी + English
            </button>
            <button
              type="button"
              disabled={isListening || isTranscribing}
              onClick={() => onVoiceLangChange('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                voiceLang === 'en'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              English
            </button>
          </div>

          {isListening && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              {engine === 'groq'
                ? 'Recording... Click Stop when done'
                : 'Listening... Speak now'}
            </span>
          )}

          {isTranscribing && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Transcribing...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeInputText && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleMic}
            disabled={micUnavailable || isTranscribing}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              micUnavailable || isTranscribing
                ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                : isListening
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-4 w-4" aria-hidden="true" />
                {engine === 'groq' ? 'Stop & Transcribe' : 'Stop Dictation'}
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                Start Voice Input
              </>
            )}
          </button>
        </div>
      </div>

      {medicines.length === 0 && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Medicine Management is currently empty — add medicines first so voice
            dictation can match tablet names.
          </span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-3">
        <label
          htmlFor="dictation-text"
          className="mb-1 block text-xs font-medium text-slate-700"
        >
          {voiceLang === 'en'
            ? 'Captured Prescription (English)'
            : 'Captured Prescription (Medicine: English • Instructions: मराठी)'}
        </label>
        <textarea
          id="dictation-text"
          rows={2}
          value={isManualMode ? manualText : cleanSummary}
          onChange={(e) => {
            setIsManualMode(true);
            setManualText(e.target.value);
          }}
          placeholder={
            voiceLang === 'en'
              ? 'e.g. Paracetamol 1 Tablet twice daily after food 5 days fee 100...'
              : 'उदा. Paracetamol १ गोळी सकाळ-संध्याकाळ जेवणानंतर ५ दिवस फी १००...'
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400"
        />
      </div>

      {activeInputText && (
        <div className="mt-3 space-y-2.5">
          {matchedMedicines.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Matched Medicines (English):
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {matchedMedicines.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => onSelectMatchedMedicine(med)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Use {med.name} ({med.strength} {med.form})
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasParsedFields && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                <span className="font-semibold text-emerald-700">
                  Detected:
                </span>
                {parsedFields.dosage && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Dosage: <strong>{parsedFields.dosage}</strong>
                  </span>
                )}
                {parsedFields.frequency && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Freq: <strong>{parsedFields.frequency}</strong>
                  </span>
                )}
                {parsedFields.timing && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Timing: <strong>{parsedFields.timing}</strong>
                  </span>
                )}
                {parsedFields.duration && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Duration: <strong>{parsedFields.duration}</strong>
                  </span>
                )}
                {parsedFields.consultationFees && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-800">
                    Fee: <strong>₹ {parsedFields.consultationFees}</strong>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onApplyParsedFields(parsedFields)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Apply to Form
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
