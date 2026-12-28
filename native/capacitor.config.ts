import type { CapacitorConfig } from "@capacitor/cli";
import appConfig from "./app-config.json";

const config: CapacitorConfig = {
  appId: appConfig.appId,
  appName: appConfig.appName,
  webDir: "www",
  backgroundColor: appConfig.backgroundColor,
  loggingBehavior: "none",
  server: {
    androidScheme: "https",
    iosScheme: "https",
    hostname: "localhost",
    allowNavigation: [],
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: appConfig.backgroundColor,
    limitsNavigationsToAppBoundDomains: true,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 1200,
      backgroundColor: appConfig.backgroundColor,
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: appConfig.backgroundColor,
    },
    Keyboard: {
      resize: "body",
    },
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
