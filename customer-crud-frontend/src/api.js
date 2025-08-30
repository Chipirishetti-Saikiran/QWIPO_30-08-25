const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function api(path, options={}) {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const data = await res.json().catch(()=>({}));
    throw new Error(data.error || (data.errors && data.errors.join(', ')) || 'Request failed');
  }
  return res.json();
}
