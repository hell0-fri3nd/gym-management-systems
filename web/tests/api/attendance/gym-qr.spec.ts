import { expect, test } from '@playwright/test';

import { getToken, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { readGymQr, startDisplay, withDisplay } from './gym-qr';
import { registerMember, toGuest } from './people';
import { findOnlyVisitOf, sendForm } from './phone';
import { undoOpenVisits } from './visits';

const HOUR_MS = 3_600_000;

test.afterEach(undoOpenVisits);

(['staff', 'admin'] as const).forEach((role) => {
  test(`${role} starts a screen that lasts 18 hours`, async () => {
    const { expires_at: expiresAt } = await startDisplay(role);
    const hours = (Date.parse(expiresAt) - Date.now()) / HOUR_MS;

    expect(hours).toBeGreaterThan(17.9);
    expect(hours).toBeLessThan(18.1);
  });
});

test('the code changes on a 2-minute mark and is the same on every screen until then', async () => {
  const [first, second] = [await readGymQr(), await readGymQr()];

  expect(Date.parse(first.changes_at) % 120_000).toBe(0);
  if (first.changes_at === second.changes_at) expect(second.code).toBe(first.code);
});

test('only a screen token reads the code, and it opens nothing else', async () => {
  const { display_token: token } = await startDisplay('staff');

  expectInvalid(await send('nobody', 'GET', '/gym-qr'), 'X-Display-Token');
  for (const wrong of ['wrong', `${token}x`, await getToken('staff')]) {
    expectError(await send('nobody', 'GET', '/gym-qr', { headers: withDisplay(wrong) }), 401, 'invalid_display_token');
  }

  const answer = await send('nobody', 'GET', '/auth/me', { headers: { Authorization: `Bearer ${token}` } });
  expectError(answer, 401, 'invalid_token');
});

[
  { title: 'no code', qrCode: undefined },
  { title: 'a code that was never shown', qrCode: 'AAAAAAAAAAAA' },
  { title: 'a code with other letters', qrCode: 'ñññ' },
].forEach(({ title, qrCode }) => {
  test(`a member with ${title} waits, and the phone is not told why`, async () => {
    const member = await registerMember('Away Member');
    const sent = await sendForm({ ...toGuest(member), qr_code: qrCode });

    expect(sent).toMatchObject({ state: 'waiting', name: member.name, checked_in_at: null });
    expect(await findOnlyVisitOf(member.email)).toMatchObject({ state: 'waiting', person: { id: member.id } });
  });
});
