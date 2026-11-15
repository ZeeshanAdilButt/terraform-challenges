# Challenge 18, part 1: Move prod out of a workspace into its own folder

**Time:** about 40 minutes. **Course:** chapter 14.2 (Lab module: ship it safely). **Also in the Edorax desktop app** as the shell lab `terraform-split-dev-and-prod`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Move the prod state from a workspace into its own directory without touching the real file, guard it, and remove the old copy. Dev and prod are two workspaces of one folder. Last week a dev change was applied to prod by mistake.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod     # stops the state server this part started
```

Work inside `challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: /root/live/prod plans prod with its own state, and the plan says No changes.

Prod should live in its own folder, where the environment is written in the code and nobody can apply it by having the wrong workspace selected.

**What to do**

1. Copy `work/shop/main.tf` to `work/live/prod`, and write `prod` where it uses the workspace name.
2. Save the prod workspace state as `work/live/prod/terraform.tfstate`.
3. In `work/live/prod`, run `terraform init` and `terraform plan`.

**Done when:** The plan in work/live/prod says No changes, and its state has the same lineage as the prod workspace.

- live/prod has the prod workspace's state
- live/prod/main.tf names prod and not the workspace
- The plan in live/prod says No changes

<details><summary>Learn first</summary>

A workspace keeps a separate state for the same code, and the selected name lives outside your files. A folder spells the environment in its path and its code. Moving an environment means moving its state too, so Terraform keeps knowing that the object already exists.

The safe move is a copy of the state into the new home, then a plan there that must say No changes. If the plan wants to create or replace, the code in the new folder does not yet say the same thing as the old code did.

- `terraform workspace select NAME`: Make NAME the workspace for the commands that follow in this folder.
- `terraform state pull > FILE`: Save the state of the selected workspace in FILE.
- `terraform workspace show`: Print the selected workspace.

</details>

<details><summary>Hints</summary>

1. Select the prod workspace in work/shop before you pull.
2. In the new folder, terraform.workspace is "default", so every place that uses it must say "prod" instead.
3. For a staging workspace: terraform workspace select staging, then terraform state pull > ../live/staging/terraform.tfstate.

</details>

### Step 2: A destroy plan in /root/live/prod is refused, and a normal plan is clean.

The prod data file holds orders. A destroy of prod, by mistake or by a bad change, must stop before anything is removed.

**What to do**

1. In `work/live/prod/main.tf`, guard `local_file.data` against being destroyed.
2. Run a destroy plan and read the error.
3. Run a normal plan.

**Done when:** terraform plan -destroy fails with an error that the instance cannot be destroyed, and terraform plan says No changes.

- A destroy plan is refused
- A normal plan says No changes

<details><summary>Learn first</summary>

prevent_destroy is a lifecycle setting. Any plan that would destroy the resource, a destroy or a replacement, fails with an error instead. It is cheap, it is in the code, and a reviewer sees it.

It has limits. If someone deletes the block, or the whole resource, the guard goes with it. And it must be a literal true: a variable is not allowed. Treat it as a seat belt, not as the only control.

- `lifecycle { prevent_destroy = true }`: Inside a resource: make any plan that destroys it fail.
- `terraform plan -destroy`: Plan the destroy of everything in this state, without doing it.
- `terraform validate`: Check the files for errors.

</details>

<details><summary>Hints</summary>

1. The setting goes in a lifecycle block inside the resource block.
2. A plan, not an apply, is enough to see the refusal.
3. On a bucket: resource "aws_s3_bucket" "logs" { bucket = "x"  lifecycle { prevent_destroy = true } }.

</details>

### Step 3: The prod workspace is gone from /root/shop, and the prod file is still there.

Two states now claim the prod file: the old workspace and the new folder. A destroy in the old workspace would delete orders that the new folder thinks it owns.

**What to do**

1. In `work/shop`, select the `prod` workspace and make it forget the data file. Do not destroy it.
2. Select `default` and delete the `prod` workspace.
3. Check that `work/data/prod-data.txt` still exists.

**Done when:** terraform workspace list in work/shop shows no prod, work/data/prod-data.txt exists, and work/live/prod still plans with No changes.

- work/shop has no prod workspace
- The prod data file still exists
- live/prod still owns it with a clean plan

<details><summary>Learn first</summary>

One real object should have exactly one state that manages it. After a move, the old home still holds a record, so a plan or destroy there acts on an object that now belongs elsewhere.

Terraform refuses to delete a workspace whose state is not empty. Make that state forget the object first. Forgetting is not destroying: the file stays, and only the old record goes.

- `terraform state rm ADDRESS`: Make the current state forget ADDRESS, and leave the real object.
- `terraform workspace delete NAME`: Delete a workspace whose state is empty.
- `terraform workspace list`: List the workspaces, with a star on the selected one.

</details>

<details><summary>Hints</summary>

1. You cannot delete the selected workspace. Select another one first.
2. Do not use -force on workspace delete: it forgets whatever the state still tracks, without telling you what.
3. For a test workspace: terraform workspace select test, terraform state rm local_file.x, terraform workspace select default, terraform workspace delete test.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-18-ship-it-safely/part-1-split-dev-and-prod`, then the test.
