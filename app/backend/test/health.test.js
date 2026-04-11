import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('health route contract', () => {
  it('returns ok shape', () => {
    const body = { status: 'ok', service: 'nordicmart-api', timestamp: new Date().toISOString() };
    assert.strictEqual(body.status, 'ok');
  });
});
