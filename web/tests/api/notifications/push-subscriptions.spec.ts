import { expect, test } from '@playwright/test';

import { type Caller, expectStatus, read, send } from '../support/client';
import { expectError, expectInvalid } from '../support/contract';

import { phoneSchema } from './schemas';

const PATH = '/push-subscriptions';

const createPhone = () => ({
  endpoint: `https://push.example.com/test-only/${crypto.randomUUID()}`,
  keys: { p256dh: `public-${crypto.randomUUID()}`, auth: `auth-${crypto.randomUUID()}` },
});

type Phone = ReturnType<typeof createPhone>;

const allow = (caller: Caller, data: Phone) => read(caller, 'POST', PATH, phoneSchema, { status: 201, data });
const stop = (caller: Caller, { endpoint }: Phone) => send(caller, 'DELETE', PATH, { data: { endpoint } });

const withPhone = async (check: (phone: Phone) => Promise<void>) => {
  const phone = createPhone();

  try {
    await check(phone);
  } finally {
    await stop('staff', phone);
    await stop('coach', phone);
  }
};

test('allows alerts on a phone once, however often it is sent, and stops them', () =>
  withPhone(async (phone) => {
    const saved = await allow('staff', phone);

    expect(await allow('staff', phone)).toEqual(saved);
    expectStatus(await stop('staff', phone), 204);
    expectError(await stop('staff', phone), 404, 'push_subscription_not_found');
    expect((await allow('staff', phone)).id).not.toBe(saved.id);
  }));

test('answers a new phone with its Location', () =>
  withPhone(async (phone) => {
    const answer = await send('staff', 'POST', PATH, { data: phone });

    expectStatus(answer, 201);
    expect(answer.headers.location).toMatch(/^\/api\/v1\/push-subscriptions/);
  }));

test('never answers with the address or keys of the phone', () =>
  withPhone(async (phone) => {
    const { text } = await send('staff', 'POST', PATH, { data: phone });

    [phone.endpoint, phone.keys.auth, phone.keys.p256dh].forEach((secret) => expect(text).not.toContain(secret));
  }));

test('keeps the phone when its own keys change', () =>
  withPhone(async (phone) => {
    const saved = await allow('staff', phone);

    expect(await allow('staff', { ...phone, keys: createPhone().keys })).toEqual(saved);
  }));

test('a phone of someone else can be neither stopped nor taken without its keys', () =>
  withPhone(async (phone) => {
    await allow('staff', phone);

    expectError(await stop('coach', phone), 404, 'push_subscription_not_found');

    const taken = await send('coach', 'POST', PATH, { data: { ...phone, keys: createPhone().keys } });

    expectError(taken, 409, 'push_subscription_taken');
    expectStatus(await stop('staff', phone), 204);
  }));

test('a shared phone moves to the next person who signs in on it', () =>
  withPhone(async (phone) => {
    const saved = await allow('staff', phone);

    expect(await allow('coach', phone)).toEqual(saved);
    expectError(await stop('staff', phone), 404, 'push_subscription_not_found');
    expectStatus(await stop('coach', phone), 204);
  }));

test('refuses addresses that are not a public push service', async () => {
  const endpoints = [
    'http://push.example.com/phone',
    'https://localhost/phone',
    'https://printer.local/phone',
    'https://127.0.0.1/phone',
    'https://127.1/phone',
    'https://[::1]/phone',
    'https://push.example.com:8443/phone',
    'https://user@push.example.com/phone',
    'not an address',
  ];

  for (const endpoint of endpoints) {
    expectInvalid(await send('staff', 'POST', PATH, { data: { ...createPhone(), endpoint } }), 'endpoint');
  }
});

test('refuses missing, malformed and unknown values', async () => {
  const phone = createPhone();
  const { endpoint, keys } = phone;

  expectInvalid(await send('staff', 'POST', PATH, { data: { endpoint } }), 'keys');

  const withShortKey = { endpoint, keys: { ...keys, auth: 'short' } };

  expectInvalid(await send('staff', 'POST', PATH, { data: withShortKey }), 'keys.auth');
  expectInvalid(await send('staff', 'POST', PATH, { data: { ...phone, user_id: '1' } }), 'user_id');
  expectInvalid(await send('staff', 'DELETE', PATH, { data: {} }), 'endpoint');
});
