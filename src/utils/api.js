// Enhanced API configuration utility
/**
 * Get the API base URL based on environment
 * @returns {string} The complete API base URL
 */
const getApiBaseUrl = () => {
  // Check if we're in development or production
  const isDevelopment = import.meta.env.DEV;
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  
  // Development mode
  if (isDevelopment) {
    const devUrl = 'http://localhost:5000/api';
    console.log('🔧 Development mode - Using:', devUrl);
    return devUrl;
  }
  
  // Production mode
  if (apiBaseUrl) {
    console.log('🚀 Production mode - Using:', apiBaseUrl);
    return apiBaseUrl;
  }
  
  // Fallback for Netlify or other platforms
  const fallbackUrl = '/api';
  console.log('🌐 Using proxy/fallback URL:', fallbackUrl);
  return fallbackUrl;
};

/**
 * Create a complete API endpoint URL
 * @param {string} endpoint - The API endpoint path (without leading slash)
 * @returns {string} Complete URL for the API endpoint
 */
export const getApiUrl = (endpoint) => {
  // Get base URL dynamically each time
  const API_BASE_URL = getApiBaseUrl();
  
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const fullUrl = `${API_BASE_URL}/${cleanEndpoint}`;
  
  // Log API calls in development
  if (import.meta.env.DEV) {
    console.log(`🌐 API Call: ${fullUrl}`);
  }
  
  return fullUrl;
};

/**
 * Get upload URL for files
 * @param {string} filePath - The file path
 * @returns {string} Complete URL for the uploaded file
 */
export const getUploadUrl = (filePath) => {
  // Get base URL dynamically each time
  const API_BASE_URL = getApiBaseUrl();
  
  // For uploaded files, we need to handle the base URL differently
  const baseUrl = API_BASE_URL.replace('/api', '');
  return `${baseUrl}/uploads/${filePath}`;
};

/**
 * Validate API configuration on app startup
 * @returns {Object} Configuration status and details
 */
export const validateApiConfig = () => {
  try {
    const baseUrl = getApiBaseUrl();
    const isDev = import.meta.env.DEV;
    
    return {
      success: true,
      baseUrl,
      environment: isDev ? 'development' : 'production',
      message: `✅ API configuration valid for ${isDev ? 'development' : 'production'} environment`
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      environment: import.meta.env.DEV ? 'development' : 'production',
      message: `❌ API configuration error: ${error.message}`
    };
  }
};

export default {
  getApiUrl,
  getUploadUrl,
  validateApiConfig,
  getApiBaseUrl
};
