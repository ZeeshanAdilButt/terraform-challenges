# Challenge 15, part 1: A plan that settles, and keys that last

**Time:** about 30 minutes. **Course:** chapter 4.2 (Lab module: plan, language and graph). **Also in the Edorax desktop app** as the shell lab `terraform-a-plan-that-settles`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Make a plan that never says No changes settle, then move a list of files from count to for_each and remove one. A small bakery keeps one menu file per meal. Its plan never settles, and removing one meal would rebuild the others.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles     # stops the state server this part started
```

Work inside `challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: A second plan, right after an apply, says No changes.

Every plan in work/shop wants to replace all three menu files, even when nobody changed anything. A plan that never settles hides the one change that matters.

**What to do**

1. Run `terraform plan` in `work/shop` and read which argument changes.
2. Change `main.tf` so the file text is the same on every run.
3. Apply once, then plan again.

**Done when:** The plan right after your apply says No changes. Your infrastructure matches the configuration.

- main.tf no longer reads the clock
- The plan says No changes

<details><summary>Learn first</summary>

A plan compares what the code says with what the state recorded. If the code produces a new value on every run, the plan sees a change every time. Functions that read the clock, such as timestamp(), are the usual cause.

Your fix also changes the file text once, so the first apply after it still replaces the files. The test is the plan after that apply: it must say No changes.

- `terraform plan`: Show what Terraform would change, and change nothing.
- `terraform apply`: Show the plan, ask for yes, and make the changes.
- `terraform plan -detailed-exitcode`: Plan, ending with exit code 0 when nothing would change and 2 when something would.

</details>

<details><summary>Hints</summary>

1. Look at the content line in the plan. Which part is different each time?
2. One function in main.tf reads the clock.
3. A label such as "Notice: ${var.name}\n" gives the same text on every run, as long as var.name does not change.

</details>

### Step 2: The menus use for_each keys, and lunch is gone while breakfast and dinner stay.

The bakery stops serving lunch. With count, removing the middle item shifts dinner from index 2 to index 1, so the plan would rebuild dinner too.

**What to do**

1. Change `local_file.menu` from `count` to `for_each`, with one key per meal name.
2. Apply, so the state holds the new addresses.
3. Remove `lunch` from the list, plan, read it, and apply.

**Done when:** The state lists local_file.menu["breakfast"] and local_file.menu["dinner"], out/lunch.txt is gone, and the plan says No changes.

- The state holds menu["breakfast"] and menu["dinner"] only
- out/lunch.txt is gone, the other two files are there
- The plan says No changes

<details><summary>Learn first</summary>

count gives each copy a number, so the address follows the position in the list. Remove an item from the middle and every later copy gets a new number, which Terraform reads as a different object. for_each gives each copy a key, and the key stays the same when other items come and go.

Switching from count to for_each changes every address once. With local files that is harmless, so you apply it. Module 15 shows moved blocks, which make the same switch without rebuilding anything.

- `for_each = toset(LIST)`: Make one copy for each item of LIST, keyed by the item itself.
- `each.key`: Inside a for_each resource, the key of this copy.
- `terraform state list`: List every address in the state.

</details>

<details><summary>Hints</summary>

1. With for_each, count.index no longer exists. Use each.key instead.
2. for_each needs a set or a map, not a list. A function turns a list into a set.
3. For a list of cities, for_each = toset(var.cities) with filename = "${path.module}/out/${each.key}.txt" makes one file per city.

</details>

### Step 3: Pick what count does to a later item when you remove one in the middle.

A team keeps three web servers with count over the list web-a, web-b and web-c. Someone removes web-b from the list.

**Question:** With count over [web-a, web-b, web-c], web-b is removed. What does the plan do to web-c?

a. Nothing at all, because web-c itself did not change
b. Replaces it, because its index moves from 2 to 1
c. Destroys it, and creates nothing in its place

Write your answer and one sentence of why in your learning log. The desktop lab checks it for you.

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-15-plan-language-and-graph/part-1-a-plan-that-settles`, then the test.
