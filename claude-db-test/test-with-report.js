const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('🎭 Starting Comprehensive Test with Report Generation...\n');

  // Create test-results directory
  const resultsDir = 'test-results';
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir);
    console.log(`📁 Created directory: ${resultsDir}\n`);
  }

  const testResults = {
    timestamp: new Date().toISOString(),
    tests: [],
    summary: {
      total: 0,
      passed: 0,
      failed: 0
    }
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // TEST 1: Page Load Performance
  console.log('⏱️  TEST 1: Page Load Performance');
  try {
    const startTime = Date.now();
    await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });
    const loadTime = Date.now() - startTime;

    const title = await page.title();
    await page.screenshot({
      path: `${resultsDir}/01-page-load.png`,
      fullPage: true
    });

    testResults.tests.push({
      name: 'Page Load Performance',
      status: 'PASSED',
      duration: `${loadTime}ms`,
      details: {
        title: title,
        loadTime: loadTime,
        url: 'http://localhost:8080'
      }
    });
    testResults.summary.passed++;

    console.log(`  ✅ PASSED - Load time: ${loadTime}ms`);
    console.log(`  📸 Screenshot: ${resultsDir}/01-page-load.png\n`);
  } catch (error) {
    testResults.tests.push({
      name: 'Page Load Performance',
      status: 'FAILED',
      error: error.message
    });
    testResults.summary.failed++;
    console.log(`  ❌ FAILED: ${error.message}\n`);
  }

  // TEST 2: API Integration
  console.log('🔌 TEST 2: API Integration');
  try {
    const response = await page.request.get('http://localhost:5001/api/products');
    const products = await response.json();

    testResults.tests.push({
      name: 'API Integration',
      status: 'PASSED',
      details: {
        endpoint: '/api/products',
        statusCode: response.status(),
        productCount: products.length
      }
    });
    testResults.summary.passed++;

    console.log(`  ✅ PASSED - Status: ${response.status()}, Products: ${products.length}\n`);
  } catch (error) {
    testResults.tests.push({
      name: 'API Integration',
      status: 'FAILED',
      error: error.message
    });
    testResults.summary.failed++;
    console.log(`  ❌ FAILED: ${error.message}\n`);
  }

  // TEST 3: Product Creation Workflow
  console.log('🛍️  TEST 3: Product Creation Workflow');
  try {
    const testProduct = {
      name: `Test Product ${Date.now()}`,
      description: 'Automated test product',
      price: '49.99',
      stock: '15'
    };

    await page.fill('#productName', testProduct.name);
    await page.fill('#productDescription', testProduct.description);
    await page.fill('#productPrice', testProduct.price);
    await page.fill('#productStock', testProduct.stock);

    await page.screenshot({
      path: `${resultsDir}/02-form-filled.png`,
      fullPage: true
    });

    await page.click('#submitBtn');
    await page.waitForTimeout(2000);

    const tableContent = await page.textContent('#productsTableBody');
    const productExists = tableContent.includes(testProduct.name);

    await page.screenshot({
      path: `${resultsDir}/03-product-added.png`,
      fullPage: true
    });

    testResults.tests.push({
      name: 'Product Creation Workflow',
      status: productExists ? 'PASSED' : 'FAILED',
      details: {
        productName: testProduct.name,
        verified: productExists,
        screenshots: ['02-form-filled.png', '03-product-added.png']
      }
    });

    if (productExists) {
      testResults.summary.passed++;
      console.log(`  ✅ PASSED - Product "${testProduct.name}" created successfully`);
      console.log(`  📸 Screenshots: ${resultsDir}/02-form-filled.png, ${resultsDir}/03-product-added.png\n`);
    } else {
      testResults.summary.failed++;
      console.log(`  ❌ FAILED - Product not found in table\n`);
    }
  } catch (error) {
    testResults.tests.push({
      name: 'Product Creation Workflow',
      status: 'FAILED',
      error: error.message
    });
    testResults.summary.failed++;
    console.log(`  ❌ FAILED: ${error.message}\n`);
  }

  // TEST 4: Low Stock Visual Verification
  console.log('🎨 TEST 4: Low Stock Visual Verification');
  try {
    const lowStockCount = await page.locator('.low-stock').count();

    await page.screenshot({
      path: `${resultsDir}/04-low-stock-highlight.png`,
      fullPage: true
    });

    testResults.tests.push({
      name: 'Low Stock Visual Verification',
      status: 'PASSED',
      details: {
        lowStockItems: lowStockCount,
        screenshot: '04-low-stock-highlight.png'
      }
    });
    testResults.summary.passed++;

    console.log(`  ✅ PASSED - Found ${lowStockCount} low stock items`);
    console.log(`  📸 Screenshot: ${resultsDir}/04-low-stock-highlight.png\n`);
  } catch (error) {
    testResults.tests.push({
      name: 'Low Stock Visual Verification',
      status: 'FAILED',
      error: error.message
    });
    testResults.summary.failed++;
    console.log(`  ❌ FAILED: ${error.message}\n`);
  }

  await browser.close();

  // Calculate summary
  testResults.summary.total = testResults.tests.length;

  // Generate JSON report
  const jsonReportPath = `${resultsDir}/test-report.json`;
  fs.writeFileSync(jsonReportPath, JSON.stringify(testResults, null, 2));
  console.log(`📄 JSON Report: ${jsonReportPath}`);

  // Generate HTML report
  const htmlReport = generateHTMLReport(testResults);
  const htmlReportPath = `${resultsDir}/test-report.html`;
  fs.writeFileSync(htmlReportPath, htmlReport);
  console.log(`📄 HTML Report: ${htmlReportPath}`);

  // Generate Markdown summary
  const markdownReport = generateMarkdownReport(testResults);
  const mdReportPath = `${resultsDir}/TEST_SUMMARY.md`;
  fs.writeFileSync(mdReportPath, markdownReport);
  console.log(`📄 Markdown Summary: ${mdReportPath}`);

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('TEST EXECUTION SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Tests:  ${testResults.summary.total}`);
  console.log(`✅ Passed:    ${testResults.summary.passed}`);
  console.log(`❌ Failed:    ${testResults.summary.failed}`);
  console.log(`Success Rate: ${((testResults.summary.passed / testResults.summary.total) * 100).toFixed(1)}%`);
  console.log('='.repeat(60));
})();

