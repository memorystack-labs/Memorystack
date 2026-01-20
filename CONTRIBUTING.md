# Contributing to MemoryStack

Thank you for your interest in contributing to MemoryStack! We welcome contributions from the community.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)

## Code of Conduct

Please be respectful and constructive in all interactions. We're building something together.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Create a branch** for your changes

```bash
git clone https://github.com/YOUR_USERNAME/memorystack.git
cd memorystack
git checkout -b feature/your-feature-name
```

## Development Setup

### Node.js SDK

```bash
cd sdk/nodejs
npm install
npm run build
npm test
```

### Python SDK

```bash
cd sdk/python
pip install -e ".[dev]"
pytest
black .
mypy memorystack
```

### MCP Server

```bash
cd mcp-server
npm install
npm run build
npm test
```

## Making Changes

1. **Write tests** for new functionality
2. **Update documentation** if needed
3. **Follow existing code style**
4. **Keep commits focused** and atomic

## Pull Request Process

1. **Update the README** if you've changed functionality
2. **Add tests** for new features
3. **Ensure all tests pass**
4. **Update CHANGELOG.md** with your changes
5. **Submit PR** with a clear description

### PR Title Format

```
feat: add new feature
fix: resolve bug in search
docs: update installation guide
test: add tests for client
```

## Style Guidelines

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow existing ESLint configuration
- Use meaningful variable names
- Add JSDoc comments for public APIs

### Python

- Follow PEP 8 style guide
- Use type hints
- Format with Black
- Check with mypy

### Documentation

- Use clear, concise language
- Include code examples
- Keep examples up to date

## Questions?

- Open an issue for bugs or feature requests
- Join our Discord for discussions
- Email support@memorystack.app

---

Thank you for contributing! 🙏
