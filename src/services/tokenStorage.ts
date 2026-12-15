import * as Keychain from 'react-native-keychain';

const SERVICE_NAME = 'com.otakuhub.auth.tokens';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export async function saveTokens(tokens: StoredTokens): Promise<void> {
  await Keychain.setGenericPassword(
    'otakuhub-session',
    JSON.stringify(tokens),
    {
      service: SERVICE_NAME,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    },
  );
}

export async function getStoredTokens(): Promise<StoredTokens | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: SERVICE_NAME,
    });
    if (!credentials) {
      return null;
    }
    const parsed = JSON.parse(credentials.password) as Partial<StoredTokens>;
    if (
      typeof parsed.accessToken === 'string' &&
      typeof parsed.refreshToken === 'string'
    ) {
      return {
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearStoredTokens(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: SERVICE_NAME });
  } catch {
    // Ignore reset errors if keychain entry does not exist
  }
}
