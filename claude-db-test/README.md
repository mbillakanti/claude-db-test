# Claude DB Test - Database Query Testing Repository

A lightweight test application for testing Claude AI's database interaction capabilities. Features a Flask REST API backend with MySQL database and a plain HTML/JavaScript frontend.

> **🤖 New to Claude Code?** Check out the [**Claude Code Agent Guide**](./CLAUDE_CODE_GUIDE.md) for a comprehensive introduction to how AI agents can interact with this repository, including Q&A, example prompts, and learning resources!

> **🎭 Want UI Testing?** The repository includes an optional [**Playwright MCP Extension**](./MCP_PLAYWRIGHT_GUIDE.md) for automated browser testing and E2E workflows!

## Overview

This repository provides a simple e-commerce-style application with products and orders management. It's designed specifically for testing AI assistants' ability to:
- Connect to databases
- Execute SQL queries
- Perform CRUD operations
- Handle relationships and joins
- Work with aggregations and filters

**This repository now uses MySQL** for persistent data storage instead of SQLite in-memory.

## Tech Stack

- **Backend**: Python 3.8+ with Flask and SQLAlchemy
- **Frontend**: Plain HTML, CSS, and JavaScript (ES6 modules)
- **Database**: MySQL (persistent storage)
- **API**: RESTful JSON API with CORS enabled

## Project Structure

```
claude-db-test/
├── backend/
│   ├── app.py              # Flask application entry point
│   ├── models.py           # SQLAlchemy models (Product, Order, OrderItem)
│   ├── database.py         # Database initialization and seeding
│   ├── routes.py           # API endpoints
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html         # Products management page
│   ├── orders.html        # Orders management page
│   ├── styles.css         # Styling
│   └── api.js             # API client functions
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)
- MySQL 5.7+ or 8.0+ (installed locally)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Extract the archive** (if you received a ZIP file):
   ```bash
   unzip claude-db-test.zip
   cd claude-db-test
   ```

2. **Set up MySQL**:

   Install MySQL if you haven't already:
   ```bash
   # macOS (using Homebrew)
   brew install mysql
   brew services start mysql

   # Ubuntu/Debian
   sudo apt-get install mysql-server
   sudo systemctl start mysql

   # Windows
   # Download and install from https://dev.mysql.com/downloads/installer/
   ```

   Create the database:
   ```bash
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS claude_db_test;"
   ```

   **Note**: The default configuration uses MySQL root user with no password. If your setup is different, update `backend/database.py` with your credentials.

3. **Install Python dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

   If you prefer using a virtual environment (recommended):
   ```bash
   # Create virtual environment
   python -m venv venv

   # Activate it
   # On macOS/Linux:
   source venv/bin/activate
   # On Windows:
   venv\Scripts\activate

   # Install dependencies
   pip install -r requirements.txt
   ```

3. **Start the backend server**:
   ```bash
   python app.py
   ```

   You should see output indicating:
   - Database tables created
   - Sample data seeded
   - Server running on http://localhost:5000

4. **Open the frontend**:
   - Open `frontend/index.html` in your web browser
   - Or use a local development server (recommended):
     ```bash
     cd frontend
     # Python's built-in server:
     python -m http.server 8080
     # Then open http://localhost:8080
     ```
   - Or use VS Code's Live Server extension

## Usage

### Frontend Interface

The application has two main pages:

1. **Products Page** (`index.html`):
   - View all products
   - Add new products
   - Edit existing products
   - Delete products
   - Products with stock < 10 are highlighted in red

2. **Orders Page** (`orders.html`):
   - View all orders with customer details
   - Create new orders with multiple items
   - Update order status (pending, shipped, completed, cancelled)
   - Delete orders
   - View order details including items

### API Endpoints

The backend provides the following REST API endpoints:

#### Products
- `GET /api/products` - List all products
- `GET /api/products/<id>` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/<id>` - Update product
- `DELETE /api/products/<id>` - Delete product
- `GET /api/products/low-stock?threshold=10` - Get low stock products

#### Orders
- `GET /api/orders` - List all orders (with items)
- `GET /api/orders/<id>` - Get single order
- `POST /api/orders` - Create order with items
- `PUT /api/orders/<id>/status` - Update order status
- `DELETE /api/orders/<id>` - Delete order
- `GET /api/orders/by-customer?email=<email>` - Filter by customer

#### Statistics
- `GET /api/stats` - Aggregate statistics (revenue, counts, top products)

#### Health
- `GET /api/health` - Health check endpoint

### Sample Data

The database is automatically seeded with:
- **15 products** (electronics, accessories)
- **8 orders** with various statuses and items
- Realistic relationships between orders and products

**Data now persists in MySQL** - it will survive server restarts! To reset the database, run:
```bash
mysql -u root claude_db_test -e "TRUNCATE products; TRUNCATE orders; TRUNCATE order_items;"
```
Then restart the server to re-seed.

## Testing with Claude AI

