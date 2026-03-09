# Playwright MCP Extension Guide

This guide shows how to use the Playwright MCP (Model Context Protocol) server to add automated browser testing capabilities to the Claude DB Test repository.

## Table of Contents
- [What is Playwright MCP?](#what-is-playwright-mcp)
- [Why Add This Extension?](#why-add-this-extension)
- [Setup Instructions](#setup-instructions)
- [What You Can Do](#what-you-can-do)
- [Example Test Scenarios](#example-test-scenarios)
- [Comparison: Built-in Tools vs MCP](#comparison-built-in-tools-vs-mcp)
- [Troubleshooting](#troubleshooting)

---

## What is Playwright MCP?

**Playwright MCP** is an MCP server that gives Claude Code the ability to:
- Control a web browser programmatically
- Navigate to web pages
- Click buttons and fill forms
- Take screenshots
- Verify UI elements exist
- Simulate real user interactions

Think of it as giving Claude Code "hands and eyes" to interact with your frontend application, just like a human tester would.

---

## Why Add This Extension?

### Without MCP (Built-in Tools Only):
Claude Code can:
- ✅ Read HTML/CSS/JavaScript files
- ✅ Test the backend API with `curl`
- ✅ Run MySQL queries
- ❌ **Cannot** interact with the browser UI
- ❌ **Cannot** test form submissions visually
- ❌ **Cannot** verify what users actually see

### With Playwright MCP:
Claude Code can now:
- ✅ Open the frontend in a real browser
- ✅ Click "Add Product" button
- ✅ Fill out forms and submit
- ✅ Verify product appears in the list
- ✅ Take screenshots of success/failure states
- ✅ Test complete user workflows end-to-end

**Result**: Full-stack testing capability from backend database to frontend UI!

---

## Setup Instructions

### 1. Prerequisites
Ensure you have:
- Node.js 16+ installed (`node --version`)
- npm installed (`npm --version`)
- The application running (backend on port 5001, frontend accessible)

### 2. Install Playwright
The MCP server will auto-install, but you can pre-install:
```bash
npm install -g @executeautomation/playwright-mcp-server
```

### 3. MCP Configuration
The `.claude/mcp.json` file is already configured:
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@executeautomation/playwright-mcp-server"],
      "description": "Browser automation and E2E testing using Playwright"
    }
  }
}
```

### 4. Restart Claude Code
After adding the MCP configuration:
1. Restart your IDE or Claude Code session
2. Claude Code will automatically load the Playwright MCP
3. You'll see new Playwright tools available

### 5. Verify Setup
Ask Claude Code:
```
"What MCP servers do you have access to?"
```

You should see the Playwright MCP listed.

---

## What You Can Do

### Basic Browser Operations
- Navigate to URLs
- Click elements
- Fill form fields
- Submit forms
- Take screenshots
- Get page content
- Verify elements exist

### Testing Workflows
- **Product CRUD**: Test creating, editing, deleting products via UI
- **Order Management**: Test order creation flow
- **Form Validation**: Verify error messages appear correctly
- **Visual Regression**: Compare screenshots over time
- **Cross-page Navigation**: Test switching between products and orders pages

### Advanced Scenarios
- **Mobile Testing**: Test responsive design
- **Performance**: Measure page load times
- **Accessibility**: Check for accessibility issues
- **Integration Testing**: Verify frontend + backend work together

---

## Example Test Scenarios

### Scenario 1: Test Adding a Product via UI

**Prompt to Claude Code:**
```
Using Playwright, test adding a new product through the frontend:
1. Navigate to http://localhost:8080 (or wherever frontend is served)
2. Click "Add Product" button
3. Fill in: Name="Test Keyboard", Description="Mechanical", Price=89.99, Stock=10
4. Submit the form
5. Verify the product appears in the products list
6. Take a screenshot of the result
```

**What Claude Code Will Do:**
```javascript
// Claude will generate and run Playwright code like:
await page.goto('http://localhost:8080');
await page.click('#addProductBtn');
await page.fill('#productName', 'Test Keyboard');
await page.fill('#productDescription', 'Mechanical');
await page.fill('#productPrice', '89.99');
await page.fill('#productStock', '10');
await page.click('#submitBtn');
await page.waitForSelector('text=Test Keyboard');
await page.screenshot({ path: 'product-added.png' });
```

### Scenario 2: Test Low Stock Alert

**Prompt:**
```
Test that products with stock < 10 are highlighted in red:
1. Navigate to the products page
2. Find products with low stock (stock < 10)
3. Verify they have the 'low-stock' CSS class
4. Take a screenshot showing the red highlighting
```

### Scenario 3: Test Order Creation Flow

**Prompt:**
```
Test the complete order creation workflow:
1. Go to orders page
2. Click "Create New Order"
3. Fill in customer details: Name="Test User", Email="test@example.com"
4. Add 2 products to the order
5. Submit
6. Verify order appears with status "pending"
7. Verify database has the order (check via API or MySQL)
```

### Scenario 4: Visual Regression Testing

**Prompt:**
```
Take baseline screenshots of all pages:
1. Products page (with products listed)
2. Orders page (with orders listed)
3. Product detail view
4. Order detail view

Save as: baseline-products.png, baseline-orders.png, etc.
```

Then later:
```
Take new screenshots and compare with baselines to detect UI changes
```

### Scenario 5: Form Validation Testing

**Prompt:**
```
Test form validation:
1. Try to add a product with empty name
2. Verify error message "Name is required" appears
3. Try negative price
4. Verify error message about invalid price
5. Document all validation rules
```

### Scenario 6: End-to-End Integration Test

**Prompt:**
```
Run a complete E2E test:
1. Add a new product via UI
2. Verify it's in MySQL database (SELECT * FROM products WHERE name=...)
3. Create an order including that product via UI
4. Verify order in database
5. Verify product stock decreased
6. Take screenshots at each step
```

---

## Comparison: Built-in Tools vs MCP

### Testing Product Creation

**Using Built-in Tools (API Testing):**
```bash
curl -X POST http://localhost:5001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","price":99.99,"stock":10}'
```
✅ Tests backend API
❌ Doesn't test UI forms
❌ Doesn't verify user sees the product

**Using Playwright MCP (UI Testing):**
```
Navigate to frontend → Click "Add Product" → Fill form → Submit → Verify visible
```
✅ Tests the entire user experience
✅ Catches UI bugs (broken buttons, CSS issues)
✅ Verifies what users actually see

### Complementary Approaches
**Best Practice**: Use both!
- Built-in tools: Quick API/database verification
- Playwright MCP: Comprehensive UI/UX testing

---

## Common Use Cases

### 1. Continuous Integration (CI) Testing
```
"Create automated tests for all CRUD operations and save them as test scripts"
```

### 2. Bug Reproduction
```
"I'm seeing a bug where adding a product doesn't update the list.
Use Playwright to reproduce this issue and take screenshots"
```

### 3. Documentation
```
"Take screenshots of each page and feature for documentation purposes"
```

### 4. Accessibility Audit
```
"Check the frontend for accessibility issues using Playwright"
```

### 5. Performance Testing
```
"Measure page load time for products page with 100 products"
```

---

## Advanced Example: Complete Test Suite

**Prompt:**
```
Create a comprehensive test suite:

1. SMOKE TESTS
   - Verify all pages load without errors
   - Check all navigation links work

2. PRODUCT TESTS
   - Add product
   - Edit product
   - Delete product
   - Search products
   - Filter low stock

3. ORDER TESTS
   - Create order
   - Update order status
   - Delete order
   - View order details

4. INTEGRATION TESTS
   - Add product → verify in DB → verify in UI
   - Create order → check stock decreased
   - Delete product → verify removed from UI

5. VISUAL TESTS
   - Screenshot all pages
   - Compare with baselines
   - Flag any visual changes

Generate a report with:
- Total tests run
- Passed/Failed
- Screenshots of failures
- Execution time
```

---

## File Structure After Adding MCP

```
claude-db-test/
├── .claude/
│   └── mcp.json                    # MCP configuration
├── backend/                        # Flask API
├── frontend/                       # HTML/CSS/JS
├── test-screenshots/               # Generated by Playwright
│   ├── product-list.png
│   ├── order-creation.png
│   └── ...
├── test-results/                   # Test reports
│   └── e2e-test-report.json
├── CLAUDE_CODE_GUIDE.md           # Main guide
├── MCP_PLAYWRIGHT_GUIDE.md        # This file
└── README.md
```

---

## Troubleshooting

### "Cannot find Playwright MCP"
**Solution**: Restart Claude Code or your IDE after adding `.claude/mcp.json`

### "npx command not found"
**Solution**: Install Node.js and npm:
```bash
# macOS
brew install node

# Ubuntu
sudo apt-get install nodejs npm

# Windows
# Download from https://nodejs.org/
```

### "Browser failed to launch"
**Solution**: Install Playwright browsers:
```bash
npx playwright install
```

### "Port 8080 not responding"
**Solution**: Make sure frontend is served:
```bash
cd frontend
python3 -m http.server 8080
```

### "Screenshots are blank"
**Solution**: Ensure pages fully load:
```javascript
await page.waitForLoadState('networkidle');
```

---

## Tips for Effective Testing

1. **Start Simple**: Begin with basic navigation tests
2. **Add Waits**: Use `waitForSelector` to ensure elements load
3. **Take Screenshots**: Capture evidence of test results
4. **Verify Data**: Check both UI and database after operations
5. **Handle Errors**: Test negative scenarios (invalid input, etc.)
6. **Clean Up**: Reset test data between test runs
7. **Document**: Ask Claude to document test coverage

---

## Learning Path

### Week 1: Basic Interactions
- Navigate to pages
- Click buttons
- Take screenshots
- Verify text appears

### Week 2: Form Testing
- Fill forms
- Submit data
- Verify success messages
- Test validation errors

### Week 3: Complete Workflows
- Multi-step processes (create order)
- Data verification (UI + DB)
- Cross-page flows

### Week 4: Advanced Testing
- Visual regression
- Performance testing
- Accessibility audits
- CI/CD integration

---

## Example Session

```
You: "I want to test the product creation feature using Playwright"

Claude: I'll help you set up an E2E test for product creation. Let me:
1. Launch a browser using Playwright
2. Navigate to your frontend
3. Test the add product workflow

[Uses Playwright MCP tools]

Claude: ✅ Test completed successfully!

Results:
- Navigated to http://localhost:8080
- Clicked "Add Product" button
- Filled form: "Gaming Mouse", "$59.99", "25 units"
- Submitted form
- ✅ Product appeared in list
- ✅ Database verified (ID: 16, Name: Gaming Mouse)
- 📸 Screenshot saved: test-results/product-creation.png

Test passed! The UI form correctly creates products and they appear immediately.
```

---

## Key Takeaways

1. **MCP Extends Capabilities**: Built-in tools handle files/commands, MCPs add specialized features like browser control

2. **Playwright MCP = UI Testing**: Enables testing what users actually see and interact with

3. **Complements Existing Tests**: Works alongside API tests and database queries for full coverage

4. **Easy to Use**: Natural language prompts → Claude handles Playwright complexity

5. **Production-Ready**: Can generate reusable test scripts for CI/CD pipelines

6. **Visual Feedback**: Screenshots prove tests ran and show actual results

---

## Next Steps

1. **Install & Configure** (follow Setup Instructions above)
2. **Try Basic Tests** (navigate, click, screenshot)
3. **Test Real Workflows** (add product, create order)
4. **Build Test Suite** (comprehensive coverage)
5. **Integrate with CI** (automated testing on commits)

---

## Additional Resources

- Playwright Documentation: https://playwright.dev/
- MCP Documentation: https://modelcontextprotocol.io/
- Claude Code MCP Guide: https://github.com/anthropics/claude-code
- Playwright MCP Server: https://github.com/executeautomation/playwright-mcp-server

---

**Ready to start UI testing with Playwright MCP?**

Just ask Claude Code:
```
"Use Playwright to test adding a new product through the frontend UI"
```

And watch the magic happen! 🎭✨