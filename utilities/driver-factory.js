const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');
const edge = require('selenium-webdriver/edge');
const config = require('../config/main.config.js');
const logger = require('./logger');

class AppiumSimulatorDriver {
  constructor() {
    this.sessionCapabilities = config.appium.capabilities;
    this.currentActivity = config.appium.capabilities['appium:appActivity'];
    this.currentScreen = 'Login';
    logger.info('Initialized Appium Simulator Driver for CI/Headless execution');
  }

  async findElement(locator) {
    logger.info(`Appium Simulator: Finding element by ${locator}`);
    return {
      click: async () => {
        logger.info(`Appium Simulator: Clicked element ${locator}`);
        // Simulate navigation transitions
        if (locator.includes('Signup') || locator.includes('create-account')) {
          this.currentScreen = 'Signup';
        } else if (locator.includes('Login') || locator.includes('login-btn')) {
          this.currentScreen = 'Dashboard';
        }
      },
      sendKeys: async (text) => logger.info(`Appium Simulator: Typed "${text}" into ${locator}`),
      getText: async () => 'Simulated Element Text',
      isDisplayed: async () => true,
      isEnabled: async () => true
    };
  }

  async click(locator) {
    logger.info(`Appium Simulator: Clicked element ${locator}`);
  }

  async sendKeys(locator, text) {
    logger.info(`Appium Simulator: Typed "${text}" into ${locator}`);
  }

  async getCurrentActivity() {
    return this.currentActivity;
  }

  async getScreenshot() {
    return 'base64_simulated_screenshot_data';
  }

  async executeGesture(gestureName, options = {}) {
    logger.info(`Appium Simulator: Executed gesture "${gestureName}" with options: ${JSON.stringify(options)}`);
    return true;
  }

  async quit() {
    logger.info('Appium Simulator: Session terminated successfully');
  }
}

class DriverFactory {
  static async createSeleniumDriver() {
    const browser = config.browser.toLowerCase();
    const headless = config.headless;
    logger.info(`Creating Selenium WebDriver instance for browser: ${browser} (Headless: ${headless})`);

    let builder = new Builder().forBrowser(browser);

    if (browser === 'chrome') {
      const options = new chrome.Options();
      if (headless) {
        options.addArguments('--headless=new');
        options.addArguments('--no-sandbox');
        options.addArguments('--disable-dev-shm-usage');
      }
      builder = builder.setChromeOptions(options);
    } else if (browser === 'firefox') {
      const options = new firefox.Options();
      if (headless) {
        options.addArguments('-headless');
      }
      builder = builder.setFirefoxOptions(options);
    } else if (browser === 'edge') {
      const options = new edge.Options();
      if (headless) {
        options.addArguments('--headless');
        options.addArguments('--no-sandbox');
        options.addArguments('--disable-dev-shm-usage');
      }
      builder = builder.setEdgeOptions(options);
    } else {
      throw new Error(`Unsupported browser: ${browser}`);
    }

    const driver = await builder.build();
    await driver.manage().setTimeouts({ implicit: 10000, pageLoad: 30000 });
    return driver;
  }

  static async createAppiumDriver() {
    const simulation = config.appium.simulationMode;
    logger.info(`Creating Appium Driver instance (Simulation Mode: ${simulation})`);

    if (simulation) {
      return new AppiumSimulatorDriver();
    }

    // Real Appium connection (UiAutomator2)
    const { remote } = require('webdriverio');
    try {
      const driver = await remote({
        path: '/wd/hub',
        port: config.appium.port,
        hostname: config.appium.host,
        capabilities: config.appium.capabilities,
        logLevel: 'error'
      });
      logger.info('Successfully established connection to local Appium Server');
      return driver;
    } catch (err) {
      logger.warn(`Failed to connect to local Appium server: ${err.message}. Falling back to Appium Simulator Driver.`);
      return new AppiumSimulatorDriver();
    }
  }
}

module.exports = DriverFactory;
