import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, LoaderCircle, Pause, Play, Square } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import ReadingToolbar from '../../components/accessibility/ReadingToolbar';
import { extractPdfText } from './utils/extractPdfText';
import { splitIntoSpeechChunks } from './utils/splitIntoSpeechChunks';

export default function VisualMode({ material }) {
  const [fontSize, setFontSize] = useState(18);
  const [lineSpacing, setLineSpacing] = useState(1.6);
  const [highContrast, setHighContrast] = useState(false);
  const [readableText, setReadableText] = useState({
    key: '',
    status: 'idle',
    text: '',
    pages: [],
    pageCount: 0,
    pagesProcessed: 0,
    currentPage: 0,
    message: ''
  });
  const [pdfRetryCount, setPdfRetryCount] = useState(0);
  const [videoCaptions, setVideoCaptions] = useState({ key: '', status: 'idle', text: '' });
  const [speechState, setSpeechState] = useState({
    key: '',
    status: 'idle',
    message: '',
    currentPage: null
  });
  const utteranceRef = useRef(null);
  const speechSessionRef = useRef(0);
  const speechQueueRef = useRef([]);
  const speechIndexRef = useRef(0);
  const embeddedVideoRef = useRef(null);

  const materialKey = material
    ? `${material.id}:${material.fileUrl || ''}:${material.status}:${material.fileType}`
    : 'no-material';
  const readableKey = `${materialKey}:${pdfRetryCount}`;

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    if (
      material?.status !== 'ready' ||
      !['pdf', 'text'].includes(material.fileType) ||
      !material.fileUrl
    ) {
      return undefined;
    }

    let active = true;
    const controller = new AbortController();
    const extractedPages = [];

    if (material.fileType === 'pdf') {
      extractPdfText(material.fileUrl, {
        signal: controller.signal,
        onProgress: ({ pageNumber, pageCount, pagesProcessed }) => {
          if (!active) return;
          setReadableText((previous) => {
            const current = previous.key === readableKey
              ? previous
              : { text: '', pages: [], pageCount: 0, pagesProcessed: 0 };
            return {
              ...current,
              key: readableKey,
              status: 'loading',
              pageCount,
              pagesProcessed,
              currentPage: pageNumber,
              message: `Extracting page ${pageNumber} of ${pageCount}...`
            };
          });
        },
        onPage: (page) => {
          if (!active) return;
          extractedPages.push(page);
          setReadableText((previous) => ({
            ...previous,
            key: readableKey,
            status: 'loading',
            pages: [...extractedPages],
            text: extractedPages.map((item) => item.text).join('\n\n'),
            pageCount: previous.pageCount,
            pagesProcessed: page.pageNumber,
            currentPage: page.pageNumber
          }));
        }
      })
        .then((result) => {
          if (!active) return;
          setReadableText({
            key: readableKey,
            status: result.text.trim() ? 'ready' : 'empty',
            text: result.text,
            pages: result.pages,
            pageCount: result.pageCount,
            pagesProcessed: result.pageCount,
            currentPage: result.pageCount,
            message: ''
          });
        })
        .catch((error) => {
          if (!active || error.name === 'AbortError') return;
          setReadableText({
            key: readableKey,
            status: 'error',
            text: '',
            pages: [],
            pageCount: 0,
            pagesProcessed: 0,
            currentPage: 0,
            message: getPdfErrorMessage(error)
          });
        });
    } else {
      fetch(material.fileUrl, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error('Text retrieval failed');
          return response.text();
        })
        .then((text) => {
          if (!active) return;
          setReadableText({
            key: readableKey,
            status: text.trim() ? 'ready' : 'empty',
            text,
            pages: [],
            pageCount: 0,
            pagesProcessed: 0,
            currentPage: 0,
            message: ''
          });
        })
        .catch((error) => {
          if (!active || error.name === 'AbortError') return;
          setReadableText({
            key: readableKey,
            status: 'error',
            text: '',
            pages: [],
            pageCount: 0,
            pagesProcessed: 0,
            currentPage: 0,
            message: 'The text document could not be retrieved.'
          });
        });
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [material, materialKey, readableKey]);

  useEffect(() => {
    if (
      material?.status !== 'ready' ||
      material.fileType !== 'video' ||
      !material.fileUrl
    ) {
      return undefined;
    }

    const video = embeddedVideoRef.current;
    if (!video?.textTracks) return undefined;

    let active = true;
    const attachedTracks = new Set();
    const textTrackList = video.textTracks;
    const collectCaptions = () => {
      if (!active) return;
      const tracks = Array.from(textTrackList);
      tracks.forEach((track) => {
        if (!attachedTracks.has(track)) {
          if (track.kind === 'captions' || track.kind === 'subtitles') {
            if (track.mode === 'disabled') track.mode = 'hidden';
            track.addEventListener('cuechange', collectCaptions);
          }
          attachedTracks.add(track);
        }
      });
      const cues = tracks
        .filter((track) => track.kind === 'captions' || track.kind === 'subtitles')
        .flatMap((track) => track.cues ? Array.from(track.cues) : [])
        .sort((first, second) => first.startTime - second.startTime)
        .map((cue) => cue.text.replace(/<[^>]*>/g, '').trim())
        .filter(Boolean);
      const text = cues.join('\n');
      setVideoCaptions({
        key: materialKey,
        status: text ? 'ready' : 'unavailable',
        text
      });
    };
    const handleMediaError = () => {
      if (active) setVideoCaptions({ key: materialKey, status: 'unavailable', text: '' });
    };

    textTrackList.addEventListener('addtrack', collectCaptions);
    textTrackList.addEventListener('change', collectCaptions);
    video.addEventListener('loadedmetadata', collectCaptions);
    video.addEventListener('loadeddata', collectCaptions);
    video.addEventListener('error', handleMediaError);
    collectCaptions();

    return () => {
      active = false;
      textTrackList.removeEventListener('addtrack', collectCaptions);
      textTrackList.removeEventListener('change', collectCaptions);
      attachedTracks.forEach((track) => track.removeEventListener('cuechange', collectCaptions));
      video.removeEventListener('loadedmetadata', collectCaptions);
      video.removeEventListener('loadeddata', collectCaptions);
      video.removeEventListener('error', handleMediaError);
    };
  }, [material, materialKey]);

  useEffect(() => {
    return () => {
      speechSessionRef.current += 1;
      utteranceRef.current = null;
      speechQueueRef.current = [];
      speechIndexRef.current = 0;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [materialKey]);

  const currentText = readableText.key === readableKey
    ? readableText
    : {
        status:
          material?.status === 'ready' &&
          ['pdf', 'text'].includes(material.fileType) &&
          material.fileUrl
            ? 'loading'
            : 'idle',
        text: '',
        pages: [],
        pageCount: 0,
        pagesProcessed: 0,
        currentPage: 0,
        message: material?.fileType === 'pdf'
          ? 'Loading PDF text...'
          : 'Loading the text document...'
      };
  const currentVideoCaptions =
    videoCaptions.key === materialKey ? videoCaptions : { status: 'idle', text: '' };
  const speechStatus = speechState.key === materialKey ? speechState.status : 'idle';
  const speechMessage = speechState.key === materialKey ? speechState.message : '';
  const currentSpeechPage = speechState.key === materialKey ? speechState.currentPage : null;
  const updateSpeech = (status, message = '', currentPage = currentSpeechPage) => {
    setSpeechState({ key: materialKey, status, message, currentPage });
  };
  const imageMetadata =
    material?.fileType === 'image' && material.status === 'ready'
      ? [
          material.title ? `Material title: ${material.title}.` : '',
          material.fileName ? `File name: ${material.fileName}.` : '',
          `File type: ${material.mimeType || 'image'}.`
        ]
          .filter(Boolean)
          .join(' ')
      : '';
  const speechText = (() => {
    if (currentText.status === 'ready') return currentText.text;
    if (imageMetadata) return imageMetadata;
    if (material?.fileType === 'video' && currentVideoCaptions.status === 'ready') {
      return currentVideoCaptions.text;
    }
    return '';
  })();
  const hasSpeechText = Boolean(speechText.trim());

  const speechChunks = useMemo(() => {
    if (
      material.fileType === 'pdf' &&
      readableText.key === readableKey &&
      readableText.status === 'ready'
    ) {
      return readableText.pages.flatMap((page) =>
        splitIntoSpeechChunks(page.text).map((text) => ({
          text,
          pageNumber: page.pageNumber
        }))
      );
    }

    if (!speechText.trim()) return [];
    return splitIntoSpeechChunks(speechText).map((text) => ({ text, pageNumber: null }));
  }, [material.fileType, readableText, readableKey, speechText]);

  const unavailableReason = (() => {
    if (material?.status === 'processing') return 'This material is still processing. Readable content is not available yet.';
    if (material?.status === 'failed') return 'This material failed to process, so readable content is unavailable.';
    if (material?.fileType === 'text') {
      if (!material.fileUrl) return 'The text file has no available URL to retrieve its content.';
      if (currentText.status === 'loading') return currentText.message || 'Loading the text document before it can be read aloud.';
      if (currentText.status === 'error') return currentText.message || 'The text document could not be retrieved.';
      if (currentText.status === 'empty') return 'This text document contains no readable content.';
    }
    if (material?.fileType === 'pdf') {
      if (!material.fileUrl) return 'This PDF has no available URL for text extraction.';
      if (currentText.status === 'loading') return currentText.message || 'Loading PDF text...';
      if (currentText.status === 'error') return currentText.message;
      if (currentText.status === 'empty') {
        return currentText.pageCount === 0
          ? 'This PDF contains no pages.'
          : 'No selectable text was found in this PDF. Scanned pages require OCR, which is not integrated.';
      }
    }
    if (material?.fileType === 'image') return 'OCR is not integrated. Read Aloud can use the actual material title and file metadata, not image contents.';
    if (material?.fileType === 'audio') return 'A transcript or captions are required. No transcript source is currently integrated.';
    if (material?.fileType === 'video') {
      if (!material.fileUrl) return 'This video has no available URL to inspect for embedded captions.';
      if (currentVideoCaptions.status === 'idle') return 'Checking whether the browser exposes embedded video captions.';
      return 'No browser-readable embedded caption track was found in this video.';
    }
    return 'Readable content is unavailable for this material.';
  })();

  const speakNextChunk = (sessionId) => {
    if (sessionId !== speechSessionRef.current) return;
    const chunk = speechQueueRef.current[speechIndexRef.current];
    if (!chunk) {
      speechQueueRef.current = [];
      updateSpeech('completed');
      return;
    }

    try {
      const utterance = new window.SpeechSynthesisUtterance(chunk.text);
      utterance.onstart = () => {
        if (sessionId === speechSessionRef.current) {
          updateSpeech('speaking', '', chunk.pageNumber);
        }
      };
      utterance.onpause = () => {
        if (sessionId === speechSessionRef.current) {
          updateSpeech('paused', '', chunk.pageNumber);
        }
      };
      utterance.onresume = () => {
        if (sessionId === speechSessionRef.current) {
          updateSpeech('speaking', '', chunk.pageNumber);
        }
      };
      utterance.onend = () => {
        if (sessionId !== speechSessionRef.current) return;
        utteranceRef.current = null;
        speechIndexRef.current += 1;
        if (speechIndexRef.current < speechQueueRef.current.length) {
          speakNextChunk(sessionId);
        } else {
          speechQueueRef.current = [];
          updateSpeech('completed', '', chunk.pageNumber);
        }
      };
      utterance.onerror = (event) => {
        if (sessionId !== speechSessionRef.current) return;
        utteranceRef.current = null;
        speechQueueRef.current = [];
        speechIndexRef.current = 0;
        if (event?.error === 'canceled') {
          updateSpeech('idle');
          return;
        }

        const message = event?.error === 'voice-unavailable'
          ? 'No speech voice is available. Check system text-to-speech settings or try another browser.'
          : 'Speech was interrupted. Start Read Aloud again to retry.';
        updateSpeech('error', message, chunk.pageNumber);
      };

      utteranceRef.current = utterance;
      updateSpeech('starting', '', chunk.pageNumber);
      window.speechSynthesis.speak(utterance);
    } catch {
      utteranceRef.current = null;
      speechQueueRef.current = [];
      speechIndexRef.current = 0;
      updateSpeech('error', 'Speech could not be started in this browser.');
    }
  };

  const readAloud = () => {
    if (
      !speechSupported ||
      ['starting', 'speaking', 'paused'].includes(speechStatus) ||
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending
    ) return;
    if (speechChunks.length === 0) {
      updateSpeech('idle', unavailableReason);
      return;
    }

    const sessionId = speechSessionRef.current + 1;
    speechSessionRef.current = sessionId;
    speechQueueRef.current = speechChunks;
    speechIndexRef.current = 0;
    speakNextChunk(sessionId);
  };

  const pauseSpeech = () => {
    if (!speechSupported || !['starting', 'speaking'].includes(speechStatus)) return;
    try {
      window.speechSynthesis.pause();
      updateSpeech('paused', '', currentSpeechPage);
    } catch {
      updateSpeech('error', 'Speech could not be paused in this browser.');
    }
  };

  const resumeSpeech = () => {
    if (!speechSupported || speechStatus !== 'paused') return;
    try {
      window.speechSynthesis.resume();
      updateSpeech('speaking', '', currentSpeechPage);
    } catch {
      updateSpeech('error', 'Speech could not be resumed in this browser.');
    }
  };

  const stopSpeech = () => {
    if (!speechSupported) return;
    speechSessionRef.current += 1;
    utteranceRef.current = null;
    speechQueueRef.current = [];
    speechIndexRef.current = 0;
    window.speechSynthesis.cancel();
    updateSpeech('idle');
  };

  const readingStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: lineSpacing
  };

  return (
    <Card className="p-4 sm:p-6" style={readingStyle}>
      <div style={readingStyle}>
        <h2 className="font-bold text-[#30484a]">Visual Mode</h2>
        <p className="mt-1 text-[#536466]">
          Adjust reading size and spacing, improve contrast, or listen to available readable content.
        </p>
      </div>

      <div className="mt-4">
        <ReadingToolbar
          fontSize={fontSize}
          onDecreaseFont={() => setFontSize((size) => Math.max(14, size - 2))}
          onIncreaseFont={() => setFontSize((size) => Math.min(32, size + 2))}
          lineSpacing={lineSpacing}
          onLineSpacingChange={setLineSpacing}
          highContrast={highContrast}
          onContrastToggle={() => setHighContrast((value) => !value)}
        />
      </div>

      {material.fileType === 'pdf' && (
        <section
          aria-label="PDF text extraction status"
          aria-live="polite"
          className="mt-4 rounded-lg border border-[#D8CEBC] bg-[#F2EBE0] p-3"
        >
          {material.status === 'processing' ? (
            <p>This PDF is still processing.</p>
          ) : material.status === 'failed' ? (
            <p role="alert">This PDF failed to process and cannot be read.</p>
          ) : !material.fileUrl ? (
            <p role="alert">PDF text is unavailable because this material has no file URL.</p>
          ) : currentText.status === 'loading' ? (
            <div>
              <p className="flex items-center gap-2 font-semibold text-[#536466]">
                <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                {currentText.message || 'Loading PDF text...'}
              </p>
              {currentText.pageCount > 0 && (
                <p className="mt-1 text-sm text-[#536466]">
                  {currentText.pagesProcessed} of {currentText.pageCount} pages processed.
                </p>
              )}
            </div>
          ) : currentText.status === 'ready' ? (
            <p className="font-semibold text-[#30484a]">
              PDF text ready. Readable text is available; {currentText.pagesProcessed} of {currentText.pageCount} pages processed.
            </p>
          ) : currentText.status === 'empty' ? (
            <p role="alert">
              {currentText.pageCount === 0
                ? 'This PDF contains no pages.'
                : 'No extractable text found. This may be a scanned PDF; OCR is required.'}
            </p>
          ) : currentText.status === 'error' ? (
            <div role="alert">
              <p>{currentText.message}</p>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() => setPdfRetryCount((count) => count + 1)}
              >
                Retry PDF extraction
              </Button>
            </div>
          ) : (
            <p>PDF text extraction is unavailable.</p>
          )}
        </section>
      )}

      <section aria-label="Read aloud controls" className="mt-4">
        <h3 className="mb-2 font-bold text-[#30484a]" style={readingStyle}>Read Aloud</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            icon={Play}
            onClick={readAloud}
            disabled={!speechSupported || ['starting', 'speaking', 'paused'].includes(speechStatus)}
            style={readingStyle}
          >
            Read aloud
          </Button>
          <Button
            variant="secondary"
            icon={Pause}
            onClick={pauseSpeech}
            disabled={!speechSupported || !['starting', 'speaking'].includes(speechStatus)}
            style={readingStyle}
          >
            Pause
          </Button>
          <Button
            variant="secondary"
            icon={Play}
            onClick={resumeSpeech}
            disabled={!speechSupported || speechStatus !== 'paused'}
            style={readingStyle}
          >
            Resume
          </Button>
          <Button
            variant="outline"
            icon={Square}
            onClick={stopSpeech}
            disabled={!speechSupported || !['starting', 'speaking', 'paused'].includes(speechStatus)}
            style={readingStyle}
          >
            Stop
          </Button>
        </div>
      </section>

      <div className="mt-3" aria-live="polite">
        {!speechSupported ? (
          <p className="text-sm text-[#536466]" style={readingStyle}>Text-to-speech is not supported in this browser.</p>
        ) : speechStatus === 'starting' ? (
          <p className="flex items-center gap-2 text-sm text-[#536466]" style={readingStyle}>
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
            Starting speech...
          </p>
        ) : speechStatus === 'speaking' ? (
          <p className="text-sm font-semibold text-[#4D6A6D]" style={readingStyle}>
            {currentSpeechPage && material.fileType === 'pdf'
              ? `Speaking PDF page ${currentSpeechPage} of ${currentText.pageCount}.`
              : 'Speaking available readable content.'}
          </p>
        ) : speechStatus === 'paused' ? (
          <p className="text-sm font-semibold text-[#4D6A6D]" style={readingStyle}>
            {currentSpeechPage && material.fileType === 'pdf'
              ? `Speech paused on PDF page ${currentSpeechPage} of ${currentText.pageCount}.`
              : 'Speech paused.'}
          </p>
        ) : speechStatus === 'completed' ? (
          <p className="text-sm font-semibold text-[#4D6A6D]" style={readingStyle}>
            {material.fileType === 'pdf' && currentSpeechPage
              ? `Read Aloud completed through page ${currentSpeechPage} of ${currentText.pageCount}.`
              : 'Read Aloud completed.'}
          </p>
        ) : speechStatus === 'error' ? (
          <p role="alert" className="text-sm font-semibold text-[#9A4A41]" style={readingStyle}>
            {speechMessage || 'Speech could not be played.'}
          </p>
        ) : hasSpeechText ? (
          <p className="text-sm text-[#536466]" style={readingStyle}>
            {material.fileType === 'image'
              ? 'Read Aloud will speak the material metadata only; it does not describe the image.'
              : 'Readable content is ready to be read aloud.'}
          </p>
        ) : (
          <p className="flex items-start gap-2 text-[#536466]" style={readingStyle}>
            <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden="true" />
            {speechMessage || unavailableReason}
          </p>
        )}
      </div>

      <section
        aria-label="Visual reading content"
        className={`mt-4 max-h-[480px] overflow-auto rounded-xl border p-5 sm:p-7 ${
          highContrast
            ? 'border-black bg-black text-white'
            : 'border-[#D8CEBC] bg-[#EAE0CC] text-[#2A3638]'
        }`}
        style={readingStyle}
      >
        {material.status === 'ready' && material.fileType === 'video' && material.fileUrl && (
          <video
            ref={embeddedVideoRef}
            src={material.fileUrl}
            preload="metadata"
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
          />
        )}
        {material.status !== 'ready' ? (
          <p>{unavailableReason}</p>
        ) : ['text', 'pdf'].includes(material.fileType) && !material.fileUrl ? (
          <p>{unavailableReason}</p>
        ) : ['text', 'pdf'].includes(material.fileType) && currentText.status === 'loading' && currentText.pages.length === 0 ? (
          <p className="flex items-center gap-2" aria-live="polite">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            {currentText.message || (material.fileType === 'pdf' ? 'Loading PDF text...' : 'Retrieving the text document...')}
          </p>
        ) : ['text', 'pdf'].includes(material.fileType) && currentText.status === 'error' ? (
          <p role="alert">{currentText.message || unavailableReason}</p>
        ) : ['text', 'pdf'].includes(material.fileType) && currentText.status === 'empty' ? (
          <p>
            {material.fileType === 'pdf'
              ? currentText.pageCount === 0
                ? 'This PDF contains no pages.'
                : 'No selectable text was found in this PDF. Scanned pages require OCR, which is not integrated.'
              : 'This text document is empty.'}
          </p>
        ) : material.fileType === 'pdf' &&
          currentText.status === 'loading' &&
          currentText.pages.length > 0 ? (
          <PDFPageContent pages={currentText.pages} partial />
        ) : material.fileType === 'pdf' && currentText.status === 'ready' ? (
          <PDFPageContent pages={currentText.pages} />
        ) : currentText.status === 'ready' ? (
          <div>
            <p className="whitespace-pre-wrap break-words">{currentText.text}</p>
          </div>
        ) : material.fileType === 'video' && currentVideoCaptions.status === 'ready' ? (
          <div>
            <p className="mb-3 font-bold">Embedded captions</p>
            <p className="whitespace-pre-wrap break-words">{currentVideoCaptions.text}</p>
          </div>
        ) : imageMetadata ? (
          <div>
            <p className="mb-2 font-bold">Material details (not an image description)</p>
            <p>{imageMetadata}</p>
          </div>
        ) : (
          <p>{unavailableReason}</p>
        )}
      </section>
    </Card>
  );
}

function PDFPageContent({ pages, partial = false }) {
  return (
    <div className="space-y-5">
      {pages.map((page) => (
        <article key={page.pageNumber} className="border-b border-[#798478]/40 pb-4 last:border-b-0">
          <h4 className="mb-2 font-bold">Page {page.pageNumber}</h4>
          <p className="whitespace-pre-wrap break-words">
            {page.text || 'No selectable text was found on this page.'}
          </p>
        </article>
      ))}
      {partial && <p aria-live="polite">More PDF pages are still being extracted.</p>}
    </div>
  );
}

function getPdfErrorMessage(error) {
  if (error?.name === 'PasswordException' || error?.code === 1 || error?.code === 2) {
    return 'This PDF is password-protected. Remove its password protection before reading it aloud.';
  }
  if (error?.name === 'InvalidPDFException' || error?.name === 'FormatError') {
    return 'This PDF is damaged or invalid and could not be read.';
  }
  if (
    error?.name === 'MissingPDFException' ||
    error?.name === 'UnexpectedResponseException' ||
    error?.name === 'NetworkError'
  ) {
    return 'The PDF could not be loaded. Check that the file is available and your connection is working, then retry.';
  }
  return 'Unable to read this PDF. Check that it is valid and accessible, then retry.';
}
