# Challenge 20, part 3: Timed: review a bad plan in 15 minutes

**Time:** about 15 minutes. **Course:** chapter 19.7 (Interview prep: timed labs). **Also in the Edorax desktop app** as the shell lab `terraform-interview-review-a-bad-plan`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

An interview task: name every object a saved plan would destroy, then fix the change so the plan destroys nothing. A pull request says it only renames things. The interviewer hands you its saved plan and asks: would you approve it?

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan     # stops the state server this part started
```

Work inside `challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: answer.txt names every address that review.tfplan would destroy, and nothing else.

The pull request says: rename orders_db to orders, and a new banner text. Its saved plan is work/review/review.tfplan. Do not apply it.

**What to do**

1. Read `work/review/review.tfplan`, and every line, not only the summary.
2. Write each address that the plan destroys, one per line, into `work/review/answer.txt`.

**Done when:** answer.txt holds exactly the addresses that review.tfplan deletes, including those deleted as part of a replacement.

- answer.txt names exactly the destroyed addresses

<details><summary>Learn first</summary>

The summary line of a plan counts actions. It does not say which object, and a replacement counts as an add and a destroy. Read each resource line: will be destroyed, must be replaced, and the reason in brackets.

The JSON form of a saved plan lists the actions of each resource, which is how a pipeline gate counts destroys. Reading it is a fair thing to do in an interview, and so is saying why it matters.

- `terraform show FILE`: Show a saved plan in readable form.
- `terraform show -json FILE`: Show a saved plan as JSON, with an actions list per resource.

</details>

<details><summary>Hints</summary>

1. A rename without a moved block is a destroy and a create.
2. A changed content of local_file forces a replacement.
3. In JSON, a replacement shows the actions ["delete","create"] or ["create","delete"].

</details>

### Step 2: fixed.tfplan keeps the orders file, destroys nothing but the banner's old version, and review.tfplan is never applied.

The orders file must survive the rename. The banner may be replaced, because a new text means a new file.

**What to do**

1. Change `work/review/main.tf` so the rename keeps the orders file.
2. Save a new plan as `work/review/fixed.tfplan`, and read it.
3. Do not apply either plan.

**Done when:** fixed.tfplan moves orders_db to orders and deletes no orders file, and out/orders.db is still on disk.

- fixed.tfplan deletes no orders file
- The code keeps the new name and a moved block
- Nothing was applied

<details><summary>Learn first</summary>

The fix is the one from module 15: a moved block from the old address to the new one. The plan then shows has moved to for the orders file, and only the banner is replaced.

An interview answer names three things: what the plan would destroy, why the description missed it, and the smallest change that makes it safe.

- `moved { from = OLD  to = NEW }`: Record a rename in the code.
- `terraform plan -out=FILE`: Save a new plan to FILE.

</details>

<details><summary>Hints</summary>

1. Keep the new name orders. Add a block, do not undo the rename.
2. The banner replacement is expected.
3. For a rename of logs to audit: moved { from = aws_s3_bucket.logs  to = aws_s3_bucket.audit }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-20-interview-timed-labs/part-3-review-a-bad-plan`, then the test.
