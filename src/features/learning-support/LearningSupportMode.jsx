
import { useEffect, useState } from 'react';

import {
  BookOpen,
  Brain,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

import Button from '../../components/ui/Button';

import {
  extractDocumentPages
} from '../../services/documentService';

import {
  processLearningText
} from '../../services/accessibilityService';

const MODES = [
  { id: 'simplify', label: 'Simplify' },
  { id: 'summarize', label: 'Summarize' },
  { id: 'concepts', label: 'Key concepts' }
];

export default function LearningSupportMode({ material }) {
  return (
    <LearningPanel
      key={material?.id}
      material={material}
    />
  );
}

function LearningPanel({ material }) {

  const [pages, setPages] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [inputText, setInputText] = useState('');

  const [mode, setMode] = useState('simplify');
  const [result, setResult] = useState('');
  const [resultMode, setResultMode] = useState('');
  const [originalText, setOriginalText] = useState('');

  const [fontSize, setFontSize] = useState(18);
  const [lineSpacing, setLineSpacing] = useState(1.8);
  const [dyslexiaFont, setDyslexiaFont] = useState(true);

  const [extracting, setExtracting] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDocument() {
      try {
        setExtracting(true);
        setError('');

        const extracted = await extractDocumentPages(material);

        if (!cancelled) {
          setPages(extracted);
          setPageIndex(0);
          setInputText(extracted[0] || '');

          if (!extracted.some(page => page.trim())) {
            setNotice(
              'No readable text was found. This document may require OCR.'
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setExtracting(false);
        }
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
    };
  }, [material]);

  const readingStyle = {
    fontSize,
    lineHeight: lineSpacing,
    fontFamily: dyslexiaFont
      ? 'Verdana, Tahoma, sans-serif'
      : 'inherit',
    letterSpacing: dyslexiaFont ? '0.04em' : 'normal',
    wordSpacing: dyslexiaFont ? '0.12em' : 'normal'
  };

  function changePage(index) {
    if (
      index < 0 ||
      index >= pages.length ||
      processing
    ) return;

    setPageIndex(index);
    setInputText(pages[index]);
    setResult('');
    setOriginalText('');
    setError('');
    setNotice('');
  }

  async function generateResult() {
    if (!inputText.trim() || processing) return;

    const text = inputText.trim();

    if (text.length > 12000) {
      setError('Select a shorter section of text.');
      return;
    }

    setProcessing(true);
    setError('');
    setNotice('');
    setResult('');

    try {
      const response = await processLearningText(text, mode);

      setOriginalText(text);
      setResult(response.text);
      setResultMode(mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
      setNotice('Result copied.');
    } catch {
      setNotice('Could not copy the result.');
    }
  }

  function downloadResult() {
    const blob = new Blob([result], {
      type: 'text/plain;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${resultMode}-page-${pageIndex + 1}.txt`;

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const resultHeading = {
    simplify: 'Simplified explanation',
    summarize: 'Summary',
    concepts: 'Key concepts'
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0D3B66]">
          <Brain size={24} aria-hidden="true" />
          Learning Support
        </h2>

        <p className="mt-1 text-sm opacity-80">
          Understand your study material at your own pace.
        </p>
      </div>

      {/* Reading preferences */}
      <section
        aria-label="Reading preferences"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[#CBD7E3] bg-[#EDF1F5] p-4"
      >
        <Button
          variant={dyslexiaFont ? 'primary' : 'outline'}
          aria-pressed={dyslexiaFont}
          onClick={() => setDyslexiaFont(v => !v)}
        >
          Reading-friendly font: {dyslexiaFont ? 'On' : 'Off'}
        </Button>

        <Button
          variant="outline"
          aria-label="Decrease text size"
          disabled={fontSize <= 14}
          onClick={() => setFontSize(v => Math.max(14, v - 2))}
        >
          A−
        </Button>

        <span aria-live="polite">{fontSize}px</span>

        <Button
          variant="outline"
          aria-label="Increase text size"
          disabled={fontSize >= 32}
          onClick={() => setFontSize(v => Math.min(32, v + 2))}
        >
          A+
        </Button>

        <label className="flex items-center gap-2">
          Line spacing

          <select
            value={lineSpacing}
            onChange={e => setLineSpacing(Number(e.target.value))}
            className="rounded-lg border border-[#CBD7E3] bg-white p-2"
          >
            <option value={1.5}>Normal</option>
            <option value={1.8}>Relaxed</option>
            <option value={2.2}>Spacious</option>
          </select>
        </label>
      </section>

      {/* Page navigation */}
      {pages.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">

          <Button
            variant="outline"
            icon={ChevronLeft}
            disabled={pageIndex === 0 || processing}
            onClick={() => changePage(pageIndex - 1)}
          >
            Previous
          </Button>

          <label className="flex items-center gap-2">
            {material.fileType === 'pdf' ? 'Page' : 'Section'}

            <select
              value={pageIndex}
              disabled={processing}
              onChange={e => changePage(Number(e.target.value))}
              className="rounded-lg border border-[#CBD7E3] bg-white p-2"
            >
              {pages.map((_, index) => (
                <option key={index} value={index}>
                  {index + 1}
                </option>
              ))}
            </select>

            of {pages.length}
          </label>

          <Button
            variant="outline"
            icon={ChevronRight}
            disabled={
              pageIndex === pages.length - 1 || processing
            }
            onClick={() => changePage(pageIndex + 1)}
          >
            Next
          </Button>

        </div>
      )}

      {/* AI mode selection */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {MODES.map(item => (
          <Button
            key={item.id}
            variant={mode === item.id ? 'primary' : 'outline'}
            aria-pressed={mode === item.id}
            disabled={processing}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {/* Extraction status */}
      {extracting && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border p-4"
        >
          <LoaderCircle className="animate-spin" />
          Extracting document text...
        </div>
      )}

      {/* Reading and result area */}
      <div className="grid items-start gap-4 lg:grid-cols-2">

        <section className="min-w-0 rounded-xl border border-[#CBD7E3] bg-white p-4">

          <h3 className="mb-3 flex items-center gap-2 font-bold text-[#0D3B66]">
            <BookOpen size={18} />
            Original content
          </h3>

          <textarea
            aria-label="Original study material"
            value={inputText}
            disabled={processing || extracting}
            onChange={e => {
              setInputText(e.target.value);
              setResult('');
              setOriginalText('');
            }}
            style={readingStyle}
            rows={14}
            placeholder="Extracted document text will appear here. You can also paste your own text."
            className="w-full resize-y rounded-lg border border-[#CBD7E3] bg-white p-3"
          />

          <p className="mt-2 text-xs opacity-70">
            {inputText.length} / 12000 characters
          </p>

          <p className="mt-2 text-xs opacity-70">
            Generating a result sends this text to Gemini.
            Avoid including confidential information.
          </p>

          <Button
            className="mt-4"
            icon={Brain}
            disabled={
              extracting ||
              processing ||
              !inputText.trim() ||
              inputText.length > 12000
            }
            onClick={generateResult}
          >
            {processing
              ? 'Generating...'
              : `Generate ${mode === 'concepts' ? 'key concepts' : mode === 'summarize' ? 'summary' : 'explanation'}`}
          </Button>

        </section>

        <section
          aria-label="AI-generated result"
          className="min-w-0 rounded-xl border border-[#CBD7E3] bg-white p-4"
        >

          <h3 className="mb-3 font-bold text-[#0D3B66]">
            {resultHeading[resultMode] || 'AI learning assistant'}
          </h3>

          {processing ? (
            <div
              role="status"
              className="flex min-h-64 flex-col items-center justify-center gap-3"
            >
              <LoaderCircle
                size={30}
                className="animate-spin"
              />

              <p>Preparing your study material...</p>
            </div>
          ) : result ? (
            <>
              <div
                style={readingStyle}
                className="max-h-[650px] overflow-y-auto whitespace-pre-wrap break-words"
              >
                {result}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  icon={Copy}
                  onClick={copyResult}
                >
                  Copy
                </Button>

                <Button
                  variant="outline"
                  icon={Download}
                  onClick={downloadResult}
                >
                  Download
                </Button>
              </div>

              <p className="mt-3 text-xs opacity-70">
                AI-generated from {originalText.length} characters
                of source material. Verify important information
                against the original document.
              </p>
            </>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center opacity-70">
              <Brain size={40} />

              <p>
                Select a page and a learning option
                to generate an explanation.
              </p>
            </div>
          )}

        </section>

      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
        >
          <AlertCircle size={20} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}

    </div>
  );
}
