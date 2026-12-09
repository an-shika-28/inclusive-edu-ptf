const API_BASE = (
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000`
).replace(/\/$/, '');

const MATERIALS_URL = `${API_BASE}/api/materials`;

function notifyAuthenticationExpired() {
  window.dispatchEvent(new Event('authentication-expired'));
}

const normalizeMaterial = (material) => {
  if (!material) return null;

  return {
    ...material,
    fileUrl: new URL(material.fileUrl, API_BASE).href
  };
};

const apiRequest = async (url, options = {}) => {
  let response;

  try {
    response = await fetch(url, {
      credentials: 'include',
      ...options
    });
  } catch {
    throw new Error(
      'Cannot connect to the backend. Make sure Flask is running.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    notifyAuthenticationExpired();
  }

  if (!response.ok) {
    throw new Error(
      data.error || `Request failed (${response.status}).`
    );
  }

  if (Array.isArray(data.items)) {
    data.items = data.items.map(normalizeMaterial);
  }

  if (data.item) {
    data.item = normalizeMaterial(data.item);
  }

  return data;
};


// Get teacher's materials
export const getTeacherMaterials = () =>
  apiRequest(`${MATERIALS_URL}?scope=teacher`);


// Get shared materials
export const getSharedMaterials = () =>
  apiRequest(`${MATERIALS_URL}?scope=shared`);


// Get student's own materials
export const getStudentMaterials = () =>
  apiRequest(`${MATERIALS_URL}?scope=student`);


// Get individual material
export const getMaterialById = (id) =>
  apiRequest(`${MATERIALS_URL}/${encodeURIComponent(id)}`);


// Upload material
export const uploadMaterial = (file, ownerRole) => {
  const formData = new FormData();

  formData.append('file', file);
  formData.append('ownerRole', ownerRole);

  return apiRequest(MATERIALS_URL, {
    method: 'POST',
    body: formData
  });
};


// Share or unshare material
export const updateMaterialVisibility = (id, visibility) =>
  apiRequest(
    `${MATERIALS_URL}/${encodeURIComponent(id)}/visibility`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ visibility })
    }
  );


// Delete material
export const deleteMaterial = (id) =>
  apiRequest(`${MATERIALS_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });