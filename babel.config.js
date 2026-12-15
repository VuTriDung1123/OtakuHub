const fs = require('fs');
const path = require('path');

/**
 * Loads ONLY allowlisted public OTAKUHUB_* keys from root .env at Metro/Jest transform time.
 * Never injects backend secrets or arbitrary host environment variables into the mobile bundle.
 */
function loadPublicEnv() {
  const ALLOWED_KEYS = new Set([
    'OTAKUHUB_API_BASE_URL',
    'OTAKUHUB_SOCKET_URL',
    'OTAKUHUB_JIKAN_BASE_URL',
  ]);
  const envMap = {};
  const envPath = path.resolve(__dirname, '.env');

  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) {
        continue;
      }
      const key = trimmed.slice(0, eqIdx).trim();
      if (!ALLOWED_KEYS.has(key)) {
        continue;
      }
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      envMap[key] = value;
    }
  }

  for (const key of ALLOWED_KEYS) {
    if (process.env[key]) {
      envMap[key] = process.env[key];
    }
  }
  return envMap;
}

function inlineOtakuHubEnvPlugin({ types: t }) {
  const publicEnv = loadPublicEnv();
  return {
    name: 'inline-otakuhub-public-env',
    visitor: {
      MemberExpression(p) {
        if (
          p.get('object').matchesPattern('process.env') &&
          !p.node.computed &&
          t.isIdentifier(p.node.property)
        ) {
          const key = p.node.property.name;
          if (Object.prototype.hasOwnProperty.call(publicEnv, key)) {
            p.replaceWith(t.stringLiteral(publicEnv[key]));
          }
        }
      },
    },
  };
}

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [inlineOtakuHubEnvPlugin],
};
