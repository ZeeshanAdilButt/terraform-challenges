# Challenge 17, part 2: Find a secret in state and get it out

**Time:** about 30 minutes. **Course:** chapter 11.3 (Lab module: a module you can trust). **Also in the Edorax desktop app** as the shell lab `terraform-a-secret-out-of-state`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Find every file that holds a database password, then change the code so no file Terraform keeps holds it. A teammate passed the database password into a config file through a variable. It is now in more places than anyone thinks.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state     # stops the state server this part started
```

Work inside `challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: found.txt lists every file under /root/shop that holds the password.

The plan hides the password, because the variable is sensitive. That only hides it on screen. Find where it really is.

**What to do**

1. Search every file under `work/shop` for the text `S3cret-Bakery-2026`, outside `.terraform`.
2. Write the paths you find, one per line, into `work/shop/found.txt`.

**Done when:** found.txt lists terraform.tfstate, secret.auto.tfvars and out/app.conf.

- found.txt lists the state, the tfvars file and the config file

<details><summary>Learn first</summary>

sensitive = true hides a value in plan and apply output. It does not keep the value out of the state: Terraform writes every attribute of a resource into the state as plain text, so whoever can read the state can read the secret.

A secret has more homes than the state: the file of variables that passed it in, the file the resource wrote, every backup of the state and every saved plan. You cannot protect what you have not found.

- `grep -rl TEXT FOLDER`: List the files under FOLDER that contain TEXT.
- `grep -rl --exclude-dir=NAME TEXT FOLDER`: The same, skipping folders called NAME.
- `terraform show`: Show the state in readable form, with sensitive values hidden.

</details>

<details><summary>Hints</summary>

1. Search files, not the plan: the plan hides it.
2. Relative paths from work/shop are fine, such as out/app.conf.
3. grep -rl --exclude-dir=.git token /srv/app would list files under /srv/app that contain token.

</details>

### Step 2: No file under /root/shop holds the password, and the plan is clean.

The app can read its password from work/secrets/db_password itself. Terraform only needs to tell it where to look, which is not a secret.

**What to do**

1. Change `local_file.app_config` so it writes `db_password_file = work/secrets/db_password` in place of the password.
2. Remove the variable and `secret.auto.tfvars`. Apply.
3. Remove what still holds the old state, then plan.

**Done when:** grep finds the password in no file under work/shop outside .terraform, app.conf names the password file, and the plan says No changes.

- No file under work/shop holds the password
- app.conf names the password file
- The plan says No changes

<details><summary>Learn first</summary>

The surest way to keep a secret out of state is to never give it to Terraform. Pass a reference, such as a path or the name of an entry in a secrets manager, and let the program read the value when it starts. A reference is not a secret, so it can sit in state.

After the apply, the old state with the password still sits in terraform.tfstate.backup. Remove it. And because the password was readable in state, a real team rotates it: removing a copy does not undo who may have read it.

- `terraform apply`: Show the plan, ask for yes, and make the changes.
- `grep -rl --exclude-dir=.terraform TEXT FOLDER`: Check that no file under FOLDER still holds TEXT.
- `rm FILE`: Delete a file.

</details>

<details><summary>Hints</summary>

1. Write the path into the content as plain text. Nothing in main.tf should read the password file.
2. After the apply, search again. One file still holds the old state.
3. For an API key, the config line could be api_key_file = /run/secrets/api_key, and the program reads that file.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-17-a-module-you-can-trust/part-2-a-secret-out-of-state`, then the test.
