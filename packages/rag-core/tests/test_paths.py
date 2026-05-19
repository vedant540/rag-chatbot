from pathlib import Path

from rag_core.paths import find_repo_root


def test_find_repo_root():
    root = find_repo_root(Path(__file__).resolve())
    assert (root / "packages" / "rag-core").is_dir()
