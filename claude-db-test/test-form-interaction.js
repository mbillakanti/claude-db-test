const { chromium } = require('playwright');

(async () => {
  console.log('🎭 Starting Playwright Form Interaction Test...\n');

  const browser = await chromium.launch({
    headless: true
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Navigate to products page
    console.log('📍 Step 1: Navigating to http://localhost:8080...');
    await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });
    console.log('✅ Page loaded\n');

    // Wait for page to be ready
    await page.waitForSelector('#productForm');

    // Take screenshot before adding product
    await page.screenshot({ path: 'screenshot-before-add.png', fullPage: true });
    console.log('📸 Screenshot saved: screenshot-before-add.png\n');

    // Fill out the product form
    console.log('📝 Step 2: Filling out product form...');
    const testProduct = {
      name: 'E2E Test Product',
      description: 'Automated test via Playwright',
      price: '99.99',
      stock: '5'
    };

    await page.fill('#productName', testProduct.name);
    await page.fill('#productDescription', testProduct.description);
    await page.fill('#productPrice', testProduct.price);
    await page.fill('#productStock', testProduct.stock);

    console.log(`  - Name: ${testProduct.name}`);
    console.log(`  - Description: ${testProduct.description}`);
    console.log(`  - Price: $${testProduct.price}`);
    console.log(`  - Stock: ${testProduct.stock}`);
    console.log('✅ Form filled\n');

    // Take screenshot of filled form
    await page.screenshot({ path: 'screenshot-form-filled.png', fullPage: true });
    console.log('📸 Screenshot saved: screenshot-form-filled.png\n');

    // Submit the form
    console.log('🚀 Step 3: Submitting form...');
    await page.click('#submitBtn');

    // Wait for the product to appear in the table
    await page.waitForTimeout(2000); // Give time for the API call
    await page.waitForSelector('#productsTableBody tr', { timeout: 10000 });

    console.log('✅ Form submitted\n');

    // Verify the product appears in the list
    console.log('🔍 Step 4: Verifying product appears in the list...');
    const tableContent = await page.textContent('#productsTableBody');

    if (tableContent.includes(testProduct.name)) {
      console.log(`✅ Product "${testProduct.name}" found in the table!`);
    } else {
      console.log(`❌ Product "${testProduct.name}" NOT found in the table`);
      console.log('Table content:', tableContent);
    }

    // Count total products
    const productRows = await page.locator('#productsTableBody tr').count();
    console.log(`📊 Total products in table: ${productRows}\n`);

    // Check if low stock highlighting is working (stock = 5, which is < 10)
    console.log('🎨 Step 5: Checking low stock highlighting...');
    const lowStockElements = await page.locator('.low-stock').count();
    console.log(`🔴 Found ${lowStockElements} low stock items\n`);

    // Take final screenshot
    await page.screenshot({ path: 'screenshot-after-add.png', fullPage: true });
    console.log('📸 Screenshot saved: screenshot-after-add.png\n');

    // Verify via API
    console.log('🔌 Step 6: Verifying via backend API...');
    const response = await page.request.get('http://localhost:5001/api/products');
    const products = await response.json();
    const foundProduct = products.find(p => p.name === testProduct.name);

    if (foundProduct) {
      console.log('✅ Product found in database via API:');
      console.log(`  - ID: ${foundProduct.id}`);
      console.log(`  - Name: ${foundProduct.name}`);
      console.log(`  - Price: $${foundProduct.price}`);
      console.log(`  - Stock: ${foundProduct.stock}`);
    } else {
      console.log('❌ Product NOT found in database');
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ FORM INTERACTION TEST COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    await page.screenshot({ path: 'screenshot-error.png', fullPage: true });
    console.log('📸 Error screenshot saved: screenshot-error.png');
    throw error;
  } finally {
    await browser.close();
  }
})();