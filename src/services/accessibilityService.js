// Accessibility services for Hearing Mode and Learning Support Mode (Member D).
//
// Mock-first: every function returns the same shape the agreed API contract
// describes, so the UI works without a backend or API keys. When the Flask
// backend exists, set VITE_USE_MOCK=false in .env.local and the same
// functions call the real endpoints instead.
//
// Agreed endpoints (contract Section 5.4):
//   POST /api/accessibility/transcribe           -> { jobId, status }
//   GET  /api/accessibility/transcribe/:jobId    -> { jobId, status, transcript?, error? }
//   POST /api/accessibility/simplify             -> { simplifiedText }

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
// Same variable and default as materialService.js (Flask backend).
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
).replace(/\/$/, '');

// Components use this to show a "Demo" label while results are mocked.
export const isMockMode = USE_MOCK;

// Job status values used by transcription: 'processing' | 'completed' | 'failed'

// ---------- Shared request helper (real mode only) ----------

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch {
    throw new Error("Can't connect to the service right now. You can retry.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Response had no JSON body; handled below.
  }

  if (!response.ok) {
    throw new Error(data?.error || `The request failed (${response.status}).`);
  }
  return data;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- Transcription ----------

const MOCK_JOB_DURATION_MS = 2000;
const mockJobs = new Map();

const MOCK_TRANSCRIPT = [
  'Welcome to today\'s lesson. This is a demo transcript, not generated from your file.',
  'In this session we will look at how data is stored, organised and retrieved.',
  'First, remember that a good structure makes information easier to find.',
  'Second, always check your work by testing it with a small example.',
  'Thank you for listening. Please review your notes before the next class.'
].join('\n\n');

// Start a transcription job for an audio/video material.
export const transcribeMaterial = async (material) => {
  if (!material || !['audio', 'video'].includes(material.fileType)) {
    throw new Error('Transcripts are only available for audio and video files.');
  }

  if (USE_MOCK) {
    await sleep(300);
    const jobId = `mock-job-${Date.now()}`;
    mockJobs.set(jobId, {
      startedAt: Date.now(),
      // Demo helper: a file name containing "fail" shows the error state.
      shouldFail: /fail/i.test(material.fileName || '')
    });
    return { jobId, status: 'processing' };
  }

  // Assumption to confirm with the backend owner: the request sends only the
  // material id and the server looks up the stored file itself.
  return request('/api/accessibility/transcribe', {
    method: 'POST',
    body: JSON.stringify({ materialId: material.id })
  });
};

// Check the state of a transcription job.
export const getTranscriptionJob = async (jobId) => {
  if (USE_MOCK) {
    await sleep(150);
    const job = mockJobs.get(jobId);
    if (!job) {
      throw new Error('This transcription job could not be found.');
    }
    if (Date.now() - job.startedAt < MOCK_JOB_DURATION_MS) {
      return { jobId, status: 'processing' };
    }
    if (job.shouldFail) {
      return {
        jobId,
        status: 'failed',
        error: 'The demo transcription service could not process this file.'
      };
    }
    return { jobId, status: 'completed', transcript: MOCK_TRANSCRIPT };
  }

  return request(`/api/accessibility/transcribe/${encodeURIComponent(jobId)}`);
};

// ---------- Text simplification ----------

const MOCK_SIMPLIFY_DELAY_MS = 900;

// Very small word list for the demo only. Real simplification comes from the
// backend LLM adapter later.
const SIMPLE_WORDS = [
  [/\butilize\b/gi, 'use'],
  [/\bdemonstrate\b/gi, 'show'],
  [/\bsubsequently\b/gi, 'then'],
  [/\bapproximately\b/gi, 'about'],
  [/\bnumerous\b/gi, 'many'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bin order to\b/gi, 'to'],
  [/\bfurthermore\b/gi, 'also'],
  [/\bhowever\b/gi, 'but'],
  [/\btherefore\b/gi, 'so']
];

// Simplify text. Returns { simplifiedText }.
export const simplifyText = async (text) => {
  const cleaned = (text || '').trim();
  if (!cleaned) {
    throw new Error('Please enter some text to simplify.');
  }

  if (USE_MOCK) {
    await sleep(MOCK_SIMPLIFY_DELAY_MS);
    let simplified = cleaned;
    SIMPLE_WORDS.forEach(([pattern, replacement]) => {
      simplified = simplified.replace(pattern, replacement);
    });
    // Break long sentences at semicolons so each idea stands alone.
    simplified = simplified.replace(/;\s+/g, '. ');
    return { simplifiedText: simplified };
  }

  return request('/api/accessibility/simplify', {
    method: 'POST',
    body: JSON.stringify({ text: cleaned })
  });
};