import { expect, test } from '@playwright/test';

import { readGymQr } from './gym-qr';
import { registerMember, toGuest } from './people';
import { findOnlyVisitOf, sendForm } from './phone';
import { undoOpenVisits } from './visits';

test.afterEach(undoOpenVisits);

test('the code changes every minute and is the same on every screen until then', async () => {
  const [first, second] = [await readGymQr(), await readGymQr()];

  expect(Date.parse(first.changes_at) % 60_000).toBe(0);
  if (first.changes_at === second.changes_at) expect(second.code).toBe(first.code);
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
