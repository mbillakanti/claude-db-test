# Playwright MCP Testing Guide

This document helps you test the Playwright MCP setup step-by-step.

## Prerequisites Checklist

Before testing, verify:
- [ ] Backend running on http://localhost:5001
- [ ] Frontend running on http://localhost:8080
- [ ] `.claude/mcp.json` file exists
- [ ] **Claude Code restarted** (required to load MCP!)

---

## Step 1: Verify MCP is Loaded

**After restarting Claude Code**, ask:

```
What MCP servers do you have access to?
```

**Expected Output:**
```
Available MCP Servers:
- playwright: Browser automation and E2E testing using Playwright
```

If you see this, the MCP is loaded! ✅

If not, check:
1. `.claude/mcp.json` exists in repo root
2. You fully restarted Claude Code (not just refreshed)
3. Node.js is installed (`node --version`)

---

## Step 2: Simple Navigation Test

**Prompt to Claude Code:**
```
Use Playwright to navigate to http://localhost:8080 and take a screenshot
```

**What Should Happen:**
1. Claude will use Playwright MCP tools
2. A browser window may briefly appear
3. A screenshot will be saved (e.g., `screenshot-*.png`)
4. Claude will confirm success

**Success Criteria:**
- ✅ No errors
- ✅ Screenshot file created
- ✅ Screenshot shows the products page

---

## Step 3: Test Form Interaction

**Prompt:**
```
Use Playwright to:
1. Navigate to http://localhost:8080
2. Find the "Add Product" form
3. Fill in: Name="Test Product", Description="E2E Test", Price=99.99, Stock=5
4. Submit the form
5. Wait for the product to appear in the list
6. Take a screenshot showing the new product
7. Verify it exists in the database
```

**What Should Happen:**
1. Browser navigates to frontend
2. Form is filled automatically
3. Form submits
4. Product appears in list
5. Screenshot captured
6. Database verification confirms product exists

**Success Criteria:**
- ✅ Form submission succeeds
- ✅ Product visible in screenshot
- ✅ Database query finds the product
- ✅ No JavaScript errors

---

## Step 4: Test Low Stock Highlighting

**Prompt:**
```
Use Playwright to:
1. Navigate to the products page
2. Find products with stock < 10
3. Verify they have the "low-stock" CSS class (should be red)
4. Take a screenshot highlighting the low stock products
5. List which products are highlighted
```

**Expected Result:**
- Products with stock < 10 are highlighted in red
- Screenshot shows the highlighting
- Claude lists: Monitor 24 inch (8), Drawing Tablet (7)

---

## Step 5: Test Order Creation Workflow

**Prompt:**
```
Use Playwright to test the complete order creation flow:
1. Navigate to http://localhost:8080/orders.html
2. Click "Create New Order" button
3. Fill customer name: "E2E Test User"
4. Fill customer email: "test@e2e.com"
5. Add products to the order (any 2 products)
6. Submit the form
7. Verify the order appears in the orders list
8. Take a screenshot
9. Check the database to confirm order was created
```

**Success Criteria:**
- ✅ Order form filled correctly
- ✅ Order submission succeeds
- ✅ Order visible in UI
- ✅ Database has the order
- ✅ Order items created

---

## Step 6: Visual Regression Test

**Prompt:**
```
Create baseline screenshots for visual regression testing:
1. Products page (empty state if possible)
2. Products page (with products)
3. Orders page
4. Low stock products highlighted

Save as: baseline-products-empty.png, baseline-products.png, baseline-orders.png, baseline-lowstock.png
```

**Later, test for regressions:**
```
Take new screenshots of all pages and compare with baselines. Report any visual differences.
```

---

## Step 7: Error Handling Test

**Prompt:**
```
Test form validation using Playwright:
1. Try to submit product form with empty name
2. Verify error message appears
3. Try to submit with negative price
4. Verify error message appears
5. Try to submit with invalid stock (negative or non-numeric)
6. Take screenshots of each error state
```

**Success Criteria:**
- ✅ Form validation prevents invalid submissions
- ✅ Error messages appear correctly
- ✅ Screenshots show error states

---

## Step 8: End-to-End Integration Test

**Prompt:**
```
Run a complete E2E test:

1. Add a new product via UI: "E2E Gaming Mouse", $79.99, stock 15
2. Verify product in database (SELECT * FROM products WHERE name='E2E Gaming Mouse')
3. Create an order via UI including the new product
4. Verify order in database
5. Check that product stock decreased
6. Take screenshots at each step
7. Generate a test report with all verifications

Clean up: Delete the test product and order after verification
```

**Expected Flow:**
```
✅ Step 1: Product added via UI
✅ Step 2: Database confirms product exists (ID: X)
✅ Step 3: Order created including product
✅ Step 4: Database confirms order exists (ID: Y)
✅ Step 5: Stock changed from 15 → 14 (or based on quantity ordered)
✅ Step 6: All screenshots captured
✅ Step 7: Test report generated
✅ Cleanup: Test data removed
```

---

## Troubleshooting Common Issues

### Issue: "Playwright tools not found"
**Solution:** Restart Claude Code completely

### Issue: "Browser failed to launch"
**Solution:** Install Playwright browsers:
```bash
npx playwright install
```

### Issue: "Cannot connect to localhost:8080"
**Solution:** Start frontend server:
```bash
cd frontend
python3 -m http.server 8080
```

### Issue: "Element not found"
**Solution:** Add wait commands in your prompt:
```
Wait for the page to fully load before interacting
```

### Issue: "Screenshot is blank"
**Solution:** Ensure page is fully loaded:
```
Wait for network to be idle before taking screenshot
```

---

## Advanced Testing Scenarios

### Mobile Responsive Testing
```
Test the application on mobile viewport:
1. Set viewport to 375x667 (iPhone size)
2. Navigate through all pages
3. Test forms work on mobile
4. Take screenshots of mobile views
```

### Performance Testing
```
Measure page load performance:
1. Navigate to products page
2. Measure time to interactive
3. Check for console errors
4. Report load times
```

### Cross-page Navigation
```
Test navigation between pages:
1. Start on products page
2. Click "Orders" link
3. Verify URL changed to orders.html
4. Click "Products" link
5. Verify back on products page
6. Confirm no JavaScript errors
```

### Accessibility Testing
```
Check accessibility:
1. Navigate to products page
2. Check for alt text on images
3. Verify form labels are associated with inputs
4. Check color contrast ratios
5. Test keyboard navigation (Tab key)
```

---

## Success Metrics

After completing all tests, you should have:

- ✅ Multiple screenshots showing UI functionality
- ✅ Confirmation that UI forms work correctly
- ✅ Verification of database integration (UI → DB)
- ✅ Evidence of proper error handling
- ✅ Test coverage of main user workflows
- ✅ Visual baseline for regression testing

---

## Next Steps

1. **Create Test Suite**: Ask Claude to create reusable test scripts
2. **CI/CD Integration**: Automate tests on code changes
3. **Expand Coverage**: Add more edge cases and scenarios
4. **Documentation**: Generate test documentation from results

---

## Quick Test Command (Copy-Paste)

Once MCP is loaded, try this comprehensive test:

```
Use Playwright to run a quick smoke test:
1. Navigate to http://localhost:8080
2. Verify the page title contains "Products"
3. Count how many products are displayed
4. Click on "Orders" tab
5. Verify URL changed to orders.html
6. Go back to products
7. Take a screenshot
8. Report: Title, product count, navigation worked yes/no
```

---

**Happy Testing! 🎭**

Remember: The Playwright MCP makes Claude Code a **full-stack tester** - it can now verify what users actually see and interact with!