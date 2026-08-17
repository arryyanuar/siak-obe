export async function fetchWithAuth(url, options = {}) {
  let token = null;
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('jwt_token');
  }

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`http://localhost:4000/api/v1${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  
  return data;
}
