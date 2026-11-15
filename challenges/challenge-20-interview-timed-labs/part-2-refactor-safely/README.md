# Challenge 20, part 2: Timed: count to for_each in 25 minutes, nothing rebuilt

**Time:** about 25 minutes. **Course:** chapter 19.6 (Interview prep: timed labs). **Also in the Edorax desktop app** as the shell lab `terraform-interview-refactor-safely`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

An interview task: switch three resources from count to for_each with moved blocks, so the plan destroys nothing. The interviewer shows a stack that uses count and asks you to switch it to for_each live, without rebuilding anything.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-20-interview-timed-labs/part-2-refactor-safely    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-20-interview-timed-labs/part-2-refactor-safely/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-20-interview-timed-labs/part-2-refactor-safely    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-20-interview-timed-labs/part-2-refactor-safely     # stops the state server this part started
```

Work inside `challenges/challenge-20-interview-timed-labs/part-2-refactor-safely/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: local_file.store uses for_each keyed by store name, the plan is clean, and no file was written again.

The three stores use count. The interviewer asks for for_each keyed by store name, and says that rebuilding a store would be an outage.

**What to do**

1. Change `local_file.store` in `work/shop` to `for_each`, keyed by store name.
2. Add one `moved` block for each store, from its index to its key.
3. Plan, read it, apply, and plan again.

**Done when:** The state lists local_file.store["north"], ["south"] and ["east"], the plan says No changes, and no store file was written again.

- The state lists the three stores by name
- No store file was written again
- The plan says No changes

<details><summary>Learn first</summary>

From count to for_each, every address changes: local_file.store[0] becomes local_file.store["north"]. A moved block for each index tells Terraform which key it became, so the plan moves records and destroys nothing.

Talk while you work: name the risk first (three destroys), then the fix, then the proof (the plan says has moved to, and the files were not rewritten).

- `moved { from = TYPE.NAME[INDEX]  to = TYPE.NAME["KEY"] }`: Move one instance from a count index to a for_each key.
- `for_each = toset(LIST)`: One instance per item, keyed by the item.
- `terraform plan`: Read the moves. A destroy means a moved block is missing or wrong.

</details>

<details><summary>Hints</summary>

1. Three stores, three moved blocks.
2. Index 0 is the first item of the list.
3. For two regions: moved { from = aws_vpc.this[0]  to = aws_vpc.this["eu"] }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-20-interview-timed-labs/part-2-refactor-safely`, then the test.
