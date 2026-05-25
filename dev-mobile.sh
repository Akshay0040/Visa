#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$APP_DIR/.." && pwd)"
API_DIR="${API_DIR:-$WORKSPACE_DIR/JETT.VISA.B2C.Api}"
ASSISTANT_DIR="${ASSISTANT_DIR:-$WORKSPACE_DIR/JETT.VISA.Assistant.Api}"

API_PORT="${API_PORT:-5039}"
ASSISTANT_PORT="${ASSISTANT_PORT:-5041}"
METRO_PORT="${METRO_PORT:-8081}"
API_HOST="${API_HOST:-127.0.0.1}"
ASSISTANT_HOST="${ASSISTANT_HOST:-127.0.0.1}"
DOMAIN="${DOMAIN:-musafir.com}"
RUN_ANDROID="${RUN_ANDROID:-1}"
START_API="${START_API:-1}"
START_ASSISTANT="${START_ASSISTANT:-1}"
START_EMULATOR="${START_EMULATOR:-1}"
AVD_NAME="${AVD_NAME:-musafir-api36}"
AVD_PACKAGE="${AVD_PACKAGE:-system-images;android-36;google_apis;arm64-v8a}"
AVD_DEVICE="${AVD_DEVICE:-pixel_9}"

# Positional arg selects the backend the mobile app talks to:
#   ./dev-mobile.sh            -> local API on this Mac -> Atlas QA (default)
#   ./dev-mobile.sh local      -> local API -> Mac localhost mongod
#   ./dev-mobile.sh hetzner    -> local API -> Hetzner mirror (slow; parity only)
#   ./dev-mobile.sh railway    -> the DEPLOYED Railway API (no local API started)
# An explicit MONGO_CONN / MONGO_DB env var still overrides the local-API DB.
DB_TARGET="${1:-qa}"

# Which mobile B2C profile to inject (config/b2c/<env>.json). 'railway' points the
# app at the deployed Railway API URL (config/b2c/qa.json) and starts no local API.
B2C_ENV="local"
if [[ "$DB_TARGET" == "railway" ]]; then
  B2C_ENV="qa"
  START_API=0
  START_ASSISTANT=0
fi

if [[ "${USE_EXISTING_BACKEND:-0}" == "1" ]]; then
  START_API=0
  START_ASSISTANT=0
fi

ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
PATH="$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$JAVA_HOME/bin:$PATH"
export ANDROID_HOME ANDROID_SDK_ROOT="$ANDROID_HOME" JAVA_HOME PATH

API_PROJECT_DIR="$API_DIR/JETT.VISA.B2C.Api"
API_PROJECT="$API_PROJECT_DIR/JETT.VISA.B2C.Api.csproj"
ASSISTANT_PROJECT="$ASSISTANT_DIR/JETT.VISA.Assistant.Api.csproj"
DB_PROFILES="$API_DIR/scripts/db-profiles.env"
APP_B2C_CONFIG="$APP_DIR/config/b2c/local.json"

if [[ "$START_API" == "1" && ! -f "$API_PROJECT" ]]; then
  echo "B2C API project not found: $API_PROJECT" >&2
  exit 1
fi

if [[ ! -d "$ANDROID_HOME" ]]; then
  echo "Android SDK not found: $ANDROID_HOME" >&2
  echo "Install it through Android Studio, or set ANDROID_HOME before running." >&2
  exit 1
fi

if [[ "$START_API" == "1" && ! -f "$DB_PROFILES" ]]; then
  echo "Missing DB profile file: $DB_PROFILES" >&2
  echo "Create it from scripts/db-profiles.env.example in the B2C API repo." >&2
  exit 1
fi

if [[ ! -f "$APP_B2C_CONFIG" ]]; then
  echo "Missing mobile B2C config: $APP_B2C_CONFIG" >&2
  exit 1
fi

port_listeners() {
  lsof -nP -tiTCP:"$1" -sTCP:LISTEN 2>/dev/null || true
}

require_port_free() {
  local port="$1"
  local label="$2"
  local pids
  pids="$(port_listeners "$port")"
  if [[ -n "$pids" ]]; then
    echo "$label port $port is already in use." >&2
    lsof -nP -iTCP:"$port" -sTCP:LISTEN >&2 || true
    exit 1
  fi
}

json_value() {
  local key="$1"
  node -e "const c=require(process.argv[1]); console.log(c[process.argv[2]] || '')" "$APP_B2C_CONFIG" "$key"
}

