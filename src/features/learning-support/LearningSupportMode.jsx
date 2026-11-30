import { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  SlidersHorizontal,
  Type
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { isMockMode, simplifyText } from '../../services/accessibilityService';

const MAX_CHARS = 5000;
const MIN_FONT_SIZE = 16;
const MAX_FONT_SIZE = 28;

const SPACING_OPTIONS = [
  { label: 'Normal', value: 1.6 },
  { label: 'Relaxed', value: 1.9 },
  { label: 'Spacious', value: 2.2 }
];

// The key makes React reset all state whenever the material changes.
export default function LearningSupportMode({ material }) {
  return <LearningPanel key={material?.id ?? 'no-material'} material={material} />;
}

function LearningPanel({ material }) {
  const [dyslexiaFont, setDyslexiaFont] = useState(true);
  const [fontSize, setFontSize] = useState(18);
  const [lineSpacing, setLineSpacing] = useState(1.9);

  const [inputText, setInputText] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [simplifiedText, setSimplifiedText] = useState('');
  // status: 'idle' | 'loading' | 'success' | 'error'
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const [fileStatus, setFileStatus] = useState('idle'); // 'idle' | 'loading' | 'error'
  const [fileNotice, setFileNotice] = useState('');
  const runIdRef = useRef(0);

  // Ignore any pending result when leaving this mode.
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
    };
  }, []);

  // Reading presentation applied to the text areas below.
  const readingStyle = {
    fontFamily: dyslexiaFont
      ? 'Verdana, Tahoma, "Trebuchet MS", sans-serif'
      : 'inherit',
    fontSize,
    lineHeight: lineSpacing,
    letterSpacing: dyslexiaFont ? '0.05em' : 'normal',
    wordSpacing: dyslexiaFont ? '0.16em' : 'normal',
    textAlign: 'left'
  };

  const canLoadFile =
    material?.fileType === 'text' && material.status === 'ready' && Boolean(material.fileUrl);
  const isEmpty = inputText.trim() === '';

  const handleLoadFile = async () => {
    setFileStatus('loading');
    setFileNotice('');
    try {
      const response = await fetch(material.fileUrl);
      if (!response.ok) throw new Error('File request failed');
      const text = await response.text();
      if (!text.trim()) {
        setFileStatus('error');
        setFileNotice('This text file is empty. Type or paste some text instead.');
        return;
      }
      setInputText(text.slice(0, MAX_CHARS));
      setFileStatus('idle');
      if (text.length > MAX_CHARS) {
        setFileNotice(`The file is long, so only the first ${MAX_CHARS} characters were loaded.`);
      }
    } catch {
      setFileStatus('error');
      setFileNotice('The text file could not be loaded. Type or paste your text instead.');
    }
  };

  const handleSimplify = async () => {
    if (isEmpty) return;

    runIdRef.current += 1;
    const runId = runIdRef.current;
    const textToSend = inputText.trim();

    setStatus('loading');
    setErrorMessage('');
    try {
      const result = await simplifyText(textToSend);
      if (runId !== runIdRef.current) return;
      setOriginalText(textToSend);
      setSimplifiedText(result.simplifiedText);
      setStatus('success');
    } catch (error) {
      if (runId !== runIdRef.current) return;
      setErrorMessage(error.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const handleClear = () => {
    runIdRef.current += 1;
    setInputText('');
    setOriginalText('');
    setSimplifiedText('');
    setStatus('idle');
    setErrorMessage('');
    setFileNotice('');
    setFileStatus('idle');
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#30484a]">
          <Accessibility size={20} aria-hidden="true" />
          Learning support
        </h3>
        <p className="mt-1 text-sm text-[#536466]">
          Make text easier to read, then turn complex text into simpler wording.
        </p>
      </div>

      {/* Reading preferences */}
      <section
        aria-label="Reading preferences"
        className="rounded-xl border border-[#D8CEBC] bg-[#F2EBE0] p-3"
      >
        <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#536466]">
          <SlidersHorizontal size={16} aria-hidden="true" />
          Reading preferences
        </h4>

        <Button
          variant={dyslexiaFont ? 'primary' : 'outline'}
          icon={Type}
          aria-pressed={dyslexiaFont}
          onClick={() => setDyslexiaFont((current) => !current)}
        >
          {dyslexiaFont ? 'Dyslexia-friendly text: on' : 'Dyslexia-friendly text: off'}
        </Button>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="w-full text-sm font-bold text-[#536466] sm:w-auto">Text size</span>
          <Button
            variant="outline"
            size="sm"
            aria-label="Decrease text size"
            disabled={fontSize <= MIN_FONT_SIZE}
            onClick={() => setFontSize((size) => Math.max(MIN_FONT_SIZE, size - 2))}
          >
            A−
          </Button>
          <output
            aria-label={`Text size ${fontSize} pixels`}
            className="min-w-16 rounded-lg border border-[#D8CEBC] bg-white px-3 py-2 text-center text-sm font-bold"
          >
            {fontSize}px
          </output>
          <Button
            variant="outline"
            size="sm"
            aria-label="Increase text size"
            disabled={fontSize >= MAX_FONT_SIZE}
            onClick={() => setFontSize((size) => Math.min(MAX_FONT_SIZE, size + 2))}
          >
            A+
          </Button>
        </div>

        <fieldset className="mt-3">
          <legend className="mb-2 text-sm font-bold text-[#536466]">Line spacing</legend>
          <div className="flex flex-wrap gap-2">
            {SPACING_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={lineSpacing === option.value}
                onClick={() => setLineSpacing(option.value)}
                className={`min-h-11 cursor-pointer rounded-lg border px-3 py-2 text-sm font-semibold ${
                  lineSpacing === option.value
                    ? 'border-[#4D6A6D] bg-[#4D6A6D] text-white'
                    : 'border-[#798478]/50 bg-white text-[#30484a] hover:bg-[#C9ADA1]/20'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {/* Input */}
      <section>
        <label htmlFor="learning-support-input" className="mb-2 block text-sm font-bold text-[#30484a]">
          Text to simplify
        </label>
        <textarea
          id="learning-support-input"
          value={inputText}
          maxLength={MAX_CHARS}
          rows={6}
          placeholder="Paste or type the text you want to simplify."
          onChange={(event) => setInputText(event.target.value)}
          style={readingStyle}
          className="w-full resize-y rounded-lg border border-[#798478]/60 bg-white p-3 text-[#2A3638]"
        />
        <p className="mt-1 text-xs text-[#536466]">
          {inputText.length} / {MAX_CHARS} characters
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {canLoadFile && (
            <Button
              variant="outline"
              onClick={handleLoadFile}
              isLoading={fileStatus === 'loading'}
            >
              Load text from this file
            </Button>
          )}
          <Button
            icon={Accessibility}
            onClick={handleSimplify}
            isLoading={status === 'loading'}
            disabled={isEmpty}
          >
            {status === 'loading' ? 'Simplifying...' : 'Simplify text'}
          </Button>
          <Button variant="ghost" onClick={handleClear} disabled={isEmpty && status === 'idle'}>
            Clear
          </Button>
        </div>

        {isEmpty && (
          <p className="mt-2 text-sm text-[#536466]">
            Enter or paste some text to turn on “Simplify text”.
            {!canLoadFile && material?.fileType !== 'text' && ' Text from PDFs, images or media must be pasted here.'}
          </p>
        )}
        {fileNotice && (
          <p
            role={fileStatus === 'error' ? 'alert' : 'status'}
            className={`mt-2 text-sm ${fileStatus === 'error' ? 'font-medium text-[#9A4A41]' : 'text-[#536466]'}`}
          >
            {fileNotice}
          </p>
        )}
      </section>

      {/* Status and result */}
      <div role="status" aria-live="polite">
        {status === 'loading' && (
          <p className="flex items-center gap-2 text-sm font-medium text-[#30484a]">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            Simplifying your text...
          </p>
        )}
      </div>

      {status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[#9A4A41]/40 bg-[#9A4A41]/10 p-3 text-sm text-[#6e342d]"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Could not simplify the text</p>
            <p>{errorMessage} Your text is still here, so you can try again.</p>
          </div>
        </div>
      )}

      {status === 'success' && (
        <section aria-label="Simplification result" className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="sage" icon={CheckCircle2}>Simplified</Badge>
            {isMockMode && <Badge variant="almond">Demo result</Badge>}
          </div>

          <div className="rounded-xl border border-[#D8CEBC] bg-[#F2EBE0] p-4">
            <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#536466]">
              Original text
            </h4>
            <p style={readingStyle} className="whitespace-pre-wrap break-words text-[#2A3638]">
              {originalText}
            </p>
          </div>

          <div className="rounded-xl border-2 border-[#4D6A6D] bg-white p-4">
            <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#30484a]">
              Simplified text
            </h4>
            <p style={readingStyle} className="whitespace-pre-wrap break-words text-[#2A3638]">
              {simplifiedText}
            </p>
          </div>

          {isMockMode && (
            <p className="text-sm text-[#536466]">
              Demo mode: this result comes from a simple word-swapping demo, not a real AI model.
            </p>
          )}
        </section>
      )}
    </div>
  );
}