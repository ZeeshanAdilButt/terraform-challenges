# Challenge 15, part 2: A provider pin, a dependency and a data source

**Time:** about 30 minutes. **Course:** chapter 4.3 (Lab module: plan, language and graph). **Also in the Edorax desktop app** as the shell lab `terraform-providers-and-the-graph`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Fix a provider version that cannot be installed, make one file depend on another, and read a file Terraform did not make. A small stack of config files does not initialise, writes its files in a random order, and needs to read a file another team owns.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph     # stops the state server this part started
```

Work inside `challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: terraform init works, and the lock file records the local provider 2.9.1.

terraform init fails in work/graph. This machine has no internet: it can install only the provider versions in its local mirror, and the local provider there is 2.9.1.

**What to do**

1. Run `terraform init` in `work/graph` and read the error.
2. Change the version constraint of `hashicorp/local` so that 2.9.1 matches it.
3. Run `terraform init` again.

**Done when:** init ends with Terraform has been successfully initialized, and .terraform.lock.hcl names version 2.9.1 of hashicorp/local.

- The lock file records hashicorp/local 2.9.1
- main.tf no longer asks for 3.x

<details><summary>Learn first</summary>

A version constraint says which provider versions your code accepts. The operator ~> allows the rightmost number to grow: ~> 2.9 means 2.9 or later, but below 3.0. If no version that exists matches, init stops and says so.

After init, the dependency lock file .terraform.lock.hcl records the exact version chosen. You commit that file, so every teammate and the pipeline install the same version.

- `terraform init`: Install the providers the code asks for and write the lock file.
- `version = "~> MAJOR.MINOR"`: Accept MAJOR.MINOR or a later minor version, below the next major one.
- `cat .terraform.lock.hcl`: Show which provider versions init chose.

</details>

<details><summary>Hints</summary>

1. The error says no available release matches the constraint.
2. The mirror has 2.9.1. Which constraint lets 2.9.1 in and keeps 3.x out?
3. For a provider whose mirror holds 5.4.2, version = "~> 5.4" would match it.

</details>

### Step 2: index.txt is written after config.txt, because the code says it needs config's path.

index.txt names the path of config.txt as plain text. Terraform does not read that text, so it may write the two files in any order.

**What to do**

1. Change the content of `local_file.index` so it takes the path from `local_file.config` itself.
2. Look at the graph to see the new edge.
3. Apply, then plan.

**Done when:** terraform graph shows an edge from local_file.index to local_file.config, both files exist, and the plan says No changes.

- The graph has an edge from index to config
- Both files exist and the plan is clean

<details><summary>Learn first</summary>

Terraform builds a graph of your resources and runs independent ones at the same time. It knows that one resource needs another only when the code says so. The best way to say so is a reference to the other resource, such as its filename attribute.

A reference is an implicit dependency: the value and the order come together. depends_on is the explicit kind, for an order that no value shows. Prefer the reference when there is a value to pass.

- `TYPE.NAME.ATTRIBUTE`: Refer to an attribute of another resource. It also makes this resource wait for that one.
- `terraform graph`: Print the dependency graph in the DOT language.
- `terraform graph | grep -- "->"`: Show only the edges of the graph.

</details>

<details><summary>Hints</summary>

1. Text inside quotes is not a reference. Use the attribute itself inside ${ }.
2. local_file has a filename attribute.
3. For a file that names a bucket, content = "bucket is ${aws_s3_bucket.logs.bucket}\n" would make it wait for the bucket.

</details>

### Step 3: An output called owner shows the text of team/owner.txt, read with a data source.

Another team keeps team/owner.txt. Terraform must read it, and must never change or delete it.

**What to do**

1. Add a `data "local_file"` block that reads `team/owner.txt` in `work/graph`.
2. Add an output named `owner` with the file's content.
3. Apply, then show the output.

**Done when:** terraform output owner prints the text "owner = Team Bakery", and team/owner.txt is unchanged.

- The output owner holds the text of owner.txt
- owner.txt is unchanged and comes from a data block

<details><summary>Learn first</summary>

A resource block means Terraform creates, changes and destroys the object. A data block only reads something that already exists, every time you plan. Use a data source for things another team or tool owns.

The value a data source reads goes into the state, like any other value. So a data source that reads a secret puts the secret in the state. Module 10 shows how to avoid that.

- `data "TYPE" "NAME" { ... }`: Read an existing object, and refer to it as data.TYPE.NAME.
- `output "NAME" { value = EXPRESSION }`: Show a value after apply and keep it in the state.
- `terraform output NAME`: Print one output.

</details>

<details><summary>Hints</summary>

1. The local_file data source takes one argument: filename.
2. Refer to it as data.local_file.NAME.content.
3. To read out/config.txt you would write data "local_file" "cfg" { filename = "${path.module}/out/config.txt" }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-15-plan-language-and-graph/part-2-providers-and-the-graph`, then the test.
