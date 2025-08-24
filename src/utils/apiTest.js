// API Configuration Test Script
// Run this in your main App.jsx or index.js to validate API setup

import { validateApiConfig } from './utils/api';

export const testApiConfiguration = () => {
  console.log('🧪 Testing API Configuration...');
  
  const config = validateApiConfig();
  
  if (config.success) {
    console.log('✅ API Configuration Test Results:');
    console.log(`   Environment: ${config.environment}`);
    console.log(`   Base URL: ${config.baseUrl}`);
    console.log(`   Message: ${config.message}`);
  } else {
    console.error('❌ API Configuration Test Failed:');
    console.error(`   Environment: ${config.environment}`);
    console.error(`   Error: ${config.error}`);
    console.error(`   Message: ${config.message}`);
  }
  
  return config;
};

// Test API endpoint reachability
export const testApiReachability = async () => {
  console.log('🌐 Testing API Reachability...');
  
  try {
    const { getApiUrl } = await import('./utils/api');
    const testUrl = getApiUrl(''); // Just test the base API endpoint
    
    const response = await fetch(testUrl, {
      method: 'HEAD', // Use HEAD to avoid downloading data
      timeout: 5000
    });
    
    if (response.ok) {
      console.log('✅ API server is reachable');
      return true;
    } else {
      console.warn(`⚠️  API server responded with status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error('❌ API server is not reachable:', error.message);
    return false;
  }
};

export default { testApiConfiguration, testApiReachability };
