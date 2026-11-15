# Challenge 19, part 1: Adopt many objects with one import block

**Time:** about 25 minutes. **Course:** chapter 17.2 (Lab module: refactor without destroying anything). **Also in the Edorax desktop app** as the shell lab `terraform-import-at-scale`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Bring three existing objects under Terraform with one import block and for_each, so the plan creates nothing. Three customer ids were made by hand and are used by other systems. New ids would break them.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale     # stops the state server this part started
```

Work inside `challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: The state holds all three customer ids with their existing values, and nothing new was created.

The code in work/shop declares one random_uuid per customer. A plain apply would make three new ids. The ids in local.customers must be kept.

**What to do**

1. Run `terraform plan` in `work/shop` and see that it wants to create three new ids.
2. Add one `import` block that uses `for_each` over `local.customers`.
3. Plan, read it, and apply.

**Done when:** The state has random_uuid.customer["bakery"], ["cafe"] and ["deli"] with the values from local.customers, and the plan says No changes.

- The state holds the three existing ids
- The plan says No changes

<details><summary>Learn first</summary>

An import block says in the code: this existing object belongs to this address. The plan shows each import before anything happens, and the apply only writes the records. Since Terraform 1.7, an import block can take for_each, so one block can adopt a whole map of objects.

The id that an import needs depends on the resource type. For random_uuid it is the uuid itself. For a cloud resource it is usually its id in that cloud, and the provider's documentation names it at the end of each resource page.

- `import { for_each = MAP  to = TYPE.NAME[each.key]  id = each.value }`: Adopt one existing object for each entry of MAP.
- `terraform plan`: Show the imports and any change, and do nothing.
- `terraform state list`: List every address in the state.

</details>

<details><summary>Hints</summary>

1. Put the import block in main.tf, next to the resource.
2. The plan should say 3 to import, 0 to add.
3. For buckets in a map local.buckets of name to id: import { for_each = local.buckets  to = aws_s3_bucket.b[each.key]  id = each.value }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-19-refactor-without-destroying-anything/part-1-import-at-scale`, then the test.