wait_for_http() {
  local url="$1"
  local label="$2"
  local attempts="${3:-60}"

  for _ in $(seq 1 "$attempts"); do
    if curl -fsS "$url" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done

  echo "$label did not become ready at $url" >&2
  return 1
}

wait_for_device() {
  local attempts="${1:-90}"

  for _ in $(seq 1 "$attempts"); do
    if adb devices | awk 'NR > 1 && $2 == "device" { found=1 } END { exit !found }'; then
      return 0
    fi
    sleep 1
  done

  echo "No Android device became ready." >&2
  return 1
}

kill_process_tree() {
  local pid="$1"
  local child

  while read -r child; do
    [[ -n "$child" ]] && kill_process_tree "$child"
  done < <(pgrep -P "$pid" 2>/dev/null || true)

  kill "$pid" 2>/dev/null || true
}

cleanup() {
  trap - EXIT INT TERM
  echo
  echo "Stopping mobile dev stack..."
  for pid in "${ANDROID_PID:-}" "${METRO_PID:-}" "${ASSISTANT_PID:-}" "${API_PID:-}" "${EMULATOR_PID:-}"; do
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
      kill_process_tree "$pid"
    fi
  done
  wait 2>/dev/null || true
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if [[ "$START_API" == "1" ]]; then
  require_port_free "$API_PORT" "api"
fi
require_port_free "$METRO_PORT" "metro"
if [[ "$START_ASSISTANT" == "1" ]]; then
  require_port_free "$ASSISTANT_PORT" "assistant"
fi

mkdir -p "$APP_DIR/android"
printf 'sdk.dir=%s\n' "$ANDROID_HOME" > "$APP_DIR/android/local.properties"

echo "Selecting mobile B2C '$B2C_ENV' config for $DOMAIN..."
(
  cd "$APP_DIR"
  node scripts/select-b2c-env.js "$B2C_ENV" "$DOMAIN"
)

if [[ "$START_API" == "1" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$DB_PROFILES"
  set +a

  case "$DB_TARGET" in
    hetzner|smoke)
      MONGO_CONN="${MONGO_CONN:-${SMOKE_CONN:-}}"
      MONGO_DB="${MONGO_DB:-${SMOKE_DB:-JETT_QA_Visa}}"
      DB_LABEL="Hetzner (smoke)" ;;
    local)
      MONGO_CONN="${MONGO_CONN:-${LOCAL_CONN:-}}"
      MONGO_DB="${MONGO_DB:-${LOCAL_DB:-JETT_QA_Visa}}"
      DB_LABEL="Mac localhost mongod" ;;
    qa|atlas)
      MONGO_CONN="${MONGO_CONN:-${ATLAS_CONN:-}}"
      MONGO_DB="${MONGO_DB:-${ATLAS_DB:-JETT_QA_Visa}}"
      DB_LABEL="Atlas QA" ;;
    *)
      echo "Unknown DB target '$DB_TARGET' — use: hetzner | qa | local." >&2
      exit 1 ;;
  esac
  if [[ -z "$MONGO_CONN" ]]; then
    echo "No Mongo connection string for '$DB_TARGET'. Check $DB_PROFILES (ATLAS_CONN / SMOKE_CONN / LOCAL_CONN)." >&2
    exit 1
  fi
  echo "B2C API database target: $DB_LABEL (DatabaseName=$MONGO_DB)"

  echo "Starting B2C API: http://$API_HOST:$API_PORT"
  (
    cd "$API_PROJECT_DIR"
    exec env \
      ASPNETCORE_ENVIRONMENT=Development \
      ASPNETCORE_URLS="http://$API_HOST:$API_PORT" \
      MongoDb__ConnectionString="$MONGO_CONN" \
      MongoDb__DatabaseName="$MONGO_DB" \
      JwtSettings__SecretKey="${JwtSettings__SecretKey:-local-mobile-development-jwt-secret-please-do-not-use-in-prod}" \
      dotnet run --no-launch-profile --project "$API_PROJECT"
  ) &
  API_PID=$!
else
  echo "Using existing B2C API: http://$API_HOST:$API_PORT"
fi

