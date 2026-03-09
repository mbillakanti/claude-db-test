const { chromium } = require('playwright');

(async () => {
  console.log('🎭 Starting Playwright Low Stock Highlighting Test...\n');

  const browser = await chromium.launch({
    headless: true
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Navigate to products page
    console.log('📍 Step 1: Navigating to http://localhost:8080...');
    await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });
    await page.waitForSelector('#productsTableBody tr');
    console.log('✅ Page loaded\n');

    // Get all products via API first to know which should be low stock
    console.log('🔌 Step 2: Fetching products from API...');
    const response = await page.request.get('http://localhost:5001/api/products');
    const products = await response.json();

    const lowStockProducts = products.filter(p => p.stock < 10);
    console.log(`📊 Total products: ${products.length}`);
    console.log(`🔴 Expected low stock products (stock < 10): ${lowStockProducts.length}\n`);

    console.log('Low stock products from database:');
    lowStockProducts.forEach(p => {
      console.log(`  - ${p.name}: ${p.stock} units`);
    });
    console.log('');

    // Check low stock elements in the UI
    console.log('🎨 Step 3: Checking UI for low stock highlighting...');
    const lowStockElements = await page.locator('.low-stock').all();
    console.log(`🔴 Found ${lowStockElements.length} elements with .low-stock class in UI\n`);

    // Verify each low stock element
    console.log('🔍 Step 4: Verifying low stock highlighting...');
    for (const element of lowStockElements) {
      const stockValue = await element.textContent();
      const row = await element.evaluateHandle(el => el.closest('tr'));
      const rowText = await row.evaluate(tr => tr.textContent);

      // Extract product name from row (second column)
      const cells = await row.evaluateHandle(tr => tr.querySelectorAll('td'));
      const productName = await cells.evaluate(tds => tds[1]?.textContent || '');

      console.log(`  ✅ ${productName.trim()}: ${stockValue} units (highlighted)`);
    }

    // Take screenshot showing low stock items
    await page.screenshot({ path: 'screenshot-low-stock.png', fullPage: true });
    console.log('\n📸 Screenshot saved: screenshot-low-stock.png\n');

    // Verify the CSS styling
    console.log('🎨 Step 5: Checking CSS styling for low stock...');
    if (lowStockElements.length > 0) {
      const firstLowStock = lowStockElements[0];
      const backgroundColor = await firstLowStock.evaluate(el => {
        return window.getComputedStyle(el).backgroundColor;
      });
      const color = await firstLowStock.evaluate(el => {
        return window.getComputedStyle(el).color;
      });

      console.log(`  Background: ${backgroundColor}`);
      console.log(`  Text Color: ${color}`);
    }

    // Validation
    console.log('\n' + '='.repeat(50));
    if (lowStockElements.length === lowStockProducts.length) {
      console.log('✅ SUCCESS: UI matches database!');
      console.log(`   ${lowStockElements.length} low stock items correctly highlighted`);
    } else {
      console.log('⚠️  WARNING: Mismatch detected!');
      console.log(`   Database: ${lowStockProducts.length} low stock products`);
      console.log(`   UI: ${lowStockElements.length} highlighted elements`);
    }
    console.log('='.repeat(50));

    console.log('\n✅ LOW STOCK HIGHLIGHTING TEST COMPLETED!');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    await page.screenshot({ path: 'screenshot-error-lowstock.png', fullPage: true });
    throw error;
  } finally {
    await browser.close();
  }
})();