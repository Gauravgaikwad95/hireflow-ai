import { describe, it, expect, beforeEach } from 'vitest';
import { generateAccessToken, generateRefreshToken, verifyAccessToken, generateTokenPair, hashToken, compareTokenHash } from '../../src/services/token.service.js';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_minimum_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_minimum_32_characters_long';
process.env.JWT_ACCESS_EXPIRES = '15m';
process.env.JWT_REFRESH_EXPIRES = '7d';

describe('Token Service', () => {
  const payload = { userId: '64abc123', role: 'recruiter', companyId: '64def456' };

  it('generates a valid access token', () => {
    const token = generateAccessToken(payload);
    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('verifies a valid access token', () => {
    const token = generateAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.role).toBe(payload.role);
  });

  it('throws on invalid access token', () => {
    expect(() => verifyAccessToken('invalid.token.here')).toThrow();
  });

  it('generates a token pair', () => {
    const { accessToken, refreshToken } = generateTokenPair(payload);
    expect(accessToken).toBeTruthy();
    expect(refreshToken).toBeTruthy();
    expect(accessToken).not.toBe(refreshToken);
  });

  it('hashes and compares token correctly', async () => {
    const token = 'my_secret_token';
    const hash = await hashToken(token);
    const match = await compareTokenHash(token, hash);
    expect(match).toBe(true);
  });

  it('rejects wrong token on compare', async () => {
    const hash = await hashToken('correct_token');
    const match = await compareTokenHash('wrong_token', hash);
    expect(match).toBe(false);
  });
});
