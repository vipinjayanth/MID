import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Normalizes any axios error into a friendly, predictable error object
 * that UI components can render directly.
 */
function normalizeError(error) {
  if (error.code === "ECONNABORTED") {
    return {
      type: "timeout",
      message: "The request took too long to respond. Please try again.",
    };
  }

  if (!error.response) {
    return {
      type: "network",
      message: "Unable to reach the server. Please check your internet connection.",
    };
  }

  const { status, data } = error.response;

  if (status === 404) {
    return {
      type: "not_found",
      message: data?.error || "We couldn't find this product in the database.",
    };
  }

  if (status === 400) {
    return {
      type: "invalid_barcode",
      message: data?.error || "The barcode you entered doesn't look valid.",
    };
  }

  if (status >= 500) {
    return {
      type: "server",
      message: data?.error || "The server is currently unavailable. Please try again later.",
    };
  }

  return {
    type: "unknown",
    message: data?.error || "Something unexpected happened. Please try again.",
  };
}

/**
 * Fetch full product details (English + Arabic) for a given barcode.
 */
export async function fetchProductByBarcode(barcode) {
  try {
    const response = await apiClient.get(`/api/product/${encodeURIComponent(barcode)}`);
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

/**
 * Translate a standalone piece of text to Arabic (utility endpoint).
 */
export async function translateText(text) {
  try {
    const response = await apiClient.post("/api/translate", { text });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

/**
 * Check backend health/availability.
 */
export async function checkHealth() {
  try {
    const response = await apiClient.get("/health");
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export default apiClient;
