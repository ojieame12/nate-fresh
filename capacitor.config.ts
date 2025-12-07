import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.natepay.fresh',
  appName: 'NatePay Fresh',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic'
  }
};

export default config;
