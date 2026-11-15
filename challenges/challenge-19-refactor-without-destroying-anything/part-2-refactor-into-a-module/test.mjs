// The checks of the desktop lab terraform-refactor-into-a-module, as tests. Run node toolkit/shell-lab.mjs setup challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runChecks } from '../../../toolkit/shell-lab.mjs';

for (const c of runChecks(dirname(fileURLToPath(import.meta.url)))) {
  test(`${c.step}: ${c.label}`, () => assert.ok(c.ok, c.fail));
}
