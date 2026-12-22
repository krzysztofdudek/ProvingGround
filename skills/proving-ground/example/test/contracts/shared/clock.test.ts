import assert from 'node:assert/strict';
import test from 'node:test';
import { heldClock } from '../../../sim/ports/shared/clock.ts';
import { systemClock } from '../../../src/shared/adapters/clock/system.ts';
import type { Clock } from '../../../src/shared/ports/clock.ts';

function contract(side: string, make: () => Clock) {
  test(`${side} clock: gives a moment in UTC and never goes back`, () => {
    const clock = make();
    const one = clock.now();
    assert.equal(new Date(one).toISOString(), one);
    assert.ok(clock.now() >= one);
  });
}

contract('simulated', () => heldClock('2031-03-10T09:00:00.000Z'));
contract('real', systemClock);
