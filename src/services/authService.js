const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000`
).replace(/\/$/, '');

export function notifyAuthenticationExpired() {
  window.dispatchEvent(new Event('authentication-expired'));
}

async function request(path, options = {}) {
  let response;
  const { headers = {}, ...fetchOptions } = options;

  try {
    response = await fetch(`${API_BASE_URL}/api/auth${path}`, {
      ...fetchOptions,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    });
  } catch {
    throw new Error('Cannot connect to the backend. Make sure Flask is running.');
  }

  const data = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    !['/login', '/register', '/register/teacher'].includes(path)
  ) {
    notifyAuthenticationExpired();
  }

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const registerAccount = (account, role) => {
  if (role !== 'student' && role !== 'teacher') {
    throw new Error('Choose a valid account type.');
  }

  const registrationPath = role === 'teacher'
    ? '/register/teacher'
    : '/register';

  return request(registrationPath, {
    method: 'POST',
    body: JSON.stringify(account)
  });
};

export const login = (credentials) =>
  request('/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });

export const getCurrentUser = async () => {
  const response = await request('/me');
  return response.user;
};

export const logout = () =>
  request('/logout', { method: 'POST' });
