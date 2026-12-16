declare interface BUILD_CONFIG_TYPE {
  debug: boolean;
  distribution: 'web' | 'desktop' | 'admin' | 'mobile' | 'ios' | 'android';
  /**
   * 'web' | 'desktop' | 'admin'
   */
  isDesktopEdition: boolean;
  /**
   * 'mobile'
   */
  isMobileEdition: boolean;

  isElectron: boolean;
  isWeb: boolean;
  /**
   * 'desktop' | 'ios' | 'android'
   */
  isNative: boolean;
  isMobileWeb: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isAdmin: boolean;

  appVersion: string;
  editorVersion: string;
  appBuildType: 'stable' | 'beta' | 'internal' | 'canary';

  changelogUrl: string;
  /**
   * kamayuq server the desktop app connects to (KAMAYUQ_SERVER_URL at build
   * time, https://kamayuq.com.ar by default). The web uses its own origin.
   */
  serverUrl: string;
  /**
   * GitHub repository (owner/name) whose releases publish the desktop app.
   */
  releasesRepo: string;
  // see: tools/workers
  imageProxyUrl: string;
  linkPreviewUrl: string;
}

declare var BUILD_CONFIG: BUILD_CONFIG_TYPE;
