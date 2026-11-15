// The checks of the desktop lab terraform-interview-fix-a-broken-state, as tests. Run node toolkit/shell-lab.mjs setup challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runChecks } from '../../../toolkit/shell-lab.mjs';

for (const c of runChecks(dirname(fileURLToPath(import.meta.url)))) {
  test(`${c.step}: ${c.label}`, () => assert.ok(c.ok, c.fail));
}
