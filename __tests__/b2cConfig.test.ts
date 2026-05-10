import { resolveB2CConfig } from '../src/services/b2cConfig';

describe('resolveB2CConfig', () => {
  it('normalizes app/bootstrap config and supports app.json key names', () => {
    const config = resolveB2CConfig({
      runtime: {
        baseUrl: 'https://b2c.example.com/api',
        clientId: 'app-client',
        clientSecret: 'app-secret',
      },
    });

    expect(config).toEqual({
      baseUrl: 'https://b2c.example.com/api/',
      clientId: 'app-client',
      clientSecret: 'app-secret',
    });
  });

  it('prefers runtime config over env and white-label config', () => {
    const config = resolveB2CConfig({
      runtime: {
        B2C_BASE_URL: 'https://runtime.example.com/api',
        B2C_CLIENT_ID: 'runtime-client',
        B2C_CLIENT_SECRET: 'runtime-secret',
      },
      env: {
        B2C_BASE_URL: 'https://env.example.com/api',
        B2C_CLIENT_ID: 'env-client',
        B2C_CLIENT_SECRET: 'env-secret',
      },
      whiteLabel: {
        baseUrl: 'https://white-label.example.com/api',
        clientId: 'white-label-client',
        clientSecret: 'white-label-secret',
      },
    });

    expect(config.baseUrl).toBe('https://runtime.example.com/api/');
    expect(config.clientId).toBe('runtime-client');
    expect(config.clientSecret).toBe('runtime-secret');
  });

  it('supports env aliases used by CI secrets', () => {
    const config = resolveB2CConfig({
      env: {
        B2C_API_BASE_URL: 'https://env.example.com/api/',
        B2C_CLIENT_ID: 'env-client',
        B2C_CLIENT_SECRET: 'env-secret',
      },
    });

    expect(config).toEqual({
      baseUrl: 'https://env.example.com/api/',
      clientId: 'env-client',
      clientSecret: 'env-secret',
    });
  });

  it('uses app config after env but before white-label config', () => {
    const config = resolveB2CConfig({
      env: {
        B2C_CLIENT_ID: 'env-client',
      },
      app: {
        baseUrl: 'https://app-json.example.com/api',
        clientId: 'app-client',
        clientSecret: 'app-secret',
      },
      whiteLabel: {
        baseUrl: 'https://white-label.example.com/api',
        clientId: 'white-label-client',
        clientSecret: 'white-label-secret',
      },
    });

    expect(config).toEqual({
      baseUrl: 'https://app-json.example.com/api/',
      clientId: 'env-client',
      clientSecret: 'app-secret',
    });
  });
});
