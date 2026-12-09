
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000`
).replace(/\/$/, '');

export const isMockMode = false;

function notifyAuthenticationExpired() {
  window.dispatchEvent(new Event('authentication-expired'));
}

async function request(path, options = {}) {

  let response;

  try {

    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      ...options
    });

  } catch {

    throw new Error('Could not connect to the backend.');

  }

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    notifyAuthenticationExpired();
  }

  if (!response.ok) {

    throw new Error(
      data?.error || `Request failed (${response.status}).`
    );

  }

  return data;
}


// Hearing Mode

export const transcribeMaterial = async (material) => {

  if (!material || !['audio', 'video'].includes(material.fileType)) {

    throw new Error('Only audio and video files are supported.');

  }

  return request('/api/accessibility/transcribe', {
    method: 'POST',
    body: JSON.stringify({
      materialId: material.id
    })
  });
};


export const getTranscriptionJob = async (jobId) => {

  return request(
    `/api/accessibility/transcribe/${encodeURIComponent(jobId)}`
  );

};


// Learning Support

export const processLearningText = async (
  text,
  mode = 'simplify'
) => {

  const cleaned = (text || '').trim();

  if (!cleaned) {

    throw new Error('Please provide some text.');

  }

  const responseKeys = {
    simplify: 'simplifiedText',
    summarize: 'summary',
    concepts: 'keyConcepts'
  };

  if (!responseKeys[mode]) {

    throw new Error('Invalid learning support mode.');

  }

  const result = await request(
    `/api/accessibility/${mode}`,
    {
      method: 'POST',
      body: JSON.stringify({
        text: cleaned
      })
    }
  );

  return {
    text: result[responseKeys[mode]]
  };
};


export const simplifyText = async (text) => {

  const result = await processLearningText(
    text,
    'simplify'
  );

  return {
    simplifiedText: result.text
  };
};
