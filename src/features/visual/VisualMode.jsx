
import { useEffect, useRef, useState } from 'react';

import {
  Eye,
  Play,
  Pause,
  Square,
  Volume2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

import Button from '../../components/ui/Button';

import {
  extractDocumentPages
} from '../../services/documentService';

import {
  splitIntoSpeechChunks
} from './utils/splitIntoSpeechChunks';


export default function VisualMode({ material }) {
  return (
    <VisualReader
      key={material.id}
      material={material}
    />
  );
}


function VisualReader({ material }) {

  const [pages, setPages] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);

  const [fontSize, setFontSize] = useState(20);
  const [lineSpacing, setLineSpacing] = useState(1.8);
  const [highContrast, setHighContrast] = useState(false);

  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');

  const [speechStatus, setSpeechStatus] = useState('idle');
  const [activeChunk, setActiveChunk] = useState(-1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const sessionRef = useRef(0);
  const utteranceRef = useRef(null);
  const readerRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const isDocument = ['pdf', 'text'].includes(
    material.fileType
  );


  // Load document text

  useEffect(() => {

    let cancelled = false;

    async function loadDocument() {

      try {

        setLoading(true);
        setError('');

        if (isDocument) {

          const extracted = await extractDocumentPages(material);

          if (!cancelled) {

            setPages(extracted);
            setPageIndex(0);

            if (!extracted.some(page => page.trim())) {
              setError(
                'No selectable text found. Scanned documents require OCR.'
              );
            }

          }

        } else if (material.fileType === 'image') {

          if (!cancelled) {

            setPages([
              `Material title: ${material.title}. File name: ${material.fileName}. Image contents cannot be read without OCR or image description.`
            ]);

          }

        } else {

          if (!cancelled) {

            setPages([]);

            setError(
              'For audio and video materials, use the lecture player or Hearing Mode.'
            );

          }

        }

      } catch (err) {

        if (!cancelled) {
          setError(err.message);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    loadDocument();

    return () => {
      cancelled = true;
    };

  }, [material, isDocument]);


  // Load available speech voices

  useEffect(() => {

    if (!speechSupported) return;

    const synth = window.speechSynthesis;

    function loadVoices() {
      setVoices(synth.getVoices());
    }

    loadVoices();

    synth.addEventListener('voiceschanged', loadVoices);

    return () => {

      synth.removeEventListener(
        'voiceschanged',
        loadVoices
      );

      sessionRef.current += 1;
      synth.cancel();

    };

  }, [speechSupported]);


  const currentText = pages[pageIndex] || '';

  const chunks = currentText.trim()
    ? splitIntoSpeechChunks(currentText)
    : [];

  const isSpeaking = [
    'starting',
    'speaking',
    'paused'
  ].includes(speechStatus);


  // Speech controls

  function stopSpeech() {

    sessionRef.current += 1;

    if (speechSupported) {
      window.speechSynthesis.cancel();
    }

    utteranceRef.current = null;

    setSpeechStatus('idle');
    setActiveChunk(-1);

  }


  function readAloud() {

    if (!speechSupported || !chunks.length) return;

    stopSpeech();
    setError('');

    const sessionId = ++sessionRef.current;

    const synth = window.speechSynthesis;

    const voice = voices.find(
      item => item.voiceURI === selectedVoice
    );

    function speakChunk(index) {

      if (sessionId !== sessionRef.current) return;

      if (index >= chunks.length) {

        setSpeechStatus('completed');
        setActiveChunk(-1);

        utteranceRef.current = null;

        return;

      }

      const utterance = new SpeechSynthesisUtterance(
        chunks[index]
      );

      utterance.rate = rate;

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }

      utterance.onstart = () => {

        if (sessionId !== sessionRef.current) return;

        setSpeechStatus('speaking');
        setActiveChunk(index);

      };

      utterance.onend = () => {

        if (sessionId !== sessionRef.current) return;

        speakChunk(index + 1);

      };

      utterance.onerror = event => {

        if (sessionId !== sessionRef.current) return;

        setSpeechStatus('idle');
        setActiveChunk(-1);

        if (!['canceled', 'interrupted'].includes(event.error)) {

          setError(
            `Speech playback failed: ${event.error}. Try another voice.`
          );

        }

      };

      utteranceRef.current = utterance;

      setSpeechStatus('starting');

      synth.speak(utterance);

    }

    speakChunk(0);

  }


  function pauseSpeech() {

    if (!speechSupported) return;

    window.speechSynthesis.pause();

    setSpeechStatus('paused');

  }


  function resumeSpeech() {

    if (!speechSupported) return;

    window.speechSynthesis.resume();

    setSpeechStatus('speaking');

  }


  function changePage(index) {

    if (index < 0 || index >= pages.length) return;

    stopSpeech();

    setPageIndex(index);

    readerRef.current?.scrollTo({
      top: 0
    });

  }


  // Keep the currently spoken section visible

  useEffect(() => {

    if (activeChunk < 0) return;

    readerRef.current
      ?.querySelector('[data-speaking="true"]')
      ?.scrollIntoView({
        block: 'nearest',
        behavior: 'auto'
      });

  }, [activeChunk]);


  const readingStyle = {
    fontSize,
    lineHeight: lineSpacing
  };

  const sectionName =
    material.fileType === 'pdf' ? 'Page' : 'Section';


  return (

    <div className="space-y-5">

      {/* Header */}

      <div>

        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0D3B66]">

          <Eye size={24} aria-hidden="true" />

          Visual Mode

        </h2>

        <p className="mt-1 text-sm text-[#565B64]">
          Read and listen to your study material
          with accessible reading controls.
        </p>

      </div>


      {/* Reading preferences */}

      <section
        aria-label="Reading preferences"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[#CBD7E3] bg-[#EDF1F5] p-4"
      >

        <Button
          variant="outline"
          aria-label="Decrease font size"
          disabled={fontSize <= 14}
          onClick={() => setFontSize(v => Math.max(14, v - 2))}
        >
          A−
        </Button>

        <span aria-live="polite">{fontSize}px</span>

        <Button
          variant="outline"
          aria-label="Increase font size"
          disabled={fontSize >= 36}
          onClick={() => setFontSize(v => Math.min(36, v + 2))}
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

        <Button
          variant={highContrast ? 'primary' : 'outline'}
          aria-pressed={highContrast}
          onClick={() => setHighContrast(v => !v)}
        >
          High contrast: {highContrast ? 'On' : 'Off'}
        </Button>

      </section>


      {/* Text-to-speech controls */}

      <section
        aria-label="Text to speech controls"
        className="space-y-3 rounded-xl border border-[#CBD7E3] bg-white p-4"
      >

        <h3 className="flex items-center gap-2 font-bold text-[#0D3B66]">

          <Volume2 size={20} aria-hidden="true" />

          Read Aloud

        </h3>

        <div className="flex flex-wrap items-center gap-2">

          <Button
            icon={Play}
            disabled={
              !speechSupported ||
              !currentText.trim() ||
              isSpeaking ||
              loading
            }
            onClick={readAloud}
          >
            Read aloud
          </Button>

          <Button
            variant="outline"
            icon={Pause}
            disabled={speechStatus !== 'speaking'}
            onClick={pauseSpeech}
          >
            Pause
          </Button>

          <Button
            variant="outline"
            icon={Play}
            disabled={speechStatus !== 'paused'}
            onClick={resumeSpeech}
          >
            Resume
          </Button>

          <Button
            variant="outline"
            icon={Square}
            disabled={!isSpeaking}
            onClick={stopSpeech}
          >
            Stop
          </Button>

        </div>

        <div className="flex flex-wrap items-center gap-4">

          <label className="flex items-center gap-2">

            Reading speed

            <select
              value={rate}
              disabled={isSpeaking}
              onChange={e => setRate(Number(e.target.value))}
              className="rounded-lg border border-[#CBD7E3] bg-white p-2"
            >

              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>

            </select>

          </label>

          <label className="flex min-w-0 flex-wrap items-center gap-2">

            Voice

            <select
              value={selectedVoice}
              disabled={isSpeaking}
              onChange={e => setSelectedVoice(e.target.value)}
              className="max-w-full rounded-lg border border-[#CBD7E3] bg-white p-2"
            >

              <option value="">Default voice</option>

              {voices.map(voice => (

                <option
                  key={voice.voiceURI}
                  value={voice.voiceURI}
                >

                  {voice.name} ({voice.lang})

                </option>

              ))}

            </select>

          </label>

        </div>

        <p
          role="status"
          className="text-sm text-[#565B64]"
        >

          {!speechSupported
            ? 'Speech synthesis is unavailable in this browser.'
            : speechStatus === 'speaking'
              ? `Reading ${sectionName.toLowerCase()} ${pageIndex + 1} aloud...`
              : speechStatus === 'starting'
                ? 'Starting speech...'
                : speechStatus === 'paused'
                  ? 'Reading paused.'
                  : speechStatus === 'completed'
                    ? 'Reading completed.'
                    : 'Select a page and click Read aloud.'}

        </p>

      </section>


      {/* Page navigation */}

      {pages.length > 0 && (

        <div className="flex flex-wrap items-center justify-between gap-3">

          <Button
            variant="outline"
            icon={ChevronLeft}
            disabled={pageIndex === 0}
            onClick={() => changePage(pageIndex - 1)}
          >
            Previous
          </Button>

          <label className="flex items-center gap-2">

            {sectionName}

            <select
              value={pageIndex}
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
            disabled={pageIndex >= pages.length - 1}
            onClick={() => changePage(pageIndex + 1)}
          >
            Next
          </Button>

        </div>

      )}


      {/* Accessible reading area */}

      <section
        ref={readerRef}
        tabIndex={0}
        aria-label="Accessible reading content"
        style={readingStyle}
        className={`min-h-64 max-h-[650px] overflow-y-auto rounded-xl border p-5 sm:p-8 ${
          highContrast
            ? 'border-black bg-black text-white'
            : 'border-[#CBD7E3] bg-white text-[#2B1D16]'
        }`}
      >

        {loading ? (

          <div
            role="status"
            className="flex items-center gap-3"
          >

            <LoaderCircle className="animate-spin" />

            Extracting document text...

          </div>

        ) : currentText.trim() ? (

          <>

            <h3 className="mb-5 font-bold text-[#0D3B66]">

              {material.fileType === 'image'
                ? 'Material information'
                : `${sectionName} ${pageIndex + 1}`}

            </h3>

            <div className="space-y-3">

              {chunks.map((chunk, index) => (

                <p
                  key={index}
                  data-speaking={activeChunk === index}
                  className={`whitespace-pre-wrap break-words rounded-md p-1 ${
                    activeChunk === index
                      ? highContrast
                        ? 'bg-yellow-300 text-black'
                        : 'bg-[#E6EFF7] text-[#082744]'
                      : ''
                  }`}
                >

                  {chunk}

                </p>

              ))}

            </div>

          </>

        ) : (

          <p>No readable text is available on this page.</p>

        )}

      </section>


      {error && (

        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
        >

          <AlertCircle size={20} className="shrink-0" />

          <p>{error}</p>

        </div>

      )}

    </div>

  );
}
