#!/bin/bash

# MemoryStack MCP Server Installation Script
# This script builds and configures the MCP server for use with AI clients

set -e

echo "🧠 MemoryStack MCP Server Installation"
echo "========================================"
echo ""

# Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18 or higher is required"
    echo "   Current version: $(node -v)"
    echo "   Please upgrade Node.js: https://nodejs.org"
    exit 1
fi
echo "✅ Node.js $(node -v) detected"
echo ""

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Build the server
echo "Building MCP server..."
npm run build
echo "✅ Build complete"
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo "⚠️  No .env file found"
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and add your API key!"
    echo "   1. Get your API key from: https://your-deployment.vercel.app/dashboard/api-keys"
    echo "   2. Edit .env and set MEMORYSTACK_API_KEY"
    echo "   3. Set MEMORYSTACK_BASE_URL to your deployment URL"
    echo ""
else
    echo "✅ .env file exists"
    echo ""
fi

# Display next steps
echo "🎉 Installation complete!"
echo ""
echo "Next steps:"
echo "1. Configure your API key in .env"
echo "2. Add to your MCP client config:"
echo ""
echo "   For Claude Desktop:"
echo "   Edit: ~/Library/Application Support/Claude/claude_desktop_config.json"
echo ""
echo '   {
     "mcpServers": {
       "memorystack": {
         "command": "node",
         "args": ["'$(pwd)'/dist/index.js"],
         "env": {
           "MEMORYSTACK_API_KEY": "ms_your_key_here",
           "MEMORYSTACK_BASE_URL": "https://memorystack.app"
         }
       }
     }
   }'
echo ""
echo "3. Restart your MCP client"
echo "4. Start using MemoryStack tools!"
echo ""
echo "📚 Documentation:"
echo "   - Quick Start: ./QUICK_START.md"
echo "   - Full Guide: ../MCP_SERVER_GUIDE.md"
echo "   - Examples: ./EXAMPLES.md"
echo ""
echo "Need help? Check the documentation or open an issue on GitHub."
