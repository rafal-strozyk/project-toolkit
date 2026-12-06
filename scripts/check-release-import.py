"""Exercise the release builder and both import modes on the current tracked files.

Run with Python 3 and pass the project-compatible Node executable as argv[1].
Only the isolated temporary repository receives a commit. No network is used.
"""

import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
NODE = sys.argv[1] if len(sys.argv) > 1 else "node"
RESULTS = []


def run(*args, cwd=ROOT):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True, encoding="utf-8")


def checked(*args, cwd=ROOT):
    result = run(*args, cwd=cwd)
    if result.returncode:
        raise RuntimeError(result.stdout + result.stderr)
    return result.stdout.strip()


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def main():
    with tempfile.TemporaryDirectory(prefix="toolkit-release-check-") as temporary:
        work = Path(temporary)
        checkout = work / "checkout"
        checkout.mkdir()
        tracked = checked("git", "ls-files", "-z").split("\0")
        # Exercise export-ignore even before this new driver is tracked in ROOT.
        driver = "scripts/check-release-import.py"
        if driver not in tracked:
            tracked.append(driver)
        for name in filter(None, tracked):
            source = ROOT / name
            if source.is_file():
                target = checkout / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)
        checked("git", "init", "--quiet", str(checkout))
        checked("git", "add", ".", cwd=checkout)
        checked("git", "-c", "user.name=Toolkit validation",
                "-c", "user.email=validation@example.invalid",
                "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false",
                "commit", "--quiet", "-m", "Temporary validation snapshot", cwd=checkout)
        commit = checked("git", "rev-parse", "HEAD", cwd=checkout)
        assets = work / "assets"
        checked(sys.executable, str(checkout / "scripts/build-release.py"),
                commit, str(assets))
        archive = assets / "project-toolkit.zip"
        manifest_path = assets / "project-toolkit-files.json"
        release_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        for name in release_manifest["files"]:
            if name in {"AGENTS.md", "RELEASE-GUIDE.md", "DEVELOPMENT-PROPOSALS.md", driver}:
                raise AssertionError(f"Maintenance-only file in release: {name}")
        for name in ["README.md", "ADOPTION-GUIDE.md", "LICENSE", "catalog.json",
                     "scripts/verify-import.mjs", "scripts/markdown-links.mjs",
                     "scripts/validate-skills.mjs", "upstream/manifest.json"]:
            if name not in release_manifest["files"]:
                raise AssertionError(f"Required release file missing: {name}")
        RESULTS.append("archive: maintenance exclusions and required files")
        expected_digest = digest(archive)
        if expected_digest != digest(archive):
            raise AssertionError("Correct ZIP digest mismatch")
        RESULTS.append("zip: correct digest")
        changed_zip = work / "changed.zip"
        shutil.copyfile(archive, changed_zip)
        with changed_zip.open("ab") as stream:
            stream.write(b"tampered")
        if expected_digest == digest(changed_zip):
            raise AssertionError("Modified ZIP digest was accepted")
        RESULTS.append("zip: modified archive detected")
        source = work / "unpacked"
        with ZipFile(archive) as zipped:
            zipped.extractall(source)
        verifier = checkout / "scripts/verify-import.mjs"

        def verify(label, status=0, message=None, recipient=None, git=False):
            args = [NODE, str(verifier),
                    str(recipient / "toolkit-import.json") if recipient else "--verify-source",
                    str(checkout if git else source)]
            if not git:
                args.extend(["--release-manifest", str(manifest_path)])
            result = run(*args)
            output = result.stdout + result.stderr
            if result.returncode != status or (message and message not in output):
                raise AssertionError(f"{label}: {result.returncode}\n{output}")
            RESULTS.append(label)
            print(f"PASS {label}", flush=True)
            return output

        verify("source: complete release")
        checked(NODE, str(source / "scripts/validate-skills.mjs"))
        RESULTS.append("source: toolkit validator on extracted release")
        for label, name, content, message in [
            ("modified skill", "skills/axios/SKILL.md", b"changed", "Modified release file"),
            ("missing reference", "skills/axios/references/request-tracking.md", None, "Missing release file"),
            ("extra hidden file", ".unexpected", b"extra", "Extra release file"),
            ("corrupt catalog", "catalog.json", b"invalid JSON", "Modified release file"),
        ]:
            target = source / name
            original = target.read_bytes() if target.exists() else None
            if content is None:
                target.unlink()
            else:
                target.write_bytes(content)
            verify(f"source: {label}", 1, message)
            if original is None:
                target.unlink()
            else:
                target.write_bytes(original)

        recipient = work / "recipient"
        recipient.mkdir()
        checked("git", "init", "--quiet", str(recipient))
        manifest = json.loads((source / "templates/toolkit-import.example.json").read_text(encoding="utf-8"))
        manifest["source"]["commit"] = commit
        for material in manifest["materials"]:
            original = source / material["source"]
            target = recipient / material["destination"]
            target.parent.mkdir(parents=True, exist_ok=True)
            if original.is_dir():
                shutil.copytree(original, target)
            else:
                shutil.copyfile(original, target)
        shutil.copyfile(source / "LICENSE", recipient / "LICENSE")
        manifest["materials"].append({"source": "LICENSE", "destination": "LICENSE", "mode": "copy"})
        adaptation = recipient / "eslint.config.js"
        adaptation.write_bytes(adaptation.read_bytes() + b"\n// Local override\n")
        manifest["materials"][-2]["checks"] = [
            "node -e \"require('node:fs').writeFileSync('unexpected-execution', 'ran')\""
        ]
        import_path = recipient / "toolkit-import.json"
        import_path.write_text(json.dumps(manifest), encoding="utf-8")

        def both(label, status=0, message=None):
            outputs = [verify(f"{mode}: {label}", status, message, recipient, mode == "git")
                       for mode in ["release", "git"]]
            if status == 0:
                for output in outputs:
                    if "REVIEW eslint.config.js" not in output or "+// Local override" not in output:
                        raise AssertionError("Missing adaptation review")
            if (recipient / "unexpected-execution").exists():
                raise AssertionError("Verifier executed a declared check")

        both("valid import and adaptation")
        for label, name, content, message in [
            ("modified copy", "skills/axios/SKILL.md", b"changed", "Modified copy"),
            ("missing reference", "skills/axios/references/request-tracking.md", None, "Missing file"),
            ("extra file", "skills/axios/EXTRA.md", b"extra", "Extra file in copy"),
            ("missing license", "upstream/antfu/pnpm/LICENSE.md", None, "Missing file"),
        ]:
            target = recipient / name
            original = target.read_bytes() if target.exists() else None
            if content is None:
                target.unlink()
            else:
                target.write_bytes(content)
            both(label, 1, message)
            if original is None:
                target.unlink()
            else:
                target.write_bytes(original)

        original_materials = list(manifest["materials"])
        manifest["materials"] = [item for item in original_materials if item["source"] != "skills/api-contracts"]
        import_path.write_text(json.dumps(manifest), encoding="utf-8")
        both("missing dependency mapping", 1, "Missing complete copy mapping")
        manifest["materials"] = original_materials
        dependency = manifest["materials"][0]
        dependency["destination"] = "skills/contract-copy"
        (recipient / "skills/api-contracts").rename(recipient / dependency["destination"])
        import_path.write_text(json.dumps(manifest), encoding="utf-8")
        both("broken relative link", 1, "Broken copied link")
        (recipient / dependency["destination"]).rename(recipient / "skills/api-contracts")
        dependency["destination"] = "skills/api-contracts"
        import_path.write_text(json.dumps(manifest), encoding="utf-8")

        manifest["source"]["commit"] = "0" * 40
        import_path.write_text(json.dumps(manifest), encoding="utf-8")
        verify("release: mismatched commit", 1, "Release commit does not match", recipient)
        for label, files in [
            ("unsafe path", {"../outside": "a" * 64}),
            ("invalid hash", {"catalog.json": "invalid"}),
            ("invalid files shape", []),
        ]:
            modified = {**release_manifest, "files": files}
            manifest_path.write_text(json.dumps(modified), encoding="utf-8")
            verify(f"manifest: {label}", 1, "Invalid release manifest")
        manifest_path.write_text(json.dumps(release_manifest), encoding="utf-8")
        result = {
            "node": checked(NODE, "--version"),
            "python": sys.version.split()[0],
            "sourceCommit": checked("git", "rev-parse", "HEAD"),
            "temporaryCommit": commit,
            "archiveSha256": expected_digest,
            "releaseFiles": len(release_manifest["files"]),
            "checks": RESULTS,
        }
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
