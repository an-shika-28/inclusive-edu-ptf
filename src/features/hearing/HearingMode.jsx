import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Captions,
  CheckCircle2,
  FileAudio,
  Headphones,
  LoaderCircle
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  getTranscriptionJob,
  isMockMode,
  transcribeMaterial
} from '../../services/accessibilityService';

const POLL_INTERVAL_MS = 1000;
const MAX_POLLS = 60; // about one minute, then show a timeout message

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The key makes React reset all hearing state whenever the material changes.
export default function HearingMode({ material }) {
  return <HearingPanel key={material?.id ?? 'no-material'} material={material} />;
}

function HearingPanel({ material }) {
  // status: 'idle' | 'processing' | 'success' | 'error'
  const [status, setStatus] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copyStatus, setCopyStatus] = useState('idle'); // 'idle' | 'copied' | 'failed'
  const runIdRef = useRef(0);

  // Stop any running transcription check when leaving this mode.
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
    };
  }, []);

  if (!material) {
    return (
      <StateMessage
        icon={AlertCircle}
        title="No material selected"
        message="Open a material from your dashboard to use Hearing Mode."
      />
    );
  }

  if (!['audio', 'video'].includes(material.fileType)) {
    return (
      <StateMessage
        icon={FileAudio}
        title="Transcripts are for audio and video"
        message={`This material is a ${material.fileType} file, so there is no speech to transcribe. Open an audio or video file to use Hearing Mode.`}
        isAlert
      />
    );
  }

  if (material.status === 'processing') {
    return (
      <StateMessage
        icon={LoaderCircle}
        title="Material is still processing"
        message="You can generate a transcript once processing is complete."
        spin
      />
    );
  }

  if (material.status === 'failed') {
    return (
      <StateMessage
        icon={AlertCircle}
        title="Material could not be processed"
        message="A transcript is not available for this file. Try uploading it again."
        isAlert
      />
    );
  }

  const handleGenerate = async () => {
    runIdRef.current += 1;
    const runId = runIdRef.current;
    setStatus('processing');
    setTranscript('');
    setErrorMessage('');
    setCopyStatus('idle');

    try {
      const started = await transcribeMaterial(material);
      if (runId !== runIdRef.current) return;

      // The contract allows a synchronous result as well as a job id.
      if (started.transcript) {
        setTranscript(started.transcript);
        setStatus('success');
        return;
      }

      for (let attempt = 0; attempt < MAX_POLLS; attempt += 1) {
        await sleep(POLL_INTERVAL_MS);
        if (runId !== runIdRef.current) return;

        const job = await getTranscriptionJob(started.jobId);
        if (runId !== runIdRef.current) return;

        if (job.status === 'completed') {
          setTranscript(job.transcript || '');
          setStatus('success');
          return;
        }
        if (job.status === 'failed') {
          throw new Error(job.error || 'The transcript could not be generated.');
        }
      }
      throw new Error(
        'Transcription is taking longer than expected. Please try again in a moment.'
      );
    } catch (error) {
      if (runId !== runIdRef.current) return;
      setErrorMessage(error.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  const hasTranscript = status === 'success' && transcript.trim() !== '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#30484a]">
          <Headphones size={20} aria-hidden="true" />
          Transcript
        </h3>
        {hasTranscript && (
          <Badge variant="sage" icon={CheckCircle2}>Transcript ready</Badge>
        )}
        {status === 'idle' && <Badge variant="olive">No transcript yet</Badge>}
      </div>

      <p className="text-sm text-[#536466]">
        Turn the speech in this {material.fileType} file into readable text.
      </p>

      {isMockMode && (
        <p className="rounded-lg border border-[#A0A083]/50 bg-[#A0A083]/15 px-3 py-2 text-sm text-[#3d4b3d]">
          Demo mode: the transcript below is sample text, not generated from your file.
        </p>
      )}

      <Button
        icon={Captions}
        onClick={handleGenerate}
        isLoading={status === 'processing'}
        className="w-full sm:w-auto"
      >
        {status === 'processing'
          ? 'Generating transcript...'
          : status === 'success' || status === 'error'
            ? 'Generate again'
            : 'Generate transcript'}
      </Button>

      <div role="status" aria-live="polite">
        {status === 'processing' && (
          <p className="flex items-center gap-2 text-sm font-medium text-[#30484a]">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            Processing your file. This can take a moment.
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
            <p className="font-bold">Transcript failed</p>
            <p>{errorMessage} Use “Generate again” to retry.</p>
          </div>
        </div>
      )}

      {status === 'success' && !hasTranscript && (
        <StateMessage
          icon={FileAudio}
          title="No speech found"
          message="We could not find any speech in this file, so there is no transcript to show."
        />
      )}

      {hasTranscript && (
        <div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Transcript text"
            className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[#D8CEBC] bg-white p-4 text-base leading-7 text-[#2A3638]"
          >
            {transcript}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              Copy transcript
            </Button>
            <span role="status" className="text-sm text-[#536466]">
              {copyStatus === 'copied' && 'Transcript copied.'}
              {copyStatus === 'failed' && 'Could not copy. Select the text and copy it manually.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function StateMessage({ icon: Icon, title, message, spin = false, isAlert = false }) {
  return (
    <div
      role={isAlert ? 'alert' : 'status'}
      className="rounded-xl border border-[#D8CEBC] bg-[#F2EBE0] p-5 text-center"
    >
      <Icon
        size={28}
        className={`mx-auto mb-3 text-[#798478] ${spin ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <h3 className="font-bold text-[#30484a]">{title}</h3>
      <p className="mt-2 text-sm text-[#536466]">{message}</p>
    </div>
  );
}