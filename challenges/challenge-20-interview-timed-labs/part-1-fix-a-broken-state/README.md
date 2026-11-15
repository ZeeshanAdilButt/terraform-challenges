# Challenge 20, part 1: Timed: fix a broken state in 20 minutes

**Time:** about 20 minutes. **Course:** chapter 19.5 (Interview prep: timed labs). **Also in the Edorax desktop app** as the shell lab `terraform-interview-fix-a-broken-state`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. It starts the small state server `toolkit/lab-state-server.mjs` on port 8810. Nothing here needs a cloud account.

An interview task: a stale lock and a rename that the state never saw. Make the plan clean without rebuilding anything. You join a team mid-incident. Nobody can plan, and the last rename was never moved in the state.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state     # stops the state server this part started
```

Work inside `challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: The lock is gone, and unlock-note.txt says whose it was and why it was safe.

Every plan in work/shop fails with a lock error. CHAT.txt holds a message from the person named in the lock.

**What to do**

1. Run `terraform plan` in `work/shop` and read the lock.
2. Read `work/shop/CHAT.txt`.
3. Remove the lock, and write the first 8 characters of its ID and the reason into `work/shop/unlock-note.txt`.

**Done when:** The server holds no lock on shop, and unlock-note.txt holds the start of the lock ID and the word battery or the holder's name.

- The server holds no lock on shop
- unlock-note.txt names the lock and the reason

<details><summary>Learn first</summary>

In an interview, say the order out loud: read who holds the lock, prove the holder is dead, then unlock with the ID from the error. The proof here is a message from the holder. A lock's age alone proves nothing.

The note is what a senior engineer adds without being asked. It tells the team who removed which lock, and why it was safe.

- `terraform force-unlock LOCK_ID`: Remove the lock with that ID.
- `cat FILE`: Read a file.

</details>

<details><summary>Hints</summary>

1. The holder is named in the Who line.
2. CHAT.txt is your proof that the holder is dead.
3. A note such as "c0ffee... held by x@y, laptop died, unlocked by me" is enough.

</details>

### Step 2: The plan is clean, and the object behind the old name was kept, not rebuilt.

Someone renamed terraform_data.queue to terraform_data.jobs in the code. The state still has the old name, so the plan wants to destroy one and create the other.

**What to do**

1. Plan and read what it wants to destroy and create.
2. Make the state follow the rename, without destroying anything.
3. Plan again and expect No changes.

**Done when:** The state has terraform_data.jobs with the same id that queue had, no queue, and the plan says No changes.

- The state has jobs and no queue
- jobs has the id that queue had
- The plan says No changes

<details><summary>Learn first</summary>

Two tools fix a rename. A moved block goes into the code, so a reviewer sees it and every state that applies the code follows. terraform state mv changes one state at once, with no review. For a shared state, say in the interview that you prefer the block.

The proof that nothing was rebuilt is the id. A move keeps the object and its id. A destroy and create gives a new id.

- `moved { from = OLD  to = NEW }`: Record a rename in the code.
- `terraform state mv OLD NEW`: Rename an address in this state only, at once.
- `terraform state show ADDRESS`: Show what the state records for one address, including its id.

</details>

<details><summary>Hints</summary>

1. Do not apply the plan you see first: it destroys.
2. Either tool works. One of them is reviewed.
3. For a rename of web to site: moved { from = docker_container.web  to = docker_container.site }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-20-interview-timed-labs/part-1-fix-a-broken-state`, then the test.
