import os
import sys
from pathlib import Path

import pytest

API_DIR = Path(__file__).resolve().parents[1]
REPO = API_DIR.parents[1]
sys.path.insert(0, str(API_DIR))

os.environ["TTS_PROVIDER"] = "mock"
os.environ["SEEDS_DIR"] = str(REPO / "data" / "seeds")


@pytest.fixture()
def client():
    from fastapi.testclient import TestClient

    from src.main import create_app

    return TestClient(create_app())
