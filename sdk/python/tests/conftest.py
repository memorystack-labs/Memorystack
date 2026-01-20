"""
Pytest configuration and fixtures
"""

import pytest
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

@pytest.fixture(scope="session")
def api_key():
    """Get API key from environment or use test key"""
    import os
    return os.getenv("MEMORYSTACK_API_KEY", "test-api-key")

@pytest.fixture(scope="session")
def base_url():
    """Get base URL from environment or use test URL"""
    import os
    return os.getenv("MEMORY_OS_BASE_URL", "https://api.test.com/api/v1")





