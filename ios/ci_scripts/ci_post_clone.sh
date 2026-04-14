#!/bin/sh

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
IOS_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$IOS_DIR/.." && pwd)"

echo "Running Xcode Cloud post-clone setup"
echo "Repository root: $REPO_ROOT"
echo "iOS directory: $IOS_DIR"

cd "$REPO_ROOT"

echo "Installing Ruby gems from Gemfile"
bundle install

echo "Installing CocoaPods dependencies"
cd "$IOS_DIR"
bundle exec pod install

echo "Xcode Cloud post-clone setup complete"
