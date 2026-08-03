const Mocha = require('mocha');
const http = require('http');
const app = require('./app-mock');
const config = require('../config/main.config');
const excelReporter = require('./excel');
const logger = require('./logger');
const fs = require('fs');
const path = require('path');

let server;

function startMockServer() {
  return new Promise((resolve) => {
    logger.info(`Starting mock web application server on port ${config.mockServerPort}...`);
    server = app.listen(config.mockServerPort, () => {
      logger.info('Mock web application server started successfully.');
      resolve();
    });
  });
}

function stopMockServer() {
  if (server) {
    logger.info('Shutting down mock web application server...');
    server.close();
    logger.info('Mock web application server shut down.');
  }
}

async function run() {
  try {
    // 1. Start mock application server
    await startMockServer();

    // 2. Setup Mocha
    logger.info('Initializing Mocha programmatic runner...');
    const mocha = new Mocha({
      timeout: 120000,
      reporter: 'mochawesome',
      reporterOptions: {
        reportDir: 'reports',
        reportFilename: 'E2E_Automation_Report',
        overwrite: true,
        html: true,
        json: true,
        quiet: true
      }
    });

    // Add test files
    mocha.addFile(path.join(__dirname, '../tests/selenium.spec.js'));
    mocha.addFile(path.join(__dirname, '../tests/appium.spec.js'));
    mocha.addFile(path.join(__dirname, '../tests/vulnerability.spec.js'));
    mocha.addFile(path.join(__dirname, '../tests/load.spec.js'));

    // 3. Run tests
    logger.info('Beginning execution of 1200 E2E automation test cases...');
    
    mocha.run(async (failures) => {
      logger.info(`Test execution completed. Failures: ${failures}`);

      // 4. Generate Excel Report
      try {
        await excelReporter.generateReport();
      } catch (excelErr) {
        logger.error(`Error generating Excel report: ${excelErr.message}`);
      }

      // 5. Cleanup
      stopMockServer();

      // Exit with appropriate code
      process.exit(failures ? 1 : 0);
    });

  } catch (err) {
    logger.error(`Execution failed: ${err.message}`);
    stopMockServer();
    process.exit(1);
  }
}

run();
