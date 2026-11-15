# Challenge 19, part 2: Refactor into a module without destroying anything

**Time:** about 35 minutes. **Course:** chapter 17.3 (Lab module: refactor without destroying anything). **Also in the Edorax desktop app** as the shell lab `terraform-refactor-into-a-module`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Move a resource into a module with a moved block, so the plan moves records and destroys nothing. Three menu files live as a resource in the root. The team wants them in a module, and the files must not be rewritten.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module     # stops the state server this part started
```

Work inside `challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: The menus live in module.menu, the plan is clean, and no file was rewritten.

The resource local_file.menu should move into a module at work/shop/modules/menu. Without help, the plan would destroy three files and create three new ones.

**What to do**

1. Create `work/shop/modules/menu` with the resource, named `this`, and a variable for the meal names.
2. In `work/shop/main.tf`, call the module as `menu` and remove the old resource.
3. Add a `moved` block, then plan, read it, and apply.

**Done when:** The state lists module.menu.local_file.this["breakfast"], ["lunch"] and ["dinner"], the plan says No changes, and no file was written again.

- The state has the three menus inside module.menu
- No menu file was written again
- The plan says No changes

<details><summary>Learn first</summary>

A new address means a new resource to Terraform: the old one is destroyed, the new one created. A moved block says in the code that an object changed its address. The plan then shows has moved to, and no destroy.

A moved block on a whole resource moves every instance with its key, so one block is enough for a for_each resource. Keep the block for a while: a teammate or an environment that has not applied the move yet still needs it.

- `moved { from = OLD_ADDRESS  to = NEW_ADDRESS }`: Tell Terraform that the object at OLD_ADDRESS is now at NEW_ADDRESS.
- `module "NAME" { source = "./PATH"  ... }`: Call a module in a local folder.
- `terraform plan`: Read the moves. Any destroy means the refactor is not right yet.

</details>

<details><summary>Hints</summary>

1. In the module, use path.root in the filename, so the files stay where they are.
2. The new address is module.menu.local_file.this.
3. For a bucket moved into a module called logs: moved { from = aws_s3_bucket.logs  to = module.logs.aws_s3_bucket.this }.

</details>

### Step 2: Only the dinner file is rebuilt, on purpose, and the other two are untouched.

The dinner file was edited by a tool that broke its encoding, though its text looks the same. Ask Terraform to rebuild exactly that one file.

**What to do**

1. Plan a replacement of the dinner file only, and read the plan.
2. Apply that replacement.
3. Plan again and expect No changes.

**Done when:** The dinner file was written again, breakfast and lunch keep their modification times, and the plan says No changes.

- The dinner file was written again
- Breakfast and lunch are untouched
- The plan says No changes

<details><summary>Learn first</summary>

Sometimes Terraform thinks an object is fine and you know it is not. The -replace flag asks for a new object at one address, as requested, and nothing else. The plan names that address and says it will be replaced, as requested.

It replaced the old taint command, which marked an object in the state as broken. -replace does the same job inside a plan that you can read first, so nothing changes in the state until you apply.

- `terraform plan -replace=ADDRESS`: Plan a new object for ADDRESS, even if it looks fine.
- `terraform apply -replace=ADDRESS`: Make that replacement.
- `stat FILE`: Show the details of a file, including when it was last modified.

</details>

<details><summary>Hints</summary>

1. The address is inside the module now, with the key in quotes.
2. Quote the whole address in the shell, because of the square brackets and the quotes.
3. For a cache container: terraform apply -replace='module.cache.docker_container.this["eu"]'.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-19-refactor-without-destroying-anything/part-2-refactor-into-a-module`, then the test.
