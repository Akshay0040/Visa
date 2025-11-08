#!/usr/bin/env python3

"""Local preflight checks that mimic common App Store validation failures.

This script consolidates a handful of high-signal verifications that
Xcode/App Store Connect normally performs when you upload an archive.
Hook it into build phases or scheme post-actions to fail early on the
developer machine instead of at submission time.

Checks covered today:

* App icon catalog completeness and PNG pixel dimensions
* Required Info.plist metadata (bundle identifiers, version strings, launch screen)
* Purpose strings for any declared `NS*UsageDescription` keys
* Presence and linting of the privacy manifest (PrivacyInfo.xcprivacy)

Additional logic can be layered onto this script over time (for example,
running `xcrun altool --validate-app` when API credentials are available).
"""

from __future__ import annotations

import argparse
import json
import os
import plistlib
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Sequence, Tuple


class ValidationIssue:
    def __init__(self, message: str, *, is_warning: bool = False) -> None:
        self.message = message
        self.is_warning = is_warning

    def __str__(self) -> str:  # pragma: no cover - trivial
        prefix = "warning" if self.is_warning else "error"
        return f"{prefix}: {self.message}"


PLACEHOLDER_PATTERNS = {
    "tbd",
    "todo",
    "to do",
    "replace",
    "replace me",
    "fill me",
    "write your message",
    "lorem ipsum",
    "sample text",
}


MINIMUM_PYTHON_VERSION: Tuple[int, int] = (3, 8)


def parse_args(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run local App Store validation checks")
    parser.add_argument(
        "--only",
        nargs="+",
        choices="icons info privacy".split(),
        help="Limit the validation set to the specified checks",
    )
    parser.add_argument(
        "--archive-path",
        help="Optional .xcarchive path (enables extra archive-level validations)",
    )
    parser.add_argument(
        "--verbose",
        action="store_true",
        help="Print additional debugging output",
    )
    return parser.parse_args(argv)


def should_run(check: str, only: Sequence[str] | None) -> bool:
    return not only or check in only


def get_srcroot() -> Path:
    env_srcroot = os.environ.get("SRCROOT")
    if env_srcroot:
        return Path(env_srcroot).resolve()
    # When executed outside of Xcode, try to detect the correct path
    script_dir = Path(__file__).resolve().parent
    # If script is in scripts/ at project root, look for ios/ subdirectory
    if (script_dir.parent / "ios" / "Musafir_Visa").exists():
        return script_dir.parent / "ios"
    # Otherwise, assume this file lives in ios/scripts
    return script_dir.parent


def run_sips_expected_dimensions(path: Path, expected_width: int, expected_height: int) -> ValidationIssue | None:
    if shutil.which("sips") is None:
        return ValidationIssue(
            "The `sips` tool is not available. Install the Xcode Command Line Tools to enable icon dimension validation.",
            is_warning=True,
        )

    try:
        result = subprocess.run(
            ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)],
            capture_output=True,
            text=True,
            check=True,
        )
    except subprocess.CalledProcessError as exc:
        return ValidationIssue(f"Failed to inspect {path.name} with sips: {exc}")

    width = height = None
    for line in result.stdout.splitlines():
        stripped = line.strip()
        if stripped.startswith("pixelWidth:"):
            width = int(stripped.split(":", 1)[1].strip())
        elif stripped.startswith("pixelHeight:"):
            height = int(stripped.split(":", 1)[1].strip())

    if width != expected_width or height != expected_height:
        return ValidationIssue(
            f"{path.name} has {width}x{height} pixels; expected {expected_width}x{expected_height}",
        )
    return None


def check_icons(srcroot: Path) -> List[ValidationIssue]:
    issues: List[ValidationIssue] = []
    appiconset = srcroot / "Musafir_Visa" / "Images.xcassets" / "AppIcon.appiconset"
    contents_path = appiconset / "Contents.json"

    if not appiconset.exists():
        return [ValidationIssue(f"Missing AppIcon.appiconset at {appiconset}")]
    if not contents_path.exists():
        return [ValidationIssue("Missing Contents.json inside AppIcon.appiconset")]

    with contents_path.open("r", encoding="utf-8") as fh:
        contents = json.load(fh)

    images = contents.get("images", [])
    if not images:
        issues.append(ValidationIssue("No images defined in AppIcon.appiconset/Contents.json"))

    required_combinations = {
        ("iphone", "20x20", "2x"),
        ("iphone", "20x20", "3x"),
        ("iphone", "29x29", "2x"),
        ("iphone", "29x29", "3x"),
        ("iphone", "40x40", "2x"),
        ("iphone", "40x40", "3x"),
        ("iphone", "60x60", "2x"),
        ("iphone", "60x60", "3x"),
        ("ios-marketing", "1024x1024", "1x"),
    }

    present = set()
    for image in images:
        idiom = image.get("idiom")
        size = image.get("size")
        scale = image.get("scale")
        filename = image.get("filename")

        if idiom and size and scale:
            present.add((idiom, size, scale))

        if not filename:
            issues.append(ValidationIssue(f"Missing filename for {idiom or 'unknown idiom'} {size or '?'} {scale or '?'}"))
            continue

        icon_path = appiconset / filename
        if not icon_path.exists():
            issues.append(ValidationIssue(f"Missing icon file: {filename}"))
            continue

        if icon_path.suffix.lower() != ".png":
            issues.append(ValidationIssue(f"{filename} must be a PNG file"))

        if not size or not scale:
            issues.append(ValidationIssue(f"{filename} is missing size/scale metadata in Contents.json"))
            continue

        try:
            base_width, base_height = (int(part) for part in size.split("x"))
            scale_factor = int(scale.rstrip("x"))
        except ValueError:
            issues.append(ValidationIssue(f"Invalid size/scale values for {filename}: size={size}, scale={scale}"))
            continue

        expected_width = base_width * scale_factor
        expected_height = base_height * scale_factor
        dimension_issue = run_sips_expected_dimensions(icon_path, expected_width, expected_height)
        if dimension_issue:
            issues.append(dimension_issue)

    missing = sorted(required_combinations - present)
    if missing:
        for idiom, size, scale in missing:
            issues.append(ValidationIssue(f"Missing Contents.json entry for {idiom} {size} {scale}"))

    return issues


