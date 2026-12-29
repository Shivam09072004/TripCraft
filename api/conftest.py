import os
os.environ.setdefault("OPENAI_API_KEY", "test-key")
os.environ.setdefault("GOOGLE_MAPS_SERVER_KEY", "test-key")
os.environ.setdefault("RATE_LIMIT_PER_MIN", "10")

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import pytest

@pytest.fixture(autouse=True)
def reset_rate_buckets():
    import index
    index._rate_buckets.clear()
    yield
    index._rate_buckets.clear()
