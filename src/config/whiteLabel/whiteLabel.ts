/**
 * White Label Configuration Manager
 * 
 * This file manages which white-label configuration is active.
 * 
 * Usage:
 * 1. Create a new config file in the variants/ folder
 * 2. Import it here
 * 3. Update getActiveConfig() to return the desired config
 * 4. Or use environment variable WHITE_LABEL_VARIANT
 */

import { WhiteLabelConfig } from './types';
import defaultConfig from './defaultConfig';

// Import your white-label variants here
// import clientAConfig from './variants/clientA';
// import clientBConfig from './variants/clientB';

/**
 * Get the active white-label configuration
 * 
 * You can switch between configs using:
 * 1. Environment variable: WHITE_LABEL_VARIANT
 * 2. Build-time configuration
 * 3. Runtime configuration (stored in AsyncStorage, etc.)
 */
const getActiveConfig = (): WhiteLabelConfig => {
  // Option 1: Use environment variable
  const processEnv = (
    globalThis as {
      process?: {
        env?: Record<string, string | undefined>;
      };
    }
  ).process?.env;
  const whiteLabelVariant = processEnv?.WHITE_LABEL_VARIANT || 'default';
  
  // Option 2: Switch based on variant
  // Uncomment and modify based on your needs
  /*
  switch (whiteLabelVariant) {
    case 'clientA':
      return clientAConfig;
    case 'clientB':
      return clientBConfig;
    default:
      return defaultConfig;
  }
  */
  
  // For now, return default config
  return defaultConfig;
};

// Export the active configuration
export const whiteLabelConfig: WhiteLabelConfig = getActiveConfig();
export default whiteLabelConfig;
