# Challenge 16, part 3: A console fix meets the next apply

**Time:** about 25 minutes. **Course:** chapter 7.4 (Lab module: two engineers, one state). **Also in the Edorax desktop app** as the shell lab `terraform-drift-console-fix`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

See drift with a refresh-only plan, then keep a teammate's hand-made fix by writing it into the code. At night a teammate changed a setting by hand to stop an outage. The code still has the old value.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix     # stops the state server this part started
```

Work inside `challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: A refresh-only report of the drift is saved, and the file still says 60.

Last night a teammate raised the timeout in out/settings.conf from 30 to 60 by hand, to stop an outage. The code still says 30. Look before anyone applies.

**What to do**

1. In `work/shop`, run a plan that only reports changes made outside Terraform.
2. Save its output in `work/shop/drift.txt`.
3. Do not apply anything.

**Done when:** drift.txt says that objects changed outside of Terraform, and out/settings.conf still says timeout = 60.

- drift.txt holds a refresh-only report of the change
- The file still says timeout = 60

<details><summary>Learn first</summary>

Drift is a change to the real world that Terraform did not make. A plain plan would show the fix to undo it, mixed with any change of your own. A refresh-only plan only reports what changed outside Terraform and plans no action, so it is the safe way to look.

The local provider sees any change to a file's text as a file that was deleted, so the report says the file has been deleted. A cloud provider would show the old and the new value of the setting.

- `terraform plan -refresh-only`: Report changes made outside Terraform, and plan no action.
- `terraform plan -refresh-only -no-color > FILE`: Save that report, without colour codes, in FILE.
- `cat FILE`: Read a file.

</details>

<details><summary>Hints</summary>

1. This step changes no file except drift.txt.
2. A refresh-only plan is a flag on plan, not a separate command.
3. In /srv/other, terraform plan -refresh-only -no-color > /tmp/report.txt would save the same kind of report.

</details>

### Step 2: The code says 60, the file says 60, and the plan is clean.

The team agrees that 60 is right. A fix made by hand lasts only until the next apply, unless the code says the same thing.

**What to do**

1. Change `work/shop/main.tf` so the file holds `timeout = 60`.
2. Apply.
3. Run a plan and expect No changes.

**Done when:** main.tf says timeout = 60, out/settings.conf says timeout = 60, and the plan says No changes.

- main.tf says timeout = 60
- The file says timeout = 60
- The plan says No changes

<details><summary>Learn first</summary>

There are two honest ways to end drift: put the real world back with an apply, or change the code to match the world. Only a person knows which one is right. Here the hand-made change was a real fix, so the code must catch up.

Writing the fix into the code the same day is the habit that matters on a team. Otherwise the next person to apply, for a change of their own, undoes the fix without meaning to.

- `terraform apply`: Show the plan, ask for yes, and make the changes.
- `terraform plan -detailed-exitcode`: Plan, and end with exit code 0 for no changes or 2 for changes.
- `echo $?`: Print the exit code of the last command.

</details>

<details><summary>Hints</summary>

1. Edit the content line of the resource, not the file in out/.
2. Keep the newline at the end of the text, as in the old value.
3. For a file that should hold port = 8080, the content line would be content = "port = 8080\n".

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-16-two-engineers-one-state/part-3-a-console-fix`, then the test.
