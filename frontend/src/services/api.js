import axios from "axios";

const API_BASE = process.env.REACT_APP_API_BASE || "/api";
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE
});

// Helper to get full image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") {
    return null;
  }

  const normalized = imagePath.trim();
  if (!normalized) {
    return null;
  }

  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }

  if (normalized.startsWith("//")) {
    return `https:${normalized}`;
  }

  if (/^res\.cloudinary\.com\//i.test(normalized)) {
    return `https://${normalized}`;
  }

  if (normalized.startsWith("/")) {
    return `${BACKEND_URL}${normalized}`;
  }

  return `${BACKEND_URL}/${normalized}`;
};

// Geocode address to coordinates using OpenStreetMap Nominatim
export const geocodeAddress = async (address) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'PropertyHub/1.0'
      }
    });
    
    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      return {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon)
      };
    }
    throw new Error('Address not found');
  } catch (error) {
    throw new Error('Failed to geocode address');
  }
};

const extractError = (error) =>
  error?.response?.data?.message || error.message || "Request failed.";

export const fetchProperties = async (params) => {
  try {
    const response = await api.get("/properties", { params });
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const fetchPropertyById = async (id) => {
  try {
    const response = await api.get(`/properties/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const registerUser = async (payload) => {
  try {
    const response = await api.post("/auth/register", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const loginUser = async (payload) => {
  try {
    const response = await api.post("/auth/login", payload);
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const createProperty = async (formData, token) => {
  try {
    const response = await api.post("/properties", formData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const deleteProperty = async (id, token) => {
  try {
    const response = await api.delete(`/properties/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const addPropertyComment = async (id, text, token) => {
  try {
    const response = await api.post(
      `/properties/${id}/comments`,
      { text },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const editPropertyComment = async (propertyId, commentId, text, token) => {
  try {
    const response = await api.patch(
      `/properties/${propertyId}/comments/${commentId}`,
      { text },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};

export const deletePropertyComment = async (propertyId, commentId, token) => {
  try {
    const response = await api.delete(`/properties/${propertyId}/comments/${commentId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw new Error(extractError(error));
  }
};