VERSION_PATTERN = re.compile(r"^[0-9]+(\.[0-9]+){0,2}$")


def _plist_load(path: Path) -> dict:
    with path.open("rb") as fh:
        return plistlib.load(fh)


def check_info_plist(srcroot: Path) -> List[ValidationIssue]:
    issues: List[ValidationIssue] = []
    info_plist_path = srcroot / "Musafir_Visa" / "Info.plist"
    if not info_plist_path.exists():
        return [ValidationIssue(f"Missing Info.plist at {info_plist_path}")]

    lint_issue = run_plutil_lint(info_plist_path)
    if lint_issue:
        issues.append(lint_issue)

    try:
        info = _plist_load(info_plist_path)
    except Exception as exc:  # pragma: no cover - rare
        return [ValidationIssue(f"Unable to parse Info.plist: {exc}")]

    required_string_keys = (
        "CFBundleIdentifier",
        "CFBundleShortVersionString",
        "CFBundleVersion",
        "UILaunchStoryboardName",
    )

    for key in required_string_keys:
        value = info.get(key)
        if not value or (isinstance(value, str) and not value.strip()):
            issues.append(ValidationIssue(f"Info.plist missing required value for {key}"))

    display_name = _resolve_plist_value(info.get("CFBundleDisplayName"))
    if display_name and len(display_name) > 30:
        issues.append(ValidationIssue("CFBundleDisplayName should be 30 characters or fewer"))

    short_version = _resolve_plist_value(info.get("CFBundleShortVersionString"))
    bundle_version = _resolve_plist_value(info.get("CFBundleVersion"))

    if short_version and not VERSION_PATTERN.match(short_version):
        issues.append(ValidationIssue("CFBundleShortVersionString must follow semantic versioning (e.g. 1.2.3)"))

    if bundle_version and not VERSION_PATTERN.match(bundle_version):
        issues.append(ValidationIssue("CFBundleVersion must be a numeric dot-separated string (e.g. 8 or 1.2.3)"))

    bundle_identifier = os.environ.get("PRODUCT_BUNDLE_IDENTIFIER") or _resolve_plist_value(info.get("CFBundleIdentifier"))
    if bundle_identifier and bundle_identifier.startswith("org.reactjs.native.example"):
        issues.append(ValidationIssue("PRODUCT_BUNDLE_IDENTIFIER is still using the React Native default"))

    usage_keys = [key for key in info if key.startswith("NS") and key.endswith("UsageDescription")]
    for key in usage_keys:
        value = _resolve_plist_value(info.get(key)) or ""
        if not str(value).strip():
            issues.append(ValidationIssue(f"{key} must contain a user-facing string describing why the permission is needed"))
        elif _looks_like_placeholder(value):
            issues.append(ValidationIssue(f"{key} contains placeholder text; replace it with a real user-facing explanation"))

    encryption_setting = info.get("ITSAppUsesNonExemptEncryption")
    if encryption_setting is None:
        issues.append(ValidationIssue("ITSAppUsesNonExemptEncryption must be explicitly set to true or false"))
    elif not isinstance(encryption_setting, (bool, str)):
        issues.append(ValidationIssue("ITSAppUsesNonExemptEncryption must be a boolean value"))

    if info.get("LSRequiresIPhoneOS") is not True:
        issues.append(ValidationIssue("LSRequiresIPhoneOS must be true for iOS apps"))

    device_capabilities = info.get("UIRequiredDeviceCapabilities")
    if isinstance(device_capabilities, list):
        if "arm64" not in device_capabilities:
            issues.append(ValidationIssue("UIRequiredDeviceCapabilities must include 'arm64'"))
    elif device_capabilities is not None:
        issues.append(ValidationIssue("UIRequiredDeviceCapabilities should be an array of required capability strings"))

    issues.extend(_validate_launch_storyboard(srcroot, info))

    return issues


