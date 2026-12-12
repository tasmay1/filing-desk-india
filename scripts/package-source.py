#!/usr/bin/env python3
"""Package the local source tree without secrets, dependencies or build output."""
import pathlib
import subprocess
import sys
import zipfile

root = pathlib.Path(__file__).resolve().parents[1]
target = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root.parent / "filing-desk-india-source.zip"
paths = subprocess.check_output(
    ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    cwd=root,
).decode().split("\0")
target.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for relative in sorted(set(filter(None, paths))):
        path = root / relative
        if not path.is_file() or path.is_symlink() or path.resolve() == target:
            continue
        if path.name.startswith(".env") and path.name != ".env.example":
            continue
        archive.write(path, "filing-desk-india/" + relative)

with zipfile.ZipFile(target) as archive:
    if archive.testzip() is not None:
        raise RuntimeError("Source archive integrity check failed")
    names = set(archive.namelist())
    for required in ["package-lock.json", "README.md", ".env.example", "apps/web/app/page.tsx", "supabase/migrations/20261212064533_website.sql"]:
        if "filing-desk-india/" + required not in names:
            raise RuntimeError("Missing required source file: " + required)
print(f"Saved {target} with {len(names)} source files")
