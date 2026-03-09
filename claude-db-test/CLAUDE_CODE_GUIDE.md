# Claude Code Agent Guide - Database Interaction Demo

This guide explains how Claude Code (an AI coding agent) can interact with this repository to demonstrate database access, agent capabilities, and automated development workflows.

## Table of Contents
- [What is Claude Code?](#what-is-claude-code)
- [How Does Claude Code Work?](#how-does-claude-code-work)
- [What Can Claude Code Do With This Repo?](#what-can-claude-code-do-with-this-repo)
- [Question & Answer](#question--answer)
- [Example Prompts to Try](#example-prompts-to-try)
- [Understanding the Output](#understanding-the-output)
- [Troubleshooting](#troubleshooting)

---

## What is Claude Code?

**Claude Code** is an AI-powered coding assistant built by Anthropic. It's not just a chatbot - it's an **autonomous agent** that can:

- Read and write files in your codebase
- Execute shell commands (like `npm install`, `python`, `mysql`)
- Search through code using grep/glob patterns
- Launch specialized sub-agents for complex tasks
- Interact with databases, APIs, and services
- Make decisions and complete multi-step tasks autonomously

Think of it as a **coding partner** that can understand your project, make changes, run commands, and even debug issues - all through natural language conversation.

---

## How Does Claude Code Work?

### Built-in Tools

Claude Code has several built-in tools (no setup required):

1. **Bash** - Execute shell commands
   - Example: `mysql -u root -e "SELECT * FROM products;"`
   - Example: `npm install express`

2. **Read/Write/Edit** - File operations
   - Read files to understand your code
   - Write new files or edit existing ones
   - Preserves formatting and syntax

3. **Grep/Glob** - Search through code
   - Find files by pattern: `**/*.py`
   - Search for text: `grep -r "DATABASE_URL"`

4. **Task** - Launch specialized agents
   - Explore codebase
   - Plan implementations
   - Research documentation

5. **WebSearch/WebFetch** - Access online resources
   - Search for documentation
   - Fetch API documentation
   - Find solutions to problems

### How It Accesses Your Database

**Important**: Claude Code doesn't have a "magic" database connection. Instead:

1. You have MySQL installed locally
2. Claude Code uses the **Bash tool** to run MySQL commands
3. Commands like `mysql -u root -e "..."` are executed in your terminal
4. Same commands you would type manually

**No special MCP server is needed** for basic MySQL access - it's just shell commands!

---

## What Can Claude Code Do With This Repo?

This repository is designed to demonstrate Claude Code's capabilities:

### 1. Database Operations
```
Prompt: "Show me all products in the database"
```
Claude Code will:
- Run: `mysql -u root -e "USE claude_db_test; SELECT * FROM products;"`
- Format and display the results

```
Prompt: "Add a new product: Gaming Mouse, $59.99, stock 30"
```
Claude Code will:
- Use the Flask API: `POST /api/products`
- Or directly: `mysql -u root -e "INSERT INTO products ..."`
- Verify the insertion

### 2. Code Analysis
```
Prompt: "Explain how the order creation works"
```
Claude Code will:
- Read `backend/routes.py`
- Analyze the `/api/orders` POST endpoint
- Explain the logic, including stock management

### 3. Database Queries
```
Prompt: "What are the top 3 best-selling products?"
```
Claude Code will:
- Write a SQL query with JOINs and aggregations
- Execute it via MySQL
- Format and explain the results

### 4. Code Modifications
```
Prompt: "Add a 'category' field to products"
```
Claude Code will:
- Modify `models.py` to add the field
- Generate migration SQL
- Update the database schema
- Modify API endpoints to support the new field

### 5. Testing & Debugging
```
Prompt: "Test if the low-stock endpoint works correctly"
```
Claude Code will:
- Call the API: `curl http://localhost:5001/api/products/low-stock`
- Verify the response
- Check the SQL query being used
- Report any issues

### 6. UI Testing with Playwright MCP (Optional Extension)
```
Prompt: "Use Playwright to test adding a product through the UI"
```
With the Playwright MCP installed, Claude Code will:
- Launch a real browser
- Navigate to your frontend
- Click "Add Product" button
- Fill the form and submit
- Verify the product appears
- Take screenshots

> **📘 Want to add UI testing?** See [MCP_PLAYWRIGHT_GUIDE.md](./MCP_PLAYWRIGHT_GUIDE.md) for setup instructions!

---

## Question & Answer

### Q: How does Claude Code "remember" my database credentials?

**A:** It doesn't! Claude Code has **no persistent memory** between sessions. However:
- Your credentials are stored in `backend/database.py`
- Claude Code reads this file to know how to connect
- In the next session, it will read the file again

### Q: Can Claude Code access my database directly?

**A:** No. Claude Code:
- Runs MySQL commands through your shell (Bash tool)
- Uses the Flask API you're running locally
- Has the same access level as you typing commands in terminal

### Q: What happens when I close the session?

**A:** Claude Code forgets everything about the conversation, but:
- ✅ Your code changes are saved
- ✅ Your MySQL database persists
- ✅ Configuration files remain
- ❌ Claude won't remember what you discussed
- ❌ Claude won't remember your setup choices

### Q: Is Claude Code executing commands on my machine?

**A:** Yes, but **only with your permission**:
- Claude asks before running commands
- You can review each command before it executes
- You can deny or modify any action
- You maintain full control

### Q: What's the difference between Claude Code and an MCP server?

**A:**
- **Claude Code Built-in Tools**: Basic file operations, shell commands, searching
  - No setup needed
  - Works immediately
  - Handles: files, bash, grep, web search
  - Example: Testing API with `curl`, querying MySQL

- **MCP (Model Context Protocol) Servers**: Optional extensions
  - Adds new capabilities not built-in
  - Requires setup in `.claude/mcp.json`
  - Examples: GitHub integration, Slack notifications, **Browser automation**

**Concrete Example:**
- ❌ **Built-in tools CANNOT**: Control a browser, click buttons, fill forms, take screenshots
- ✅ **Playwright MCP CAN**: Automate browser testing, verify UI, test user workflows

> **This repo includes an optional Playwright MCP setup** for UI testing! See [MCP_PLAYWRIGHT_GUIDE.md](./MCP_PLAYWRIGHT_GUIDE.md)

### Q: How does Claude Code know what to do?

**A:** Claude Code:
1. Understands natural language instructions
2. Analyzes your codebase structure
3. Uses tools strategically (read files, run commands)
4. Makes autonomous decisions for multi-step tasks
5. Verifies results and handles errors

### Q: Can Claude Code work with any database?

**A:** Yes! Claude Code can work with:
- MySQL (this repo)
- PostgreSQL
- SQLite
- MongoDB
- Any database accessible via CLI or Python/Node.js drivers

It just needs to know how to connect (credentials in config files or environment variables).

### Q: What if Claude Code makes a mistake?

**A:**
- All changes are saved to files - you can use git to revert
- Database changes can be rolled back with backups
- You can always review code before running it
- Claude Code often catches and fixes its own errors

### Q: How is this different from GitHub Copilot?

**A:**
- **GitHub Copilot**: Autocomplete suggestions as you type
- **Claude Code**: Autonomous agent that executes complete tasks
  - Reads multiple files
  - Runs commands
  - Makes decisions
  - Completes multi-step workflows

---

## Example Prompts to Try

Once you have this repo running, try these prompts:

### Beginner Level
```
1. "Show me all products in the database"
2. "How many orders do we have?"
3. "What is the total revenue from completed orders?"
4. "Add a test product: 'Laptop Stand Pro', $45, stock 20"
```

### Intermediate Level
```
5. "Show me all orders with their items and product details"
6. "Which products have never been ordered?"
7. "Update the price of 'Wireless Mouse' to $34.99"
8. "Create a new order for customer 'Alice' with 2 USB cables"
```

### Advanced Level
```
9. "Add a 'discount' field to products and update the API"
10. "Create a database backup and save it to backups/ folder"
11. "Optimize the products table by adding an index on name"
12. "Write a SQL query to find customers who spent over $200"
13. "Refactor the order creation endpoint to use transactions"
```

### Agent Capabilities
```
14. "Explain the entire codebase structure"
15. "Find all SQL queries in the code and document them"
16. "Check for potential SQL injection vulnerabilities"
17. "Generate API documentation from the routes"
```

---

## Understanding the Output

### When Claude Code Runs Commands

You'll see output like this:

```
I'm going to query the database for low-stock products.

[Uses Bash tool]
Command: mysql -u root -e "USE claude_db_test; SELECT * FROM products WHERE stock < 10;"

[Output shown]
id | name          | stock | price
6  | Monitor       | 8     | 199.99
15 | Drawing Tablet| 7     | 179.99
```

### Understanding Tool Usage

- **Read**: Claude is examining a file
- **Write/Edit**: Claude is modifying code
- **Bash**: Claude is running a shell command
- **Grep**: Claude is searching for text
- **Task**: Claude is launching a sub-agent

### Logs and Verbose Output

The Flask backend logs all SQL queries (because `echo=True` in database.py):
```python
engine = create_engine(DATABASE_URL, echo=True)
```

This is **helpful for learning** - you can see exactly what SQL Claude Code generates!

---

## Troubleshooting

### "MySQL connection failed"
**Solution**: Make sure MySQL is running:
```bash
brew services start mysql
# or
sudo systemctl start mysql
```

### "Permission denied" errors
**Solution**: Check file permissions or run with appropriate access

### "Module not found" errors
**Solution**: Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

### Flask auto-reload causing issues
**Solution**: The code now prevents duplicate seeding. If you still see duplicates:
```bash
mysql -u root claude_db_test -e "TRUNCATE products; TRUNCATE orders; TRUNCATE order_items;"
```
Then restart the Flask server.

### Claude Code seems confused
**Solution**:
- Provide more context in your prompt
- Show Claude Code the relevant files
- Ask Claude to "read the database.py file first"

---

## Learning Path

### Day 1: Basic Queries
- Ask Claude to show you data
- Query products, orders, statistics
- Understand how Claude uses MySQL commands

### Day 2: Data Manipulation
- Add, update, delete records
- Create test orders
- Modify product inventory

### Day 3: Code Analysis
- Ask Claude to explain the code
- Understand the Flask API structure
- Learn about SQLAlchemy ORM

### Day 4: Code Modifications
- Add new fields to database
- Create new API endpoints
- Implement new features

### Day 5: Advanced Topics
- Database optimization
- Query performance
- Complex aggregations
- Multi-table operations

---

## Key Takeaways

1. **Claude Code is an agent**, not just a chatbot
   - It can execute tasks autonomously
   - Makes decisions based on code analysis
   - Handles multi-step workflows

2. **Database access is through standard tools**
   - MySQL CLI commands
   - API endpoints (Flask)
   - Python ORM (SQLAlchemy)
   - No magic required!

3. **You maintain control**
   - Review commands before execution
   - All changes are in your files
   - You can revert any changes

4. **Perfect for learning**
   - See SQL queries being generated
   - Understand how ORMs work
   - Learn best practices from Claude's code

5. **No persistence between sessions**
   - Claude forgets conversations
   - Your code and data persist
   - Configuration is in files, not memory

---

## Next Steps

1. **Start the application** (see main README.md)
2. **Open Claude Code** in your IDE
3. **Try the example prompts** above
4. **Experiment** with your own ideas
5. **Learn by asking** Claude to explain what it's doing

Remember: Claude Code is a **tool to help you learn and build faster**. Don't be afraid to experiment!

---

## Additional Resources

- Claude Code Documentation: https://github.com/anthropics/claude-code
- Flask Documentation: https://flask.palletsprojects.com/
- SQLAlchemy Documentation: https://www.sqlalchemy.org/
- MySQL Documentation: https://dev.mysql.com/doc/

---

**Happy Learning! 🚀**

If you have questions, just ask Claude Code - it can help explain itself!