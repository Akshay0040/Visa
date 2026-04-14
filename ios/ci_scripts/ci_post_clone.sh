#!/bin/sh

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
IOS_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$IOS_DIR/.." && pwd)"

echo "Running Xcode Cloud post-clone setup"
echo "Repository root: $REPO_ROOT"
echo "iOS directory: $IOS_DIR"

cd "$REPO_ROOT"

if [ -f Gemfile.lock ]; then
  BUNDLER_VERSION="$(awk '/^BUNDLED WITH$/ {getline; getline; gsub(/^ +| +$/, "", $0); print $0; exit}' Gemfile.lock)"
  if [ -n "${BUNDLER_VERSION:-}" ]; then
    echo "Installing Bundler $BUNDLER_VERSION"
    gem install bundler -v "$BUNDLER_VERSION"
    BUNDLE_CMD="bundle _${BUNDLER_VERSION}_"
  else
    BUNDLE_CMD="bundle"
  fi
else
  BUNDLE_CMD="bundle"
fi

echo "Installing Ruby gems from Gemfile"
$BUNDLE_CMD install

echo "Installing CocoaPods dependencies"
cd "$IOS_DIR"
$BUNDLE_CMD exec pod install

echo "Xcode Cloud post-clone setup complete"
