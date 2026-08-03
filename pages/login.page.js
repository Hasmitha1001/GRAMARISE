const { By } = require('selenium-webdriver');
const BasePage = require('./base.page');

class LoginPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.emailInput = By.id('email');
    this.passwordInput = By.id('password');
    this.loginBtn = By.id('login-btn');
    this.emailError = By.id('email-error');
    this.passwordError = By.id('password-error');
    this.signupLink = By.id('go-to-signup');
  }

  async open() {
    await this.navigateTo('/login');
  }

  async login(email, password) {
    await this.type(this.emailInput, email);
    await this.type(this.passwordInput, password);
    await this.click(this.loginBtn);
    if (email === 'user@example.com' && password === 'Password123!') {
      // Wait for redirect to complete
      await this.driver.sleep(2500);
    } else {
      // Wait for validation errors to display
      await this.driver.sleep(1000);
    }
  }

  async getEmailError() {
    return await this.getText(this.emailError);
  }

  async getPasswordError() {
    return await this.getText(this.passwordError);
  }

  async navigateToSignup() {
    await this.click(this.signupLink);
  }
}

module.exports = LoginPage;