def _resolve_plist_value(value) -> str | None:
    if isinstance(value, str):
        if value.startswith("$(") and value.endswith(")"):
            env_key = value[2:-1]
            return os.environ.get(env_key)
        return value
    return None


def _looks_like_placeholder(text: str) -> bool:
    normalized = text.strip().lower()
    return normalized in PLACEHOLDER_PATTERNS


def run_plutil_lint(path: Path) -> ValidationIssue | None:
    if shutil.which("plutil") is None:
        return ValidationIssue("plutil not found; skipping plist linting", is_warning=True)

    try:
        subprocess.run(["plutil", "-lint", str(path)], check=True, capture_output=True)
    except subprocess.CalledProcessError as exc:
        stderr = exc.stderr.decode().strip() if exc.stderr else str(exc)
        return ValidationIssue(f"plutil reported an error for {path}: {stderr}")
    return None


def check_privacy_manifest(srcroot: Path) -> List[ValidationIssue]:
    issues: List[ValidationIssue] = []
    manifest_path = srcroot / "Musafir_Visa" / "PrivacyInfo.xcprivacy"
    if not manifest_path.exists():
        issues.append(ValidationIssue("Missing PrivacyInfo.xcprivacy (required for SDK privacy updates in iOS 17+)"))
        return issues

    lint_issue = run_plutil_lint(manifest_path)
    if lint_issue:
        issues.append(lint_issue)

    try:
        manifest = _plist_load(manifest_path)
    except Exception as exc:  # pragma: no cover - rare
        issues.append(ValidationIssue(f"Unable to parse PrivacyInfo.xcprivacy: {exc}"))
        return issues

    accessed_api_types = manifest.get("NSPrivacyAccessedAPITypes")
    if not accessed_api_types:
        issues.append(ValidationIssue("PrivacyInfo.xcprivacy must declare NSPrivacyAccessedAPITypes (empty array found)"))
    else:
        for entry in accessed_api_types:
            if not isinstance(entry, dict):
                issues.append(ValidationIssue("NSPrivacyAccessedAPITypes entries must be dictionaries"))
                continue
            api_type = entry.get("NSPrivacyAccessedAPIType")
            reasons = entry.get("NSPrivacyAccessedAPITypeReasons")
            if not api_type:
                issues.append(ValidationIssue("NSPrivacyAccessedAPITypes entry is missing NSPrivacyAccessedAPIType"))
            if not reasons:
                issues.append(ValidationIssue(f"NSPrivacyAccessedAPITypeReasons missing for {api_type or 'an accessed API'}"))
            elif not all(isinstance(reason, str) and len(reason) == 6 for reason in reasons):
                issues.append(ValidationIssue(f"Invalid NSPrivacyAccessedAPITypeReasons for {api_type}"))

    tracking_value = manifest.get("NSPrivacyTracking")
    if tracking_value is None:
        issues.append(ValidationIssue("NSPrivacyTracking must be explicitly set (true or false) in PrivacyInfo.xcprivacy"))
    elif not isinstance(tracking_value, bool):
        issues.append(ValidationIssue("NSPrivacyTracking must be a boolean value"))

    return issues


def _validate_launch_storyboard(srcroot: Path, info: Dict) -> List[ValidationIssue]:
    issues: List[ValidationIssue] = []
    storyboard_name = _resolve_plist_value(info.get("UILaunchStoryboardName"))
    if not storyboard_name:
        return issues

    candidates = [
        srcroot / "Musafir_Visa" / f"{storyboard_name}.storyboard",
        srcroot / "Musafir_Visa" / f"{storyboard_name}.storyboardc",
    ]

    if not any(path.exists() for path in candidates):
        issues.append(ValidationIssue(f"Launch storyboard '{storyboard_name}' referenced in Info.plist was not found"))

    return issues


def main(argv: Sequence[str]) -> int:
    args = parse_args(argv)
    srcroot = get_srcroot()

    checks_to_run = args.only
    issues: List[ValidationIssue] = []

    if sys.version_info < MINIMUM_PYTHON_VERSION:
        issues.append(
            ValidationIssue(
                f"python3 version {sys.version_info.major}.{sys.version_info.minor} detected. "
                f"Upgrade to >= {MINIMUM_PYTHON_VERSION[0]}.{MINIMUM_PYTHON_VERSION[1]} to ensure full validation accuracy."
            )
        )

    if args.verbose:
        print(f"SRCROOT resolved to: {srcroot}")

    if should_run("icons", checks_to_run):
        issues.extend(check_icons(srcroot))

    if should_run("info", checks_to_run):
        issues.extend(check_info_plist(srcroot))

    if should_run("privacy", checks_to_run):
        issues.extend(check_privacy_manifest(srcroot))

    errors = [issue for issue in issues if not issue.is_warning]
    warnings = [issue for issue in issues if issue.is_warning]

    for issue in issues:
        print(issue)

    if errors:
        print("\nApp Store validation checks failed.")
        return 1

    if warnings:
        print("\nApp Store validation checks passed with warnings.")
    else:
        print("App Store validation checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

