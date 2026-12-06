"""Build the toolkit ZIP and a manifest of the archived files."""

import argparse
import hashlib
import json
import stat
import subprocess
from pathlib import Path
from zipfile import ZipFile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision", help="Git commit, branch or tag to archive")
    parser.add_argument("output", type=Path, help="new directory for the release assets")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    commit = subprocess.check_output(
        ["git", "rev-parse", "--verify", "--end-of-options", f"{args.revision}^{{commit}}"],
        cwd=root,
        text=True,
    ).strip()

    output = args.output.resolve()
    output.mkdir(parents=True)
    archive_path = output / "project-toolkit.zip"
    subprocess.run(
        ["git", "archive", "--format=zip", f"--output={archive_path}", commit],
        cwd=root,
        check=True,
    )

    files = {}
    with ZipFile(archive_path) as archive:
        for entry in archive.infolist():
            if entry.is_dir():
                continue
            if stat.S_ISLNK(entry.external_attr >> 16):
                raise ValueError(f"Symbolic link in release archive: {entry.filename}")
            if entry.filename in files:
                raise ValueError(f"Duplicate path in release archive: {entry.filename}")
            digest = hashlib.sha256()
            with archive.open(entry) as content:
                for chunk in iter(lambda: content.read(65536), b""):
                    digest.update(chunk)
            files[entry.filename] = digest.hexdigest()

    manifest = {"schemaVersion": 1, "commit": commit, "files": files}
    (output / "project-toolkit-files.json").write_text(
        json.dumps(manifest, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
