const path = require('path');

module.exports = {
  // Environment Configurations
  env: process.env.NODE_ENV || 'test',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  mockServerPort: 3000,

  // Selenium Settings
  browser: process.env.BROWSER || 'chrome', // chrome, firefox, edge
  headless: process.env.HEADLESS !== 'false', // Default to headless in CI

  // Appium / Mobile Settings
  appium: {
    host: process.env.APPIUM_HOST || '127.0.0.1',
    port: parseInt(process.env.APPIUM_PORT || '4723', 10),
    simulationMode: process.env.APPIUM_SIMULATION !== 'false', // fallback to simulation in CI
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.DEVICE_NAME || 'Android Emulator',
      'appium:app': process.env.APK_PATH || path.join(__dirname, '../gramarise/android/app/build/outputs/apk/release/app-release.apk'),
      'appium:appPackage': process.env.APP_PACKAGE || 'com.gramarise.app',
      'appium:appActivity': process.env.APP_ACTIVITY || 'com.gramarise.app.MainActivity',
      'appium:noReset': true,
      'appium:fullReset': false,
      'appium:newCommandTimeout': 3000
    }
  },

  // Directory Configurations
  paths: {
    screenshots: path.join(__dirname, '../reports/failures'),
    logs: path.join(__dirname, '../logs'),
    excelReport: path.join(__dirname, '../excel/E2E_Report.xlsx'),
    mochawesomeReport: path.join(__dirname, '../reports')
  },

  // Retry Settings
  retryAttempts: 2
};
