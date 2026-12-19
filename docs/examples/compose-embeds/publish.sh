#!/bin/sh
set -eu

project_dir=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
dist="$project_dir/build/tasks/_web_buildWasmJsAppWasmJsRelease"
dest="$project_dir/../../../assets/compose-embeds"

kotlin build --project-dir="$project_dir" -m web -v release
test -f "$dist/index.html"
mkdir -p "$dest"
cp -R "$dist/." "$dest/"
