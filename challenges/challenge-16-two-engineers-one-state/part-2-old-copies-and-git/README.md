# Challenge 16, part 2: Old copies, lineage and Git

**Time:** about 40 minutes. **Course:** chapter 7.3 (Lab module: two engineers, one state). **Also in the Edorax desktop app** as the shell lab `terraform-old-copy-and-git`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. It starts the small state server `toolkit/lab-state-server.mjs` on port 8810. Nothing here needs a cloud account.

Take a copy before you touch state, push the one copy Terraform accepts, and take state files out of Git. A pipeline apply worked but could not write the state. Three state files are on the runner, and an old stack still has its state in Git.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git     # stops the state server this part started
```

Work inside `challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: A copy of the state on the server is saved before you change anything.

The plan in work/shop wants to add terraform_data.release, which the pipeline already applied. Before any recovery, keep a copy of the state as it is now.

**What to do**

1. In `work/shop`, read the current state out of the backend.
2. Save it as `work/backups/before.tfstate`.
3. Open the file and find its `serial` and `lineage`.

**Done when:** work/backups/before.tfstate holds the state from the server, with the same lineage, and lists web and cache.

- before.tfstate exists and is a state of the same lineage
- The copy lists web and cache

<details><summary>Learn first</summary>

Every recovery changes the only record Terraform has. So the first command of a recovery only reads: you take a copy of the state as it is now, and keep it outside the backend. If the recovery goes wrong, that copy is how you go back.

Two fields at the top of a state file tell copies apart. The lineage is an id made when the state was first created, and it never changes. The serial grows by one with each write. Same lineage and a higher serial means a newer version of the same state.

- `terraform state pull`: Print the current state from the backend, as JSON.
- `terraform state pull > FILE`: Save that state to FILE.
- `grep -E '"(serial|lineage)"' FILE`: Show the serial and lineage lines of a state file.

</details>

<details><summary>Hints</summary>

1. This step only reads. Nothing on the server should change.
2. Run the command from work/shop, where the backend is set up.
3. In another folder, terraform state pull > /tmp/cart.tfstate would save that folder's state.

</details>

### Step 2: The server holds the pipeline's last state, pushed without -force, and the plan is clean.

The pipeline applied the release record and then failed to write the state, so it left errored.tfstate. Two other files sit next to it. Only one of the three is the newer version of this state.

**What to do**

1. Look at the three files in `work/ci-artifacts`.
2. Compare the `serial` and `lineage` of each with `work/backups/before.tfstate`.
3. From `work/shop`, push the one copy that Terraform accepts without `-force`.
4. Run `terraform plan` and expect No changes.

**Done when:** The state on the server lists web, cache and release, has the same lineage as before, and the plan in work/shop says No changes.

- The server state kept its lineage
- The server state lists web, cache and release
- The plan in work/shop says No changes

<details><summary>Learn first</summary>

When the pipeline cannot write its state at the end of an apply, Terraform saves the new state in a file named errored.tfstate in the working folder. Its message says to push that file back, and warns that applying again first would fork the state. A pipeline must keep that folder as an artifact.

state push checks a copy before it overwrites the backend. It refuses a lower serial, because the backend has changes the copy lacks, and a different lineage, because the copy belongs to another state. The flag -force skips both checks, which is why a correct restore needs no force.

- `terraform state push FILE`: Write the state in FILE to the backend, after the lineage and serial checks.
- `terraform state push -force FILE`: Skip the checks and overwrite the backend. Not for this task.
- `terraform plan`: Compare code, state and the real world. After a restore, read it before anything else.

</details>

<details><summary>Hints</summary>

1. Same lineage as before.tfstate, and a higher serial: that is the newer version of this state.
2. If push refuses a file, read the reason. It names the serial or the lineage that does not fit.
3. For a backend at serial 7, a copy at serial 8 with the same lineage is accepted, and a copy at serial 5 is refused.

</details>

### Step 3: The old stack in /root/legacy no longer has state or .terraform in Git.

Someone committed terraform.tfstate and the .terraform folder of the old stack. State in Git is a second copy that merges like text and can hold secrets.

**What to do**

1. In `work/legacy`, stop tracking `terraform.tfstate` and the `.terraform` folder. Keep them on disk.
2. Add a `.gitignore` that ignores every state file, backup and `.terraform`.
3. Keep `.terraform.lock.hcl` tracked.
4. Commit.

**Done when:** git ls-files lists no state file and nothing under .terraform, git status is clean, and the state file is still on disk.

- No state file or .terraform path is tracked
- .gitignore ignores state, backups and .terraform
- The state is still on disk and the lock file is tracked
- Everything is committed

<details><summary>Learn first</summary>

Git merges text. Two branches that each commit a state file give a merge conflict inside the JSON, which Terraform cannot read, or a clean merge of two copies that is quietly wrong. State belongs in a backend, and the .gitignore keeps it out of every commit from now on.

Ignoring a file does not untrack it: Git keeps a tracked file until you remove it from the index. The dependency lock file is different. It records provider versions, not state, and HashiCorp says to commit it.

- `git rm --cached FILE`: Stop tracking FILE and keep it on disk.
- `git rm -r --cached FOLDER`: Stop tracking a whole folder and keep it on disk.
- `git check-ignore -v PATH`: Show which .gitignore line ignores PATH, if any.
- `git ls-files`: List every tracked file.

</details>

<details><summary>Hints</summary>

1. Ignore patterns and untracking are two separate commands.
2. A pattern such as *.tfstate does not match terraform.tfstate.backup. You need a second pattern.
3. For a Python project the same idea is: git rm -r --cached venv, then add venv/ to .gitignore and commit.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-16-two-engineers-one-state/part-2-old-copies-and-git`, then the test.
