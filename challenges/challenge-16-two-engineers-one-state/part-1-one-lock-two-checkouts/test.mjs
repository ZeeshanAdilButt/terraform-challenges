// The checks of the desktop lab terraform-two-engineers-one-lock, as tests. Run node toolkit/shell-lab.mjs setup challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runChecks } from '../../../toolkit/shell-lab.mjs';

for (const c of runChecks(dirname(fileURLToPath(import.meta.url)))) {
  test(`${c.step}: ${c.label}`, () => assert.ok(c.ok, c.fail));
}
