# Contributing to MemoryStack SDKs

Thank you for your interest in contributing to MemoryStack! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful and inclusive. We welcome contributions from everyone regardless of experience level.

## Getting Started

### Prerequisites

- **Node.js SDK**: Node.js 16+ and npm
- **Python SDK**: Python 3.8+ and pip

### Setting Up Development Environment

#### Node.js SDK

```bash
cd nodejs
npm install
npm run build
npm test
```

#### Python SDK

```bash
cd python
pip install -e ".[dev]"
pytest
```

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/memorystack-labs/memorystack-sdk/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - SDK version and environment details

### Suggesting Features

1. Open an issue with the `enhancement` label
2. Describe the feature and its use case
3. Explain why it would benefit other users

### Submitting Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Update documentation if needed
7. Submit a pull request

## Development Guidelines

### Code Style

#### Node.js/TypeScript
- Use TypeScript for all new code
- Follow existing code formatting (Prettier)
- Add JSDoc comments for public APIs
- Export types from `types.ts`

#### Python
- Follow PEP 8 style guide
- Use type hints for all functions
- Format with Black: `black memorystack/`
- Lint with flake8: `flake8 memorystack/`
- Type check with mypy: `mypy memorystack/`

### Testing

- Write unit tests for all new functionality
- Maintain or improve code coverage
- Test edge cases and error conditions

#### Node.js
```bash
npm test
npm run test:coverage
```

#### Python
```bash
pytest
pytest --cov=memorystack
```

### Documentation

- Update README.md for user-facing changes
- Add docstrings/JSDoc for new public APIs
- Include code examples where helpful
- Update CHANGELOG.md following [Keep a Changelog](https://keepachangelog.com/)

### Commit Messages

Follow conventional commits format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(python): add batch memory creation
fix(nodejs): handle network timeout errors
docs: update quickstart guide
```

## Pull Request Process

1. Ensure CI passes (tests, linting, type checks)
2. Update documentation as needed
3. Add entry to CHANGELOG.md under "Unreleased"
4. Request review from maintainers
5. Address review feedback
6. Squash commits if requested

## Release Process

Releases are managed by maintainers:

1. Update version in `package.json` / `pyproject.toml`
2. Update CHANGELOG.md with release date
3. Create git tag: `git tag v1.0.x`
4. Push tag: `git push origin v1.0.x`
5. CI will publish to npm/PyPI

## Questions?

- Open a [Discussion](https://github.com/memorystack-labs/memorystack-sdk/discussions)
- Email: support@memorystack.app
- Discord: https://discord.gg/dHu5hMXd

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
