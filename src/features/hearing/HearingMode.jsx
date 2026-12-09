
import { useEffect, useRef, useState } from 'react';

import {
  Headphones,
  Captions,
  Copy,
  Download,
  AlertCircle,
  LoaderCircle
} from 'lucide-react';

import Button from '../../components/ui/Button';

import {
  transcribeMaterial,
  getTranscriptionJob
} from '../../services/accessibilityService';

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

function formatTime(seconds, detailed = false) {

  const ms = Math.max(0, Math.round(seconds * 1000));

  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor(ms / 60000) % 60;
  const secs = Math.floor(ms / 1000) % 60;

  const pad = value => String(value).padStart(2, '0');

  if (detailed) {

    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${String(ms % 1000).padStart(3, '0')}`;

  }

  return hours
    ? `${pad(hours)}:${pad(minutes)}:${pad(secs)}`
    : `${pad(minutes)}:${pad(secs)}`;
}


function createVTT(segments) {

  return 'WEBVTT\n\n' + segments.map((segment, index) => {

    const text = segment.text.replace(/-->/g, '→');

    return `${index + 1}\n${formatTime(segment.start, true)} --> ${formatTime(segment.end, true)}\n${text}\n`;

  }).join('\n');
}


function downloadFile(content, filename, type) {

  const blob = new Blob([content], { type });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


export default function HearingMode({ material }) {

  return (
    <HearingPanel
      key={material?.id}
      material={material}
    />
  );
}


function HearingPanel({ material }) {

  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [currentTime, setCurrentTime] = useState(0);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [fontSize, setFontSize] = useState(18);

  const mediaRef = useRef(null);
  const runIdRef = useRef(0);

  useEffect(() => {

    return () => {
      runIdRef.current += 1;
    };

  }, []);

  const segments = result?.segments || [];

  const activeIndex = segments.findIndex(segment =>
    currentTime >= segment.start &&
    currentTime < segment.end
  );

  const activeCaption = segments[activeIndex]?.text || '';

  async function generateTranscript() {

    if (status === 'processing') return;

    const runId = ++runIdRef.current;

    setStatus('processing');
    setResult(null);
    setError('');
    setNotice('');

    try {

      const started = await transcribeMaterial(material);

      // Allow up to 20 minutes for CPU transcription.
      for (let attempt = 0; attempt < 600; attempt++) {

        if (runId !== runIdRef.current) return;

        const job = await getTranscriptionJob(started.jobId);

        if (runId !== runIdRef.current) return;

        if (job.status === 'completed') {

          setResult(job);
          setStatus('success');
          return;

        }

        if (job.status === 'failed') {

          throw new Error(job.error || 'Transcription failed.');

        }

        await sleep(2000);
      }

      throw new Error(
        'Transcription is taking longer than expected. Retry to check the existing job.'
      );

    } catch (err) {

      if (runId !== runIdRef.current) return;

      setError(err.message);
      setStatus('error');

    }
  }

  function seekTo(seconds) {

    if (!mediaRef.current) return;

    mediaRef.current.currentTime = seconds;
    setCurrentTime(seconds);

  }

  async function copyTranscript() {

    try {

      await navigator.clipboard.writeText(
        result?.transcript || ''
      );

      setNotice('Transcript copied.');

    } catch {

      setNotice('Unable to copy transcript.');

    }
  }

  if (!material || !['audio', 'video'].includes(material.fileType)) {

    return (
      <div className="rounded-xl border border-[#CBD7E3] bg-[#EDF1F5] p-6 text-center">

        <Headphones className="mx-auto mb-3" size={32} />

        <h3 className="font-bold">
          Audio or video required
        </h3>

        <p className="mt-2 text-sm">
          Upload an audio or video lecture to generate
          transcripts and captions.
        </p>

      </div>
    );

  }

  const isVideo = material.fileType === 'video';

  const mediaProps = {
    ref: mediaRef,
    src: material.fileUrl,
    controls: true,
    preload: 'metadata',
    onTimeUpdate: event =>
      setCurrentTime(event.currentTarget.currentTime),
    onSeeked: event =>
      setCurrentTime(event.currentTarget.currentTime),
    onError: () =>
      setNotice('The browser could not play this media file.')
  };

  return (

    <div className="space-y-5">

      <div>

        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0D3B66]">

          <Headphones size={24} />

          Hearing Mode

        </h2>

        <p className="mt-1 text-sm text-[#565B64]">
          Follow lectures with readable transcripts
          and synchronized captions.
        </p>

      </div>

      <div className="flex flex-wrap items-center gap-3">

        <Button
          icon={Captions}
          disabled={status === 'processing'}
          onClick={generateTranscript}
        >
          {status === 'processing'
            ? 'Generating transcript...'
            : 'Generate transcript'}
        </Button>

        <Button
          variant="outline"
          aria-pressed={captionsEnabled}
          onClick={() => setCaptionsEnabled(value => !value)}
        >
          Captions: {captionsEnabled ? 'On' : 'Off'}
        </Button>

        <Button
          variant="outline"
          aria-label="Decrease transcript font size"
          disabled={fontSize <= 14}
          onClick={() => setFontSize(value => Math.max(14, value - 2))}
        >
          A−
        </Button>

        <span>{fontSize}px</span>

        <Button
          variant="outline"
          aria-label="Increase transcript font size"
          disabled={fontSize >= 30}
          onClick={() => setFontSize(value => Math.min(30, value + 2))}
        >
          A+
        </Button>

      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">

        {/* Media player */}

        <section className="min-w-0 rounded-xl border border-[#CBD7E3] bg-white p-4">

          <h3 className="mb-3 font-bold text-[#0D3B66]">
            Lecture player
          </h3>

          {isVideo ? (

            <video
              {...mediaProps}
              className="w-full rounded-lg bg-black"
            />

          ) : (

            <audio
              {...mediaProps}
              className="w-full"
            />

          )}

          {captionsEnabled && (

            <div
              className="mt-3 min-h-20 rounded-lg bg-black p-4 text-center text-white"
              style={{
                fontSize,
                lineHeight: 1.6
              }}
            >

              {activeCaption ||
                (result
                  ? 'No speech at this moment.'
                  : 'Captions will appear after transcription.')}

            </div>

          )}

          {result && (

            <div className="mt-4 space-y-1 text-sm text-[#565B64]">

              <p>Detected language: {result.language}</p>

              <p>Duration: {formatTime(result.duration || 0)}</p>

              <p>
                Automatically generated captions may contain errors.
              </p>

            </div>

          )}

        </section>

        {/* Transcript */}

        <section className="min-w-0 rounded-xl border border-[#CBD7E3] bg-white p-4">

          <h3 className="mb-3 font-bold text-[#0D3B66]">
            Timestamped transcript
          </h3>

          {status === 'processing' && (

            <div
              role="status"
              className="flex min-h-56 flex-col items-center justify-center gap-3 text-center"
            >

              <LoaderCircle
                size={32}
                className="animate-spin"
              />

              <p>Transcribing your lecture...</p>

              <p className="text-sm opacity-70">
                The first run may take longer while
                the model downloads.
              </p>

            </div>

          )}

          {status === 'idle' && (

            <p className="py-12 text-center text-sm opacity-70">
              Generate a transcript to follow this lecture.
            </p>

          )}

          {status === 'success' && segments.length === 0 && (

            <p role="status">
              No recognizable speech was detected.
            </p>

          )}

          {segments.length > 0 && (

            <>

              <p className="mb-3 text-xs opacity-70">
                Select a timestamp to jump to that part
                of the lecture.
              </p>

              <div
                className="max-h-[500px] space-y-2 overflow-y-auto"
                aria-label="Transcript segments"
              >

                {segments.map((segment, index) => (

                  <button
                    key={index}
                    type="button"
                    aria-current={activeIndex === index ? 'true' : undefined}
                    onClick={() => seekTo(segment.start)}
                    className={`block w-full rounded-lg border p-3 text-left transition-colors ${
                      activeIndex === index
                        ? 'border-[#0D3B66] bg-[#E6EFF7]'
                        : 'border-[#CBD7E3] hover:bg-[#EDF1F5]'
                    }`}
                  >

                    <span className="mb-1 block text-xs font-bold text-[#0D3B66]">

                      {formatTime(segment.start)}
                      {' — '}
                      {formatTime(segment.end)}

                    </span>

                    <span style={{ fontSize, lineHeight: 1.7 }}>
                      {segment.text}
                    </span>

                  </button>

                ))}

              </div>

              <div className="mt-4 flex flex-wrap gap-2">

                <Button
                  variant="outline"
                  icon={Copy}
                  onClick={copyTranscript}
                >
                  Copy
                </Button>

                <Button
                  variant="outline"
                  icon={Download}
                  onClick={() =>
                    downloadFile(
                      result.transcript,
                      'transcript.txt',
                      'text/plain;charset=utf-8'
                    )
                  }
                >
                  TXT
                </Button>

                <Button
                  variant="outline"
                  icon={Download}
                  onClick={() =>
                    downloadFile(
                      createVTT(segments),
                      'captions.vtt',
                      'text/vtt;charset=utf-8'
                    )
                  }
                >
                  VTT
                </Button>

              </div>

            </>

          )}

        </section>

      </div>

      {error && (

        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
        >

          <AlertCircle size={20} />

          {error}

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
