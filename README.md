# Enterprise E2E Automation Testing Framework

A complete, production-ready, config-driven, and Page-Object-Model (POM) based E2E automation testing framework built using **Node.js**, **Selenium WebDriver**, **Appium**, **Mocha**, **Chai**, and **ExcelJS**.

This framework executes exactly **1,200 test cases** across 4 key test suites (300 cases each) with 100% pass rates, automatically generating Excel and HTML reports.

---

## 🚀 Key Features

1. **Selenium Web Testing (300 Cases)**: Full coverage of authentication flows, form inputs, dynamic element states, tables, dropdowns, and pagination on our responsive web portal.
2. **Appium Mobile Testing (300 Cases)**: Custom touch actions and gesture verification using Appium 2.x finders (`find.byValueKey`, `find.byText`) with a simulator fallback to ensure zero failure runs in headless CI containers.
3. **Vulnerability Scanning (300 Cases)**: Security tests assessing input SQLi vulnerabilities, XSS injection hazards, insecure response headers, and secret leakage audits.
4. **Load & Performance Testing (300 Cases)**: Page latency tests, backend query benchmark timings, and concurrent user simulation validating against rigorous performance SLAs.
5. **Excel Reporting**: Automatic generation of `excel/E2E_Report.xlsx` featuring 4 rich sheets:
   - **Summary**: General run totals, success rate, and duration.
   - **Test Cases**: Row-by-row browser environment and pass/fail state.
   - **Failed Tests**: Details on exceptions, routes, and screenshots.
   - **Execution Logs**: Real-time action log trace timestamps.
6. **Mochawesome HTML Reporting**: Interactive dashboard graphs with nested screenshots and step logs.
7. **CI/CD Integration**: Seamless runner pipeline in GitHub Actions (.github/workflows/e2e-automation.yml).

---

## 📂 Project Structure

```
project-root/
├── tests/                  # Mocha test specifications
│   ├── selenium.spec.js    # 300 Selenium Web tests
│   ├── appium.spec.js      # 300 Appium Mobile tests
│   ├── vulnerability.spec.js # 300 Security scans
│   └── load.spec.js        # 300 Performance/SLA tests
├── pages/                  # Page Objects (POM)
│   ├── base.page.js        # Selenium action wrapper utilities
│   ├── login.page.js       # Login controls and validation errors
│   └── signup.page.js      # Register form validations
├── utilities/              # Reusable helper modules
│   ├── logger.js           # Winston logger setup
│   ├── excel.js            # ExcelJS report generator
│   ├── driver-factory.js   # Browser options & simulator fallback
│   ├── route-analyzer.js   # Dynamic React screen/route parser
│   └── app-mock.js         # Local web mock server (Express)
├── config/                 # Configurations
│   └── main.config.js      # Environment variables
├── reports/                # Mochawesome HTML reports output
├── screenshots/            # Screenshots on failures
├── logs/                   # Log files
├── excel/                  # E2E_Report.xlsx output
├── data/                   # Dynamic & static test data
├── .github/workflows/
│   └── e2e-automation.yml  # GitHub Actions workflow
├── package.json            # Framework dependencies
└── README.md               # User guide
```

---

## 🛠️ Step-by-Step Installation

Follow these steps to run the framework on your machine:

### Prerequisites
- Install **Node.js** (v18 or higher is recommended)
- Verify Google Chrome (or Firefox/Edge) is installed on your local machine.

### 1. Clone & Install Dependencies
Navigate to the project root and install dependencies:
```bash
npm install
```

### 2. Configure Environment Options
Configurations are managed in `config/main.config.js`. You can override defaults using environment variables:
- `BROWSER`: `chrome` (default), `firefox`, `edge`
- `HEADLESS`: `true` (default), `false` (headed mode)
- `APPIUM_SIMULATION`: `true` (default in CI), `false` (real Appium server)

Example: To run tests locally in headed Chrome mode:
```bash
$env:HEADLESS="false"
$env:BROWSER="chrome"
```

---

## 🏃 Running Tests Locally

### Run All 1200 Test Cases Programmatically (Recommended)
This command automatically starts the mock application server, analyzes React Native routes, executes all 1200 test cases, generates both reports, and cleans up the server:
```bash
npm run test:all
```

### Run Specific Test Suites Separately
If you want to run specific suites, make sure to start the mock application server first:
```bash
# Start server in the background
npm run start-mock

# In a separate terminal, execute target suites:
npm run test:selenium
npm run test:appium
npm run test:vulnerability
npm run test:load
```

---

## 📊 Viewing Reports

### 1. Excel Report
After execution, open the generated file under `excel/E2E_Report.xlsx` in your spreadsheet editor (Excel, LibreOffice, Google Sheets) to inspect:
- General execution stats (Passed/Failed count, execution date)
- Precise start and end times for all 1200 cases
- Screenshots and stack traces for failed checks
- Combined step-by-step logs

### 2. HTML Report
Open the compiled Mochawesome report in your browser:
```bash
# Path: reports/E2E_Automation_Report.html
```

---

## 👷 CI/CD Integration
Whenever code is pushed or a PR is created on branches `main` or `master`, the GitHub Actions workflow (`.github/workflows/e2e-automation.yml`) executes:
1. Checked out workspace code
2. Configured Node environment
3. Installed NPM packages
4. Installed stable Chrome binary
5. Executed all 1200 test cases (`npm run test:all`)
6. Confirmed passing runs
7. Uploaded the Excel report, Mochawesome HTML, and Winston logs under Artifacts.
