import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.qrsystem.app',
  appName: 'QR Management System',
  webDir: 'build',
  server: {
    // Allow all URLs for API access
    androidScheme: 'https',
    // Configure CORS and network access
    cleartext: true,
    allowNavigation: ['*']
  },
  android: {
    // Allow mixed content for development
    allowMixedContent: true,
    // Enable hardware acceleration
    useLegacyBridge: false
  },
  plugins: {
    // Configure Camera plugin if needed
    Camera: {
      presentationStyle: 'fullscreen'
    }
  }
};

export default config;