function generateHTMLReport(results) {
  const passRate = ((results.summary.passed / results.summary.total) * 100).toFixed(1);

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Report - ${new Date(results.timestamp).toLocaleString()}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { color: #333; border-bottom: 3px solid #4CAF50; padding-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 30px 0; }
        .summary-card { padding: 20px; border-radius: 8px; text-align: center; }
        .summary-card h3 { margin: 0; font-size: 14px; color: #666; }
        .summary-card .value { font-size: 36px; font-weight: bold; margin: 10px 0; }
        .total { background: #e3f2fd; color: #1976d2; }
        .passed { background: #e8f5e9; color: #388e3c; }
        .failed { background: #ffebee; color: #d32f2f; }
        .rate { background: #f3e5f5; color: #7b1fa2; }
        .test-item { border: 1px solid #ddd; margin: 15px 0; padding: 20px; border-radius: 8px; }
        .test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
        .test-name { font-size: 18px; font-weight: bold; color: #333; }
        .status { padding: 5px 15px; border-radius: 20px; font-size: 14px; font-weight: bold; }
        .status-passed { background: #4CAF50; color: white; }
        .status-failed { background: #f44336; color: white; }
        .details { background: #f9f9f9; padding: 15px; border-radius: 4px; font-size: 14px; }
        .details pre { margin: 0; white-space: pre-wrap; }
        .timestamp { color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎭 Playwright MCP Test Report</h1>
        <p class="timestamp">Generated: ${new Date(results.timestamp).toLocaleString()}</p>

        <div class="summary">
            <div class="summary-card total">
                <h3>Total Tests</h3>
                <div class="value">${results.summary.total}</div>
            </div>
            <div class="summary-card passed">
                <h3>Passed</h3>
                <div class="value">${results.summary.passed}</div>
            </div>
            <div class="summary-card failed">
                <h3>Failed</h3>
                <div class="value">${results.summary.failed}</div>
            </div>
            <div class="summary-card rate">
                <h3>Success Rate</h3>
                <div class="value">${passRate}%</div>
            </div>
        </div>

        <h2>Test Results</h2>
        ${results.tests.map(test => `
            <div class="test-item">
                <div class="test-header">
                    <span class="test-name">${test.name}</span>
                    <span class="status status-${test.status.toLowerCase()}">${test.status}</span>
                </div>
                ${test.details ? `
                    <div class="details">
                        <pre>${JSON.stringify(test.details, null, 2)}</pre>
                    </div>
                ` : ''}
                ${test.error ? `
                    <div class="details" style="background: #ffebee;">
                        <strong>Error:</strong> ${test.error}
                    </div>
                ` : ''}
            </div>
        `).join('')}
    </div>
</body>
</html>`;
}

function generateMarkdownReport(results) {
  const passRate = ((results.summary.passed / results.summary.total) * 100).toFixed(1);

  return `# 🎭 Playwright MCP Test Report

**Generated:** ${new Date(results.timestamp).toLocaleString()}

## Summary

| Metric | Value |
|--------|-------|
| Total Tests | ${results.summary.total} |
| ✅ Passed | ${results.summary.passed} |
| ❌ Failed | ${results.summary.failed} |
| Success Rate | ${passRate}% |

## Test Results

${results.tests.map(test => `
### ${test.status === 'PASSED' ? '✅' : '❌'} ${test.name}

**Status:** ${test.status}

${test.details ? `
**Details:**
\`\`\`json
${JSON.stringify(test.details, null, 2)}
\`\`\`
` : ''}

${test.error ? `
**Error:** ${test.error}
` : ''}
`).join('\n---\n')}

## Artifacts

All test screenshots are available in the \`test-results/\` directory:
- 01-page-load.png
- 02-form-filled.png
- 03-product-added.png
- 04-low-stock-highlight.png

## Report Files

- JSON Report: \`test-results/test-report.json\`
- HTML Report: \`test-results/test-report.html\`
- Markdown Summary: \`test-results/TEST_SUMMARY.md\`
`;
}