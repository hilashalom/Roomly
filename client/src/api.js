// All communication with the server (REST API) is in this file.
const TOKEN_KEY = 'roomly_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch (err) {
    throw new Error('Cannot reach the server. Please check your connection and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    // response had no JSON body
  }

  if (!response.ok) {
    throw new Error((data && data.error) || 'Something went wrong. Please try again.');
  }
  return data;
}

// Users
export const registerUser = (form) => request('/auth/register', { method: 'POST', body: form });
export const loginUser = (form) => request('/auth/login', { method: 'POST', body: form });
export const getCurrentUser = () => request('/auth/me');
export const updateProfile = (form) => request('/auth/me', { method: 'PUT', body: form });

// Categories
export const getCategories = () => request('/categories');

// Listings
export function getListings({ search = '', category = '', minPrice = '', maxPrice = '', sort = 'newest', page = 1 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (minPrice !== '') params.set('minPrice', minPrice);
  if (maxPrice !== '') params.set('maxPrice', maxPrice);
  if (sort !== 'newest') params.set('sort', sort);
  if (page > 1) params.set('page', page);
  const query = params.toString();
  return request(`/listings${query ? `?${query}` : ''}`);
}
export const getMyListings = () => request('/listings/mine');
export const getListing = (id) => request(`/listings/${id}`);
export const createListing = (formData) => request('/listings', { method: 'POST', body: formData, isForm: true });
export const updateListing = (id, formData) => request(`/listings/${id}`, { method: 'PUT', body: formData, isForm: true });
export const updateListingStatus = (id, status) => request(`/listings/${id}/status`, { method: 'PATCH', body: { status } });
export const deleteListing = (id) => request(`/listings/${id}`, { method: 'DELETE' });

// Image address used inside <img src="...">
export const imageUrl = (id) => `/api/images/${id}`;
