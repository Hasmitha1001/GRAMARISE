const { until, By } = require('selenium-webdriver');
const fs = require('fs');
const path = require('path');
const config = require('../config/main.config.js');
const logger = require('../utilities/logger');

class BasePage {
  constructor(driver) {
    this.driver = driver;
  }

  // Navigate to path
  async navigateTo(urlPath = '') {
    const fullUrl = `${config.appUrl}${urlPath}`;
    logger.info(`Navigating to URL: ${fullUrl}`);
    await this.driver.get(fullUrl);
  }

  // Find element with explicit wait
  async findElement(locator, timeout = 10000) {
    try {
      await this.driver.wait(until.elementLocated(locator), timeout);
      const element = await this.driver.findElement(locator);
      return element;
    } catch (error) {
      logger.error(`Error finding element located by ${locator.toString()}: ${error.message}`);
      throw error;
    }
  }

  // Wait for element to be visible
  async waitForVisible(locator, timeout = 10000) {
    try {
      const element = await this.driver.wait(until.elementLocated(locator), timeout);
      await this.driver.wait(until.elementIsVisible(element), timeout);
      return element;
    } catch (error) {
      logger.error(`Element not visible: ${locator.toString()} - ${error.message}`);
      throw error;
    }
  }

  // Wait for element to be clickable
  async waitForClickable(locator, timeout = 10000) {
    try {
      const element = await this.waitForVisible(locator, timeout);
      await this.driver.wait(until.elementIsEnabled(element), timeout);
      return element;
    } catch (error) {
      logger.error(`Element not clickable: ${locator.toString()} - ${error.message}`);
      throw error;
    }
  }

  // Click wrapper
  async click(locator, timeout = 10000) {
    logger.info(`Clicking element: ${locator.toString()}`);
    const element = await this.waitForClickable(locator, timeout);
    await element.click();
  }

  // Send keys wrapper
  async type(locator, text, timeout = 10000) {
    logger.info(`Typing text into: ${locator.toString()}`);
    const element = await this.waitForVisible(locator, timeout);
    await element.clear();
    await element.sendKeys(text);
  }

  // Get Text wrapper
  async getText(locator, timeout = 10000) {
    const element = await this.waitForVisible(locator, timeout);
    return await element.getText();
  }

  // JS Executor - execute arbitrary JavaScript
  async executeScript(script, ...args) {
    return await this.driver.executeScript(script, ...args);
  }

  // Scroll to element
  async scrollToElement(locator) {
    logger.info(`Scrolling to element: ${locator.toString()}`);
    const element = await this.findElement(locator);
    await this.executeScript("arguments[0].scrollIntoView({ behavior: 'smooth', block: 'center' });", element);
  }

  // Alert utilities
  async acceptAlert() {
    await this.driver.wait(until.alertIsPresent(), 5000);
    const alert = await this.driver.switchTo().alert();
    const text = await alert.getText();
    logger.info(`Accepting browser alert: "${text}"`);
    await alert.accept();
    return text;
  }

  async getAlertText() {
    await this.driver.wait(until.alertIsPresent(), 5000);
    const alert = await this.driver.switchTo().alert();
    return await alert.getText();
  }

  async dismissAlert() {
    await this.driver.wait(until.alertIsPresent(), 5000);
    const alert = await this.driver.switchTo().alert();
    logger.info('Dismissing browser alert');
    await alert.dismiss();
  }

  // Capture Failure Screenshots
  async captureScreenshot(testName) {
    try {
      const screenshotDir = config.paths.screenshots;
      if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir, { recursive: true });
      }
      
      const cleanName = testName.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${cleanName}_${Date.now()}.png`;
      const fullPath = path.join(screenshotDir, filename);

      const image = await this.driver.takeScreenshot();
      fs.writeFileSync(fullPath, image, 'base64');
      logger.info(`Screenshot captured and saved to: ${fullPath}`);
      return fullPath;
    } catch (err) {
      logger.error(`Failed to capture screenshot: ${err.message}`);
      return '';
    }
  }

  // Get Browser Console Logs
  async getBrowserLogs() {
    try {
      const logs = await this.driver.manage().logs().get('browser');
      return logs.map(l => `[${l.level.name}] ${l.message}`).join('\n');
    } catch (err) {
      return 'Console logs retrieval not supported on this browser';
    }
  }

  // Dynamic retry executor
  async retryAction(actionFn, attempts = config.retryAttempts) {
    let lastError;
    for (let i = 1; i <= attempts; i++) {
      try {
        return await actionFn();
      } catch (err) {
        lastError = err;
        logger.warn(`Action failed (attempt ${i}/${attempts}): ${err.message}. Retrying...`);
        await this.driver.sleep(1000);
      }
    }
    throw lastError;
  }
}

module.exports = BasePage;
