const { validateEmail, ls_get, ls_set } = require('../scripts/utils');

describe('utils', () => {
  test('validateEmail accepts valid emails and rejects invalid', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('invalid-email')).toBe(false);
    expect(validateEmail('')).toBe(false);
  });

  test('ls_get and ls_set read/write localStorage', () => {
    // jsdom provides localStorage in Jest environment
    ls_set('test_key', { a: 1, b: 'x' });
    const v = ls_get('test_key', null);
    expect(v).toEqual({ a: 1, b: 'x' });
  });
});
