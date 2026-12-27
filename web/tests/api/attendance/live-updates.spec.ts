import { expect, test } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectError } from '../support/contract';
import { openStream } from '../support/stream';

import { toGuest } from './people';
import { CODE_ENDPOINTS, findOnlyVisitOf, sendCode, sendForm, withCode } from './phone';
import { settle, startVisit, undoOpenVisits } from './visits';
import { collectEvents } from './watching';

const PHONE_PATH = '/public/visits/current/events';
const CHANGED = { event: 'changed', data: '{}' };

test.afterEach(undoOpenVisits);

(['staff', 'admin'] as const).forEach((role) => {
  test(`${role} can watch the visits`, async () => {
    const { status, contentType } = await openStream(role, '/visits/events');

    expect(status).toBe(200);
    expect(contentType).toMatch(/^text\/event-stream/);
  });
});

test('the front desk hears that a visit changed, and nothing about whose', async () => {
  const events = await collectEvents('staff', '/visits/events', async () => {
    await startVisit({ guest: toGuest(createTestPerson('Watched Guest')) });
  });

  expect(events.length).toBeGreaterThanOrEqual(2);
  expect(events.filter(({ event, data }) => event !== CHANGED.event || data !== CHANGED.data)).toEqual([]);
});

test('a phone hears only of its own visit', async () => {
  const guest = createTestPerson('Watching Phone');
  const { visit_code: code } = await sendForm(toGuest(guest));
  const own = await findOnlyVisitOf(guest.email);

  const { status, contentType } = await openStream('nobody', PHONE_PATH, withCode(code));
  expect(status).toBe(200);
  expect(contentType).toMatch(/^text\/event-stream/);

  const whileOthersMove = await collectEvents(
    'nobody',
    PHONE_PATH,
    async () => {
      const other = await startVisit({ guest: toGuest(createTestPerson('Other Visitor')) });
      await settle(other.id, 'undo');
    },
    withCode(code),
  );
  expect(whileOthersMove).toEqual([CHANGED]);

  const whileOwnMoves = await collectEvents(
    'nobody',
    PHONE_PATH,
    async () => {
      await settle(own.id, 'undo');
    },
    withCode(code),
  );
  expect(whileOwnMoves).toEqual([CHANGED, CHANGED]);
  expectError(await sendCode(CODE_ENDPOINTS[1], code), 404, 'visit_ended');
});