if [[ "$START_ASSISTANT" == "1" && -f "$ASSISTANT_PROJECT" ]]; then
  B2C_CLIENT_ID="$(json_value clientId)"
  B2C_CLIENT_SECRET="$(json_value clientSecret)"
  B2C_ENTITY_ID="$(json_value entityId)"
  B2C_DOMAIN="$(json_value domain)"

  echo "Starting assistant API: http://$ASSISTANT_HOST:$ASSISTANT_PORT"
  (
    cd "$ASSISTANT_DIR"
    if [[ -f "$ASSISTANT_DIR/config/local.env" ]]; then
      set -a
      # shellcheck disable=SC1090
      source "$ASSISTANT_DIR/config/local.env"
      set +a
    fi
    exec env \
      ASPNETCORE_ENVIRONMENT=Local \
      ASPNETCORE_URLS="http://$ASSISTANT_HOST:$ASSISTANT_PORT" \
      AI_ASSISTANT_B2C_BASE_URL="http://$API_HOST:$API_PORT" \
      AI_ASSISTANT_B2C_CLIENT_ID="$B2C_CLIENT_ID" \
      AI_ASSISTANT_B2C_CLIENT_SECRET="$B2C_CLIENT_SECRET" \
      AI_ASSISTANT_B2C_ENTITY_ID="$B2C_ENTITY_ID" \
      AI_ASSISTANT_B2C_DOMAIN="$B2C_DOMAIN" \
      dotnet run --no-launch-profile --project "$ASSISTANT_PROJECT"
  ) &
  ASSISTANT_PID=$!
elif [[ "$START_ASSISTANT" == "1" ]]; then
  echo "Assistant API project not found; continuing without assistant." >&2
fi

echo "Starting Metro: http://127.0.0.1:$METRO_PORT"
(
  cd "$APP_DIR"
  exec npm start -- --port "$METRO_PORT"
) &
METRO_PID=$!

echo
echo "Waiting for backend readiness..."
if [[ "$DB_TARGET" == "railway" ]]; then
  RAILWAY_BASE="$(cd "$APP_DIR" && node -e 'process.stdout.write((require("./app.json").b2c.baseUrl||"").replace(/\/$/,""))')"
  wait_for_http "${RAILWAY_BASE}/health" "Railway B2C API"
elif [[ "$START_API" == "1" || "${USE_EXISTING_BACKEND:-0}" == "1" ]]; then
  wait_for_http "http://$API_HOST:$API_PORT/health" "B2C API"
fi

if [[ "$START_ASSISTANT" == "1" && -n "${ASSISTANT_PID:-}" ]]; then
  wait_for_http "http://$ASSISTANT_HOST:$ASSISTANT_PORT/health" "assistant API" 45 || true
fi

if [[ "$RUN_ANDROID" == "1" ]]; then
  if ! adb devices | awk 'NR > 1 && $2 == "device" { found=1 } END { exit !found }'; then
    if [[ "$START_EMULATOR" == "1" ]]; then
      if ! emulator -list-avds | grep -qx "$AVD_NAME"; then
        if [[ ! -d "$ANDROID_HOME/system-images/android-36/google_apis/arm64-v8a" ]]; then
          echo "Missing emulator system image: $AVD_PACKAGE" >&2
          echo "Install it in Android Studio SDK Manager, then rerun this script." >&2
          exit 1
        fi

        echo "Creating Android emulator: $AVD_NAME ($AVD_DEVICE, $AVD_PACKAGE)"
        avdmanager create avd \
          --force \
          --name "$AVD_NAME" \
          --package "$AVD_PACKAGE" \
          --device "$AVD_DEVICE" >/dev/null
      fi

      echo "Starting Android emulator: $AVD_NAME"
      nohup emulator "@$AVD_NAME" >/tmp/"$AVD_NAME".log 2>&1 &
      EMULATOR_PID=$!
    fi
  fi

  wait_for_device

  echo "Installing and launching Android app..."
  (
    cd "$APP_DIR"
    exec npm run android
  ) &
  ANDROID_PID=$!
  set +e
  wait "$ANDROID_PID"
  ANDROID_STATUS=$?
  set -e
  ANDROID_PID=""
  if [[ "$ANDROID_STATUS" -ne 0 ]]; then
    exit "$ANDROID_STATUS"
  fi
fi

echo
echo "Mobile dev stack is running."
echo "B2C API: http://$API_HOST:$API_PORT/swagger"
[[ "$START_ASSISTANT" == "1" && -n "${ASSISTANT_PID:-}" ]] && echo "Assistant: http://$ASSISTANT_HOST:$ASSISTANT_PORT/health"
echo "Metro: http://127.0.0.1:$METRO_PORT"
echo "Android config reaches Mac services through 10.0.2.2."
echo "Press Ctrl+C to stop only the processes this script started."
echo

while true; do
  for pid in "${API_PID:-}" "$METRO_PID" "${ASSISTANT_PID:-}" "${EMULATOR_PID:-}"; do
    if [[ -n "$pid" ]] && ! kill -0 "$pid" 2>/dev/null; then
      wait "$pid"
      exit $?
    fi
  done
  sleep 1
done
