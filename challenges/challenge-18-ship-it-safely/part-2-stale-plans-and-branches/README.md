# Challenge 18, part 2: A stale plan and a branch behind main

**Time:** about 40 minutes. **Course:** chapter 14.3 (Lab module: ship it safely). **Also in the Edorax desktop app** as the shell lab `terraform-stale-plans-and-branches`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

See a saved plan refused as stale and read the new plan, then bring a branch up to date so its plan destroys nothing. Hira saved a plan for review, and a hand-made apply landed first. Omar's branch started before Hira's change was merged.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches     # stops the state server this part started
```

Work inside `challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: The cache exists, web stays at v2, the code says v2, and the plan is clean.

Hira saved cache.tfplan for review. Before it was applied, someone applied web at v2 by hand to fix a bug. The team decides that v2 is right.

**What to do**

1. In `work/repo`, apply `cache.tfplan` and read the error.
2. Make a fresh plan, and read every line, not only the last one.
3. Change the code so web stays at `v2`, plan again, and apply.

**Done when:** The state has terraform_data.cache, terraform_data.web has input v2, web.tf defaults to v2, and the plan says No changes.

- The state has the cache
- web is v2 in the state and the code
- The plan says No changes

<details><summary>Learn first</summary>

A saved plan records the state it was made from. If any apply changes the state afterwards, Terraform refuses the old file with Saved plan is stale, and changes nothing. That refusal is the safety net: the reviewed plan no longer describes what would happen.

The fresh plan is the one to read. Here it also wants to set web back to v1, because the code still says v1. The last line counts that as one change among others, so read every line and ask whose change it is.

- `terraform apply FILE`: Apply a saved plan exactly as it was reviewed, or refuse it if it is stale.
- `terraform plan -out=FILE`: Make a plan and save it in FILE.
- `terraform show FILE`: Show a saved plan in readable form.

</details>

<details><summary>Hints</summary>

1. The error after the first apply is the system working. Do not look for a way around it.
2. Look for the line about terraform_data.web in the fresh plan.
3. If a hand-made change to a timeout was right, the fix is the same: write the new timeout into the code, then plan.

</details>

### Step 2: Omar's branch is up to date with main, and its saved plan destroys nothing.

Omar's branch adds a queue. It started before the cache was merged, so its code has no cache block. A plan from it would destroy the cache.

**What to do**

1. Switch to the branch `omar` and bring it up to date with `main`.
2. Save a plan as `work/repo/omar.tfplan`, and read every line.
3. Do not apply. Switch back to `main` when you are done.

**Done when:** omar contains every commit of main, omar.tfplan creates the queue and destroys nothing, and main is checked out again.

- omar contains every commit of main
- omar.tfplan creates the queue and destroys nothing
- main is checked out again

<details><summary>Learn first</summary>

A plan is made from the code you have. A branch that started before a change was merged lacks that change, so its plan undoes it. That is why teams apply only from main, through the pipeline, and plan a branch again after main moves.

Bringing a branch up to date means replaying its commits on top of main, or merging main into it. Here the two changes touch different files, so Git can do it without a conflict.

- `git switch BRANCH`: Check out BRANCH.
- `git rebase main`: Replay the commits of the current branch on top of main.
- `git merge-base --is-ancestor A B`: Exit 0 when commit A is already part of B.
- `terraform plan -out=FILE`: Make a plan and save it in FILE.

</details>

<details><summary>Hints</summary>

1. Plan before you rebase too, and read it: you will see the destroy.
2. The plan file must be made after the branch is up to date.
3. For a branch called feature: git switch feature, git rebase main, terraform plan -out=feature.tfplan.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-18-ship-it-safely/part-2-stale-plans-and-branches`, then the test.
