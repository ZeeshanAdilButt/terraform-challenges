# Challenge 16, part 1: Two engineers, one lock

**Time:** about 35 minutes. **Course:** chapter 7.2 (Lab module: two engineers, one state). **Also in the Edorax desktop app** as the shell lab `terraform-two-engineers-one-lock`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. It starts the small state server `toolkit/lab-state-server.mjs` on port 8810. Nothing here needs a cloud account.

Turn on locking for a shared state, clear a lock left by a crashed pipeline job, and decide when to wait. Alice and Bob share one state on a small server. Nothing locks it yet, and a crashed pipeline job left a lock behind.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts     # stops the state server this part started
```

Work inside `challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: Both checkouts take a lock on the shared state before they write.

Alice and Bob keep one state on a small server at port 8810. Their backend settings name only the state address, so two applies at once would both run and the last write would win.

**What to do**

1. Open `work/alice/backend.hcl` and `work/bob/backend.hcl`.
2. Add a `lock_address` and an `unlock_address` to each, on the same server, with `/lock/shop` as the path.
3. Run `terraform init` again in each folder, so Terraform stores the new settings.

**Done when:** In both folders, Terraform has stored a lock address and an unlock address that end in /lock/shop.

- Alice's folder stores a lock address on /lock/shop
- Bob's folder stores a lock address on /lock/shop

<details><summary>Learn first</summary>

A shared state is only a shared file until something says one run is writing. The http backend reads and writes the state at one address. It takes a lock only when it also has a lock address and an unlock address. Without them it sends no lock request at all, and Terraform does not warn you.

Backend settings are stored when you run init. If you change them later, init notices the change and asks how to treat it. Here the state stays where it is and only the lock settings are new, so you tell init to store the new settings and leave the state alone.

- `terraform init -backend-config=FILE`: Read backend settings from FILE and connect the folder to that backend.
- `terraform init -reconfigure -backend-config=FILE`: Store changed backend settings without copying any state.
- `cat .terraform/terraform.tfstate`: Show the backend settings that init stored for this folder.

</details>

<details><summary>Hints</summary>

1. Changing backend.hcl is half the job. Terraform reads that file only when you run init.
2. The lock path differs from the state path in one word: lock instead of state. Keep the host and the port.
3. For a state named "cart" the lines would be: lock_address = "http://127.0.0.1:8810/lock/cart" and the same value for unlock_address.

</details>

### Step 2: The lock left by the crashed pipeline job is gone, and a note says whose it was.

Last night the pipeline job build-311 crashed in the middle of an apply. Its page says it ended. Its lock is still on the server, so every plan now fails.

**What to do**

1. In `work/bob`, run `terraform plan` and read the lock error.
2. Remove that lock, using the ID from the error.
3. Write the first 8 characters of the ID and the `Who` value into `work/bob/unlock-note.txt`.
4. Run `terraform plan` again.

**Done when:** The plan in work/bob says No changes, and unlock-note.txt holds the start of the lock ID and the name of the job that held it.

- The server holds no lock on shop
- unlock-note.txt names the lock ID and the job
- A plan in work/bob says No changes

<details><summary>Learn first</summary>

A lock record holds an ID, the operation, who took it and when. A run that is killed never sends its unlock, so the record stays and blocks everyone. Before you remove it, prove the holder is dead: here the job page says build-311 ended. A lock of a live run must never be removed.

The unlock command removes the lock and nothing else. It does not repair a state that a killed apply left half written, so you plan straight after. Teams also write down who removed a lock, when and why, so the next person can follow what happened.

- `terraform plan`: Plan. With a held lock, it stops with Error acquiring the state lock and prints the lock record.
- `terraform force-unlock LOCK_ID`: Remove the lock with that ID, after a yes at the prompt.
- `curl -s http://127.0.0.1:8810/lock/NAME`: Ask this lab server which lock record it holds for the state NAME.

</details>

<details><summary>Hints</summary>

1. The error prints the same ID twice. Copy it from there, not from memory.
2. force-unlock needs to run in a folder that is set up for this backend, such as work/bob.
3. For a lock with ID 1234abcd-0000-... held by ci@build-9, the note could say: 1234abcd ci@build-9 ended, unlocked by me.

</details>

### Step 3: Pick what to do with a lock that a live run holds.

A teammate runs an apply right now. Your plan stops with the error below. The lock is 20 seconds old, and the pipeline log still prints new lines.

```text
Error: Error acquiring the state lock
Error message: HTTP remote state already locked:
ID=a828b084-1c07-3510-bcdd-d9424f7c11c4
Lock Info:
  ID:        a828b084-1c07-3510-bcdd-d9424f7c11c4
  Operation: OperationTypeApply
  Who:       root@bec686598a6b
  Version:   1.17.1
  Created:   2026-11-08 17:47:55.223395037 +0000 UTC
```

**Question:** The lock is 20 seconds old and the pipeline log still prints lines. What do you do?

a. Run force-unlock with the ID from the error
b. Wait, or run again with a lock timeout
c. Plan again with -lock=false to skip the lock

Write your answer and one sentence of why in your learning log. The desktop lab checks it for you.

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-16-two-engineers-one-state/part-1-one-lock-two-checkouts`, then the test.
