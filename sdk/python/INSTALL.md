# Installation Guide - MemoryStack Python SDK

## Quick Install

### Option 1: Install from source (Development)

```bash
cd memorystack/sdk/python
pip install -e .
```

This installs the SDK in "editable" mode, so changes to the code are immediately reflected.

### Option 2: Install with dependencies

```bash
cd memorystack/sdk/python
pip install -e ".[dev]"  # Install with development dependencies
pip install -e ".[examples]"  # Install with example dependencies
```

### Option 3: Install from requirements.txt

```bash
cd memorystack/sdk/python
pip install -r requirements.txt
pip install -e .
```

## Verify Installation

```python
python -c "from memory_os import MemoryOSClient; print('✅ SDK installed successfully!')"
```

## Running Examples

After installation, you can run examples:

```bash
# From project root
python memorystack/sdk/python/examples/gemini_multiagent.py

# Or from SDK directory
cd memorystack/sdk/python
python examples/gemini_multiagent.py
```

## Dependencies

### Core (Required)
- `requests>=2.31.0` - HTTP client

### Examples (Optional)
- `python-dotenv>=1.0.0` - Environment variable loading
- `google-generativeai>=0.3.0` - Gemini AI integration
- `crewai>=0.1.0` - CrewAI framework integration
- `langchain>=0.1.0` - LangChain integration

## Troubleshooting

### ModuleNotFoundError: No module named 'memory_os'

**Solution:** Install the SDK first:
```bash
cd memorystack/sdk/python
pip install -e .
```

### Import errors in examples

**Solution:** Install example dependencies:
```bash
pip install python-dotenv google-generativeai
```

### Permission errors on Windows

**Solution:** Run as administrator or use:
```bash
pip install --user -e .
```

## Uninstall

```bash
pip uninstall memorystack
```

## Development Setup

For contributing to the SDK:

```bash
cd memorystack/sdk/python

# Install in editable mode with dev dependencies
pip install -e ".[dev]"

# Run tests
pytest

# Format code
black memory_os/

# Type checking
mypy memory_os/
```

## Environment Variables

Create a `.env` file in your project root:

```env
MEMORYSTACK_API_KEY=ms_your_key_here
GEMINI_API_KEY=your_gemini_key
```

Or set them in your shell:

```bash
# Linux/Mac
export MEMORYSTACK_API_KEY=ms_your_key_here

# Windows PowerShell
$env:MEMORYSTACK_API_KEY="ms_your_key_here"

# Windows CMD
set MEMORYSTACK_API_KEY=ms_your_key_here
```

## Next Steps

- Read the [README](./README.md) for usage examples
- Check out [examples/](./examples/) for more code samples
- Visit [memorystack.app/docs](https://memorystack.app/docs) for full documentation

