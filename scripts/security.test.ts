import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { checkPassword, createSessionToken, verifySessionToken, isPanelSegment } from '../lib/admin-auth';
import { publicDonations } from '../lib/db';
import { sanitizeHref } from '../lib/url-safety';

test('admin access requires configured credentials and a signed session', () => {
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_SESSION_SECRET;
  delete process.env.ADMIN_PANEL_PATH;
  assert.equal(checkPassword(''), false);
  assert.equal(isPanelSegment('admin'), false);
  process.env.ADMIN_PASSWORD = randomUUID();
  process.env.ADMIN_SESSION_SECRET = randomUUID();
  process.env.ADMIN_PANEL_PATH = 'test-panel';
  assert.ok(isPanelSegment('test-panel'));
  assert.ok(checkPassword(process.env.ADMIN_PASSWORD));
  const session = createSessionToken();
  assert.ok(verifySessionToken(session));
  process.env.ADMIN_SESSION_SECRET = randomUUID();
  assert.equal(verifySessionToken(session), false);
});

test('only public fields from approved donations leave the server', () => {
  const row = { id: 'sample', name: 'Test', amount: 10, date: 'today', platform: 'test',
    email: 'private', utr: 'private', whatsapp: 'private', screenshot: 'private', message: 'private' };
  const result = publicDonations([row, { ...row, status: 'approved' }]);
  assert.equal(result.length, 1);
  assert.ok(!JSON.stringify(result).includes('private'));
});

test('local navigation remains relative', () => {
  assert.equal(sanitizeHref('/support'), '/support');
  assert.equal(sanitizeHref('//example.org'), '');
});
