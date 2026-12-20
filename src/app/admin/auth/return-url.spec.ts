import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('accepts paths inside /admin', () => {
    expect(safeReturnUrl('/admin')).toBe('/admin');
    expect(safeReturnUrl('/admin/news')).toBe('/admin/news');
    expect(safeReturnUrl('/admin?x=1')).toBe('/admin?x=1');
  });

  it('falls back to /admin for anything else', () => {
    for (const bad of [null, undefined, '', '/', '/about', '//evil.example', 'https://evil.example', '/adminx', '/administrator', 'admin']) {
      expect(safeReturnUrl(bad)).toBe('/admin');
    }
  });
});
