import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  matchMedicinesFromSpeech,
  parsePrescriptionSpeech,
} from '../utils/speechParser';

export default function SpeechInputPanel({
  medicines,
  onSelectMatchedMedicine,
  onApplyParsedFields,
}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);
  const recognitionRef = useRef(null);
  const onSelectRef = useRef(onSelectMatchedMedicine);
  const onApplyRef = useRef(onApplyParsedFields);

  useEffect(() => {
    onSelectRef.current = onSelectMatchedMedicine;
    onApplyRef.current = onApplyParsedFields;
  }, [onSelectMatchedMedicine, onApplyParsedFields]);

  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fullTranscript = useMemo(
    () =>
      [finalTranscript, interimTranscript]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    [finalTranscript, interimTranscript]
  );

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
      }
    };
  }, []);

  const toggleListening = () => {
    if (!isSupported) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    setErrorMsg('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let newlyFinal = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newlyFinal += piece + ' ';
        } else {
          currentInterim += piece + ' ';
        }
      }

      if (newlyFinal.trim()) {
        setFinalTranscript((prev) =>
          [prev, newlyFinal.trim()].filter(Boolean).join(' ').trim()
        );
      }
      setInterimTranscript(currentInterim.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setErrorMsg('No speech detected. Try speaking closer to the mic.');
      } else if (event.error === 'not-allowed') {
        setErrorMsg('Microphone permission denied. Use manual text entry below.');
      } else if (event.error === 'network') {
        setErrorMsg('Speech service network error. Check internet or type manually.');
      } else {
        setErrorMsg(`Speech recognition error (${event.error}).`);
      }
      setIsListening(false);
      setInterimTranscript('');
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setErrorMsg('Unable to start microphone. Use manual text entry.');
      setIsListening(false);
    }
  };

  const handleClear = () => {
    setFinalTranscript('');
    setInterimTranscript('');
    setErrorMsg('');
  };

  // Match medicine names in English against the database (with phonetic tolerance)
  const matchedMedicines = useMemo(
    () => matchMedicinesFromSpeech(fullTranscript, medicines),
    [fullTranscript, medicines]
  );

  // Parse dosage, frequency, timing, duration (in Marathi) & fee
  const parsedFields = useMemo(
    () => parsePrescriptionSpeech(fullTranscript),
    [fullTranscript]
  );

  // Auto-apply detected medicine & Marathi instructions to the form below
  useEffect(() => {
    if (!fullTranscript) return;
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
  }, [fullTranscript, matchedMedicines, parsedFields]);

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
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Voice Dictation
          </h3>

          <span className="inline-flex items-center rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700">
            English Voice Mode (Tablet: English • Instructions: मराठी)
          </span>

          {isListening && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              Listening... Speak now
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {fullTranscript && (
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
            onClick={toggleListening}
            disabled={!isSupported}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              !isSupported
                ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                : isListening
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-4 w-4" aria-hidden="true" />
                Stop Dictation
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

      {!isSupported && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Speech recognition is unavailable in this browser. Use manual entry
            below.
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
          Dictated / Manual Text
        </label>
        <textarea
          id="dictation-text"
          rows={2}
          value={fullTranscript}
          onChange={(e) => {
            setFinalTranscript(e.target.value);
            setInterimTranscript('');
          }}
          placeholder="e.g. Paracetamol 1 goli subah shaam khane ke baad 5 din..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
        />
      </div>

      {fullTranscript && (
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
