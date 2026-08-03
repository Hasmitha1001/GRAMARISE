const { By } = require('selenium-webdriver');
const BasePage = require('./base.page');

class SignupPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.emailInput = By.id('email');
    this.fullNameInput = By.id('fullName');
    this.mobileNumberInput = By.id('mobileNumber');
    this.villageInput = By.id('village');
    this.districtInput = By.id('district');
    this.stateInput = By.id('state');
    this.passwordInput = By.id('password');
    this.signupBtn = By.id('signup-btn');
    
    // Error element locators
    this.emailError = By.id('email-error');
    this.fullNameError = By.id('fullName-error');
    this.mobileError = By.id('mobile-error');
    this.passwordError = By.id('password-error');
    
    this.loginLink = By.id('go-to-login');
  }

  async open() {
    await this.navigateTo('/signup');
  }

  async fillForm(details) {
    if (details.email !== undefined) await this.type(this.emailInput, details.email);
    if (details.fullName !== undefined) await this.type(this.fullNameInput, details.fullName);
    if (details.mobileNumber !== undefined) await this.type(this.mobileNumberInput, details.mobileNumber);
    if (details.village !== undefined) await this.type(this.villageInput, details.village);
    if (details.district !== undefined) await this.type(this.districtInput, details.district);
    if (details.state !== undefined) await this.type(this.stateInput, details.state);
    if (details.password !== undefined) await this.type(this.passwordInput, details.password);
  }

  async submit() {
    await this.click(this.signupBtn);
    await this.driver.sleep(1200); // Wait for transition
  }

  async getEmailError() {
    return await this.getText(this.emailError);
  }

  async getFullNameError() {
    return await this.getText(this.fullNameError);
  }

  async getMobileError() {
    return await this.getText(this.mobileError);
  }

  async getPasswordError() {
    return await this.getText(this.passwordError);
  }
}

module.exports = SignupPage;
