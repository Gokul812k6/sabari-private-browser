import { describe, expect, it } from 'vitest';
import {
  checkNavigation,
  isAllowedPermission,
  isTrustedAppUrl,
  normalizeTypedAddress,
  safeDownloadName,
  sanitizeUrl,
} from '../electron/security';

const typed = { typed: true, devOrigins: [] };
const page = { typed: false, devOrigins: [] };

describe('checkNavigation', () => {
  it('allows the official site and its subdomains', () => {
    expect(checkNavigation('https://sabarimalaonline.org/', typed)).toEqual({ allow: true, kind: 'official' });
    expect(checkNavigation('https://www.sabarimalaonline.org/login', typed).allow).toBe(true);
  });

  it('rejects look-alike hosts when typed', () => {
    expect(checkNavigation('https://sabarimalaonline.org.evil.com/', typed).allow).toBe(false);
    expect(checkNavigation('https://evilsabarimalaonline.org/', typed).allow).toBe(false);
  });

  it('blocks http, credentials and garbage', () => {
    expect(checkNavigation('http://sabarimalaonline.org/', typed)).toEqual({ allow: false, kind: 'insecure' });
    expect(checkNavigation('https://u:p@sabarimalaonline.org/', typed)).toEqual({ allow: false, kind: 'invalid' });
    expect(checkNavigation('not a url', typed)).toEqual({ allow: false, kind: 'invalid' });
    expect(checkNavigation('javascript:alert(1)', page).allow).toBe(false);
  });

  it('allows payment gateways and page-initiated HTTPS redirects', () => {
    expect(checkNavigation('https://pgi.billdesk.com/pay', typed)).toEqual({ allow: true, kind: 'payment' });
    expect(checkNavigation('https://acs.somebank.co.in/3ds', typed).allow).toBe(false);
    expect(checkNavigation('https://acs.somebank.co.in/3ds', page)).toEqual({ allow: true, kind: 'other-https' });
  });

  it('allows configured dev origins only', () => {
    const dev = { typed: true, devOrigins: ['http://127.0.0.1:4010'] };
    expect(checkNavigation('http://127.0.0.1:4010/login', dev)).toEqual({ allow: true, kind: 'dev' });
    expect(checkNavigation('http://127.0.0.1:9999/', dev).allow).toBe(false);
  });

  it('normalizes typed addresses', () => {
    expect(normalizeTypedAddress(' sabarimalaonline.org/login ')).toBe('https://sabarimalaonline.org/login');
    expect(normalizeTypedAddress('http://x.org')).toBe('http://x.org');
  });
});

describe('sanitizeUrl', () => {
  it('drops queries, fragments and ID-like segments', () => {
    expect(sanitizeUrl('https://sabarimalaonline.org/booking/123456/view?token=abc#x')).toEqual({
      host: 'sabarimalaonline.org',
      path: '/booking/:id/view?…',
    });
    expect(sanitizeUrl('https://a.org/user/me@mail.com').path).toBe('/user/:id');
    expect(sanitizeUrl('nope')).toEqual({ host: 'invalid', path: '' });
  });
});

describe('safeDownloadName', () => {
  it('strips paths and unsafe characters', () => {
    expect(safeDownloadName('..\\..\\Windows\\ticket.pdf')).toBe('ticket.pdf');
    expect(safeDownloadName('a<b>:c.pdf')).toBe('a_b__c.pdf');
    expect(safeDownloadName('con.pdf')).toBe('_con.pdf');
    expect(safeDownloadName('')).toBe('download');
  });

  it('blocks executable types', () => {
    expect(safeDownloadName('ticket.exe')).toBeNull();
    expect(safeDownloadName('ticket.pdf.JS')).toBeNull();
  });
});

describe('app trust and permissions', () => {
  it('trusts only the app document', () => {
    expect(isTrustedAppUrl('http://localhost:5173/#x', 'http://localhost:5173/')).toBe(true);
    expect(isTrustedAppUrl('https://sabarimalaonline.org/', 'http://localhost:5173/')).toBe(false);
    expect(isTrustedAppUrl('file:///app/dist/index.html', 'file:///app/dist/index.html')).toBe(true);
    expect(isTrustedAppUrl('file:///other.html', 'file:///app/dist/index.html')).toBe(false);
  });

  it('denies sensitive permissions', () => {
    expect(isAllowedPermission('fullscreen')).toBe(true);
    for (const p of ['geolocation', 'media', 'notifications', 'clipboard-read']) expect(isAllowedPermission(p)).toBe(false);
  });
});
