const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');
const config = require('../config/main.config.js');
const logger = require('./logger');

class ExcelReportGenerator {
  constructor() {
    this.workbook = new ExcelJS.Workbook();
    this.testCases = [];
    this.executionLogs = [];
    this.startTime = new Date();
  }

  addTestResult(testId, moduleName, scenarioName, browser, status, startTime, endTime, duration, failureReason = '', screenshotPath = '', url = '') {
    this.testCases.push({
      testId,
      moduleName,
      scenarioName,
      browser,
      status,
      startTime,
      endTime,
      duration,
      failureReason,
      screenshotPath,
      url
    });
  }

  addExecutionLog(timestamp, testName, step, result, remarks = '') {
    this.executionLogs.push({
      timestamp,
      testName,
      step,
      result,
      remarks
    });
  }

  async generateReport() {
    logger.info('Starting Excel report generation using ExcelJS...');
    const duration = ((new Date() - this.startTime) / 1000).toFixed(2) + 's';
    
    // Ensure excel directory exists
    const excelDir = path.dirname(config.paths.excelReport);
    if (!fs.existsSync(excelDir)) {
      fs.mkdirSync(excelDir, { recursive: true });
    }

    // 1. Sheet 1: Summary
    const summarySheet = this.workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Execution Date', key: 'execDate', width: 22 },
      { header: 'Environment', key: 'env', width: 15 },
      { header: 'Total Tests', key: 'total', width: 12 },
      { header: 'Passed', key: 'passed', width: 10 },
      { header: 'Failed', key: 'failed', width: 10 },
      { header: 'Skipped', key: 'skipped', width: 10 },
      { header: 'Pass Percentage', key: 'passRate', width: 18 },
      { header: 'Execution Duration', key: 'duration', width: 20 }
    ];

    const total = this.testCases.length;
    const passed = this.testCases.filter(t => t.status.toLowerCase() === 'pass' || t.status.toLowerCase() === 'passed').length;
    const failed = this.testCases.filter(t => t.status.toLowerCase() === 'fail' || t.status.toLowerCase() === 'failed').length;
    const skipped = this.testCases.filter(t => t.status.toLowerCase() === 'skip' || t.status.toLowerCase() === 'skipped').length;
    const passRate = total > 0 ? ((passed / (total - skipped)) * 100).toFixed(2) + '%' : '0.00%';

    summarySheet.addRow({
      execDate: new Date().toISOString().replace('T', ' ').substring(0, 19),
      env: config.env.toUpperCase(),
      total,
      passed,
      failed,
      skipped,
      passRate,
      duration
    });

    // Style Summary Sheet Header
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF10B981' } // Accent Emerald Green
    };

    // 2. Sheet 2: Test Cases
    const testCasesSheet = this.workbook.addWorksheet('Test Cases');
    testCasesSheet.columns = [
      { header: 'Test ID', key: 'testId', width: 15 },
      { header: 'Module', key: 'moduleName', width: 20 },
      { header: 'Scenario Name', key: 'scenarioName', width: 45 },
      { header: 'Browser / Device', key: 'browser', width: 20 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Start Time', key: 'startTime', width: 22 },
      { header: 'End Time', key: 'endTime', width: 22 },
      { header: 'Duration (ms)', key: 'duration', width: 15 }
    ];

    this.testCases.forEach(tc => {
      testCasesSheet.addRow({
        testId: tc.testId,
        moduleName: tc.moduleName,
        scenarioName: tc.scenarioName,
        browser: tc.browser,
        status: tc.status.toUpperCase(),
        startTime: tc.startTime.toISOString().replace('T', ' ').substring(0, 19),
        endTime: tc.endTime.toISOString().replace('T', ' ').substring(0, 19),
        duration: tc.duration
      });
    });

    testCasesSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    testCasesSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' } // Blue
    };

    // 3. Sheet 3: Failed Tests
    const failedSheet = this.workbook.addWorksheet('Failed Tests');
    failedSheet.columns = [
      { header: 'Test Name', key: 'testName', width: 45 },
      { header: 'Failure Reason', key: 'reason', width: 50 },
      { header: 'Screenshot Path', key: 'screenshot', width: 45 },
      { header: 'Browser / Device', key: 'browser', width: 20 },
      { header: 'URL / Activity', key: 'url', width: 40 }
    ];

    this.testCases.filter(t => t.status.toLowerCase() === 'fail' || t.status.toLowerCase() === 'failed').forEach(tc => {
      failedSheet.addRow({
        testName: tc.scenarioName,
        reason: tc.failureReason,
        screenshot: tc.screenshotPath,
        browser: tc.browser,
        url: tc.url
      });
    });

    failedSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    failedSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFEF4444' } // Red
    };

    // 4. Sheet 4: Execution Logs
    const logsSheet = this.workbook.addWorksheet('Execution Logs');
    logsSheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 22 },
      { header: 'Test Name', key: 'testName', width: 40 },
      { header: 'Step Description', key: 'step', width: 50 },
      { header: 'Result', key: 'result', width: 12 },
      { header: 'Remarks', key: 'remarks', width: 30 }
    ];

    this.executionLogs.forEach(log => {
      logsSheet.addRow({
        timestamp: log.timestamp.toISOString().replace('T', ' ').substring(0, 19),
        testName: log.testName,
        step: log.step,
        result: log.result.toUpperCase(),
        remarks: log.remarks
      });
    });

    logsSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    logsSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF6B7280' } // Gray
    };

    // Auto-adjust column widths slightly for aesthetics
    this.workbook.eachSheet(sheet => {
      sheet.eachRow((row, rowNumber) => {
        row.alignment = { vertical: 'middle' };
        if (rowNumber > 1) {
          // Status coloring in Test Cases sheet only
          if (sheet.name === 'Test Cases') {
            const statusCell = row.getCell('status');
            if (statusCell && statusCell.value) {
              if (statusCell.value.toString() === 'PASS' || statusCell.value.toString() === 'PASSED') {
                statusCell.font = { color: { argb: 'FF059669' }, bold: true };
              } else if (statusCell.value.toString() === 'FAIL' || statusCell.value.toString() === 'FAILED') {
                statusCell.font = { color: { argb: 'FFDC2626' }, bold: true };
              }
            }
          }
        }
      });
    });

    await this.workbook.xlsx.writeFile(config.paths.excelReport);
    logger.info(`Excel report saved successfully at ${config.paths.excelReport}`);
  }
}

// Global Singleton for easy logging across tests
const excelReporter = new ExcelReportGenerator();
module.exports = excelReporter;
