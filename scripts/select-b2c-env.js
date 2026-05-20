#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const appJsonPath = path.join(root, 'app.json');
const profileDir = path.join(root, 'config', 'b2c');
const allowedEnvs = new Set(['local', 'qa']);

const envName = process.argv[2];
const domainName = process.argv[3];

const domainProfiles = [
  {
    domain: 'musafir.com',
    entityId: '69b8f6acee280d210873034b',
    defaultNationality: 'AE',
    defaultResidency: 'AE',
  },
  {
    domain: 'in.musafir.com',
    entityId: '69fb5916e20c71a3975a976e',
    defaultNationality: 'IN',
    defaultResidency: 'IN',
  },
];

const readJson = filePath => JSON.parse(fs.readFileSync(filePath, 'utf8'));

const writeJson = (filePath, value) => {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
};

const nonEmpty = value => typeof value === 'string' && value.trim().length > 0;

const normalizeProfile = profile => ({
  baseUrl: (profile.baseUrl || profile.B2C_BASE_URL || profile.B2C_API_BASE_URL || '').trim(),
  clientId: (profile.clientId || profile.B2C_CLIENT_ID || '').trim(),
  clientSecret: (profile.clientSecret || profile.B2C_CLIENT_SECRET || '').trim(),
  language: (profile.language || profile.B2C_LANGUAGE || '').trim(),
  defaultNationality: (
    profile.defaultNationality ||
    profile.B2C_DEFAULT_NATIONALITY ||
    ''
  ).trim(),
  defaultResidency: (
    profile.defaultResidency ||
    profile.B2C_DEFAULT_RESIDENCY ||
    ''
  ).trim(),
  defaultContinent: (
    profile.defaultContinent ||
    profile.B2C_DEFAULT_CONTINENT ||
    ''
  ).trim(),
  entityId: (profile.entityId || profile.B2C_ENTITY_ID || '').trim(),
  domain: (profile.domain || profile.B2C_DOMAIN || '').trim(),
  assetBaseUrl: (
    profile.assetBaseUrl ||
    profile.B2C_ASSET_BASE_URL ||
    profile.NEXT_PUBLIC_B2C_ASSET_BASE_URL ||
    ''
  ).trim(),
  // Optional — the AI assistant (JETT.VISA.Assistant.Api) base URL. Not part of
  // ensureComplete(); the app runs fine without the assistant configured.
  assistantBaseUrl: (
    profile.assistantBaseUrl ||
    profile.ASSISTANT_API_BASE_URL ||
    profile.ASSISTANT_BASE_URL ||
    ''
  ).trim(),
});

const getDomainProfile = domain => {
  if (!nonEmpty(domain)) return null;
  const normalized = domain.trim().toLowerCase();
  return domainProfiles.find(profile => profile.domain === normalized) || null;
};

const applyDomainProfile = (profile, requestedDomain) => {
  const domainProfile = getDomainProfile(requestedDomain || profile.domain);
  if (!domainProfile) {
    if (nonEmpty(requestedDomain)) {
      throw new Error(
        `Unknown B2C domain "${requestedDomain}". Expected one of: ${domainProfiles
          .map(profile => profile.domain)
          .join(', ')}`,
      );
    }
    return profile;
  }

  return {
    ...profile,
    domain: domainProfile.domain,
    entityId: domainProfile.entityId,
    defaultNationality: domainProfile.defaultNationality,
    defaultResidency: domainProfile.defaultResidency,
  };
};

const profileFromEnv = () =>
  normalizeProfile({
    baseUrl: process.env.B2C_BASE_URL || process.env.B2C_API_BASE_URL,
    clientId: process.env.B2C_CLIENT_ID,
    clientSecret: process.env.B2C_CLIENT_SECRET,
    language: process.env.B2C_LANGUAGE,
    defaultNationality: process.env.B2C_DEFAULT_NATIONALITY,
    defaultResidency: process.env.B2C_DEFAULT_RESIDENCY,
    defaultContinent: process.env.B2C_DEFAULT_CONTINENT,
    entityId: process.env.B2C_ENTITY_ID,
    domain: process.env.B2C_DOMAIN,
    assetBaseUrl:
      process.env.B2C_ASSET_BASE_URL ||
      process.env.NEXT_PUBLIC_B2C_ASSET_BASE_URL,
    assistantBaseUrl:
      process.env.ASSISTANT_API_BASE_URL || process.env.ASSISTANT_BASE_URL,
  });

const ensureComplete = (profile, sourceLabel) => {
  const missing = [];
  if (!nonEmpty(profile.baseUrl)) missing.push('baseUrl');
  if (!nonEmpty(profile.clientId)) missing.push('clientId');
  if (!nonEmpty(profile.clientSecret)) missing.push('clientSecret');

  if (missing.length > 0) {
    throw new Error(
      `${sourceLabel} is missing: ${missing.join(', ')}. ` +
        'Provide B2C_BASE_URL/B2C_CLIENT_ID/B2C_CLIENT_SECRET or create the profile JSON from its .example file.',
    );
  }
};

const clearConfig = () => {
  const appJson = readJson(appJsonPath);
  appJson.b2cEnv = '';
  appJson.b2c = {
    baseUrl: '',
    clientId: '',
    clientSecret: '',
    language: '',
    defaultNationality: '',
    defaultResidency: '',
    defaultContinent: '',
    entityId: '',
    domain: '',
    assetBaseUrl: '',
  };
  appJson.assistant = {
    baseUrl: '',
  };
  writeJson(appJsonPath, appJson);
  console.log('Cleared app.json B2C runtime config.');
};

const loadProfile = name => {
  const envProfile = profileFromEnv();
  if (
    nonEmpty(envProfile.baseUrl) ||
    nonEmpty(envProfile.clientId) ||
    nonEmpty(envProfile.clientSecret)
  ) {
    ensureComplete(envProfile, 'B2C environment variables');
    return {
      profile: applyDomainProfile(envProfile, domainName),
      source: 'environment variables',
    };
  }

  const profilePath = path.join(profileDir, `${name}.json`);
  if (!fs.existsSync(profilePath)) {
    throw new Error(
      `Missing ${path.relative(root, profilePath)}. ` +
        `Copy ${path.relative(root, profilePath)}.example and fill in real ${name} values.`,
    );
  }

  const fileProfile = normalizeProfile(readJson(profilePath));
  ensureComplete(fileProfile, path.relative(root, profilePath));
  return {
    profile: applyDomainProfile(fileProfile, domainName),
    source: path.relative(root, profilePath),
  };
};

const selectConfig = name => {
  if (!allowedEnvs.has(name)) {
    throw new Error(`Unknown B2C env "${name}". Expected one of: ${Array.from(allowedEnvs).join(', ')}`);
  }

  const { profile, source } = loadProfile(name);
  const appJson = readJson(appJsonPath);
  // Split the assistant base URL into its own app.json block — index.js injects
  // `b2c` and `assistant` into separate globals.
  const { assistantBaseUrl, ...b2c } = profile;
  appJson.b2cEnv = name;
  appJson.b2c = b2c;
  appJson.assistant = { baseUrl: assistantBaseUrl };
  writeJson(appJsonPath, appJson);
  console.log(`Selected B2C ${name} config from ${source}.`);
  if (profile.domain) {
    console.log(
      `Commercial domain: ${profile.domain} (${profile.defaultNationality}/${profile.defaultResidency}, entity ${profile.entityId})`,
    );
  }
  console.log('app.json now contains runtime B2C values. Do not commit real secrets.');
};

try {
  if (envName === 'clear') {
    clearConfig();
  } else {
    selectConfig(envName);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