This repository is ideal for testing Claude's ability to:

### 1. Simple Queries
```
"Show me all products"
"Get products with low stock"
"Find orders by a specific customer"
```

### 2. CRUD Operations
```
"Add a new product: Wireless Earbuds, $79.99, stock 25"
"Update the price of product ID 5 to $199.99"
"Delete order ID 3"
```

### 3. Complex Queries
```
"Show me the total revenue from completed orders"
"What are the top 5 best-selling products?"
"Find all pending orders and their items"
```

### 4. Relationships and Joins
```
"Get order ID 2 with all its items and product details"
"Show me products that have never been ordered"
```

### 5. Aggregations
```
"Calculate total inventory value"
"Show average order value"
"Count orders by status"
```

### 6. Transactions
```
"Create an order for John Doe with 2 Wireless Mice and 1 Keyboard"
(This should decrease product stock atomically)
```

## Database Schema

### Products Table
- `id` - Primary key
- `name` - Product name
- `description` - Product description
- `price` - Product price
- `stock` - Available stock
- `created_at` - Creation timestamp

### Orders Table
- `id` - Primary key
- `customer_name` - Customer name
- `customer_email` - Customer email
- `order_date` - Order timestamp
- `total` - Order total amount
- `status` - Order status (pending/shipped/completed/cancelled)

### OrderItems Table
- `id` - Primary key
- `order_id` - Foreign key to Orders
- `product_id` - Foreign key to Products
- `quantity` - Item quantity
- `unit_price` - Price per unit at time of order

## Importing into IDEs

### VS Code
1. Open VS Code
2. File → Open Folder
3. Select the `claude-db-test` folder
4. Install Python extension if not already installed
5. Open terminal in VS Code and follow setup instructions

### IntelliJ IDEA / PyCharm
1. File → Open
2. Select the `claude-db-test` folder
3. Configure Python interpreter (Settings → Project → Python Interpreter)
4. Right-click `backend/app.py` → Run

### Jupyter Notebook
You can also interact with the database using Jupyter:
```python
import sys
sys.path.append('./backend')

from database import get_session
from models import Product, Order

session = get_session()
products = session.query(Product).all()
for p in products:
    print(f"{p.name}: ${p.price}")
```

## Troubleshooting

### "Cannot connect to server" error
- Make sure the backend is running (`python backend/app.py`)
- Check that the server is running on port 5000
- Verify no firewall is blocking localhost connections

### CORS errors
- Make sure you're using a proper HTTP server for the frontend
- Don't open `index.html` directly with `file://` protocol (use `http://`)
- Or use a browser extension to disable CORS for local testing

### Import errors in Python
- Ensure you're in the `backend` directory when running `app.py`
- Activate virtual environment if you created one
- Verify all dependencies are installed: `pip list`

### Module not found errors
- Make sure you installed all requirements: `pip install -r requirements.txt`
- Check Python version: `python --version` (should be 3.8+)

## Key Features for Testing

- **Persistent MySQL database**: Data survives server restarts
- **Verbose SQL logging**: See all queries in the console (echo=True)
- **Error responses**: Clear JSON error messages for debugging
- **No authentication**: Simplified for testing purposes
- **CORS enabled**: Frontend can call backend easily
- **Consistent test data**: Same seed data on first run
- **Stock management**: Orders automatically decrease product stock
- **Production-ready**: Uses MySQL instead of SQLite

## Extending the Application

Feel free to modify this application to test additional scenarios:

- Add new tables (categories, customers, reviews)
- Implement authentication
- Add more complex queries
- Create stored procedures or triggers
- Test database transactions
- Add data validation
- Implement pagination
- Add full-text search

## Documentation

This repository includes comprehensive guides for working with Claude Code:

- **[README.md](./README.md)** - Setup instructions and project overview (this file)
- **[CLAUDE_CODE_GUIDE.md](./CLAUDE_CODE_GUIDE.md)** - Complete guide to using Claude Code with this repo
  - What is Claude Code?
  - How database access works
  - Q&A section for beginners
  - Example prompts to try
  - Learning path
- **[MCP_PLAYWRIGHT_GUIDE.md](./MCP_PLAYWRIGHT_GUIDE.md)** - Optional UI testing extension
  - Playwright MCP setup
  - Browser automation examples
  - E2E testing scenarios
  - Comparison: API testing vs UI testing

**Quick Start for Claude Code Users:**
1. Read the main [CLAUDE_CODE_GUIDE.md](./CLAUDE_CODE_GUIDE.md)
2. Try example prompts: "Show me all products", "Add a test product", etc.
3. (Optional) Add Playwright MCP for UI testing: [MCP_PLAYWRIGHT_GUIDE.md](./MCP_PLAYWRIGHT_GUIDE.md)

## License

This is a test application for educational purposes. Feel free to use and modify as needed.

## Support

For issues or questions about this test repository, please refer to the code comments or modify the application to suit your testing needs.

---

**Happy Testing with Claude!** 🤖
