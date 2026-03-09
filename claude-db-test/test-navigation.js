const { chromium } = require('playwright');

(async () => {
  console.log('🎭 Starting Playwright Navigation Test...\n');

  // Launch browser
  const browser = await chromium.launch({
    headless: true
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Test 1: Navigate to products page
    console.log('📍 Navigating to http://localhost:8080...');
    await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });

    // Get page title
    const title = await page.title();
    console.log(`✅ Page Title: ${title}`);

    // Take screenshot
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const screenshotPath = `screenshot-navigation-${timestamp}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 Screenshot saved: ${screenshotPath}`);

    // Check for key elements
    const productHeader = await page.locator('h1, h2').first().textContent();
    console.log(`📋 Page Header: ${productHeader}`);

    // Count products displayed
    const productCards = await page.locator('.product-item, [class*="product"]').count();
    console.log(`🛍️  Products displayed: ${productCards}`);

    console.log('\n✅ Navigation test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    await page.screenshot({ path: 'error-screenshot.png' });
    throw error;
  } finally {
    await browser.close();
  }
})();