# Challenge 17, part 1: A module that refuses bad input, with tests

**Time:** about 35 minutes. **Course:** chapter 11.2 (Lab module: a module you can trust). **Also in the Edorax desktop app** as the shell lab `terraform-a-module-with-tests`, with the same tasks and checks.

**You need:** bash (Linux, WSL2, macOS or a Codespace), Git, Node 22 or newer and Terraform 1.17 or newer on your PATH. This part runs bash scripts, so the toolkit's docker mode does not apply to it. Nothing here needs a cloud account.

Give a module input a validation rule, then prove with terraform test that it accepts good input and refuses bad input. The bakery's price-list module happily writes a price of minus 4 euros. Two teams call it.

## Run it

```bash
node toolkit/shell-lab.mjs setup challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests    # builds work/ in this folder (and starts the state server)
node --test challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests/test.mjs                # fails until every step is done
node toolkit/shell-lab.mjs check challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests    # the same checks, as a list
node toolkit/shell-lab.mjs stop challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests     # stops the state server this part started
```

Work inside `challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests/work`. Where a step says `/root/shop`, read `work/shop`. Run `setup` again to start over: it deletes `work/` first.

## Steps

### Step 1: The module refuses a price of zero or less, with a clear message.

Two teams call the price-list module. A bad price should stop at plan time, inside the module, with a message that says what is wrong.

**What to do**

1. Add a `validation` block to the `price` variable in `work/shop/modules/price-list/main.tf`.
2. Allow only prices above 0. Make the message start with `price must be`.
3. In `work/shop`, plan with `-var price=-1`, then with the default.

**Done when:** The plan with price -1 fails with your message, and the plan with the default price says No changes.

- A plan with price -1 fails with your message
- The default price still plans with No changes

<details><summary>Learn first</summary>

A module is an interface, like a function. A validation rule is part of that interface: it runs before anything is planned, and a caller who passes a bad value gets an error that names the variable and your message.

The condition is an expression that must be true for a good value, and it may use only that variable. The message should say what a good value looks like, so the caller can fix it without reading the module.

- `validation { condition = EXPRESSION  error_message = "TEXT" }`: Inside a variable block: refuse any value for which EXPRESSION is false.
- `terraform plan -var NAME=VALUE`: Plan with one variable set on the command line.
- `terraform validate`: Check the files for errors without contacting any provider.

</details>

<details><summary>Hints</summary>

1. The block goes inside variable "price", in the module, not in the root.
2. The condition compares var.price with 0.
3. For a port, condition = var.port > 1023 && var.port < 65536 with error_message = "port must be between 1024 and 65535." would do the same job.

</details>

### Step 2: terraform test passes, with one run for a good price and one for a refused price.

A rule nobody tests breaks quietly in the next change. A test file runs plans against the module and checks the result, and creates nothing.

**What to do**

1. Create `work/shop/modules/price-list/tests/price.tftest.hcl`.
2. Add a run with a good price that checks the file name.
3. Add a run with price `-1` that expects the validation to fail.
4. Run `terraform test` in the module folder.

**Done when:** terraform test in modules/price-list reports 2 passed, 0 failed.

- terraform test passes in the module
- The test file has a good run and a refused run

<details><summary>Learn first</summary>

A test file ends in .tftest.hcl and holds run blocks. With command = plan, a run only plans, so nothing is written. An assert block checks a condition on the planned values, and its error message is shown when it fails.

To test that bad input is refused, a run lists the variable in expect_failures. The run then passes only if that validation fails. Without it, the failing rule would make the test fail.

- `run "NAME" { command = plan  variables { ... } }`: One test: plan the module with these variables.
- `assert { condition = EXPRESSION  error_message = "TEXT" }`: Inside a run: fail the test when EXPRESSION is false.
- `expect_failures = [var.NAME]`: Inside a run: pass only if the validation of var.NAME fails.
- `terraform test`: Run every test file under tests/ in this folder.

</details>

<details><summary>Hints</summary>

1. Run terraform init in the module folder first: tests run there.
2. In the good run, check output.file or local_file.price.filename against the item name.
3. For a port module: run "low" { command = plan  variables { port = 80 }  expect_failures = [var.port] }.

</details>

## Status

The desktop lab and this part share one definition (`scripts/terraform-labs/` in Edorax-core). This part has no recorded `results.md` yet: it was written without a machine that runs Terraform, and its reference run is still to do: in the reference repository, `node toolkit/shell-lab.mjs solve challenges/challenge-17-a-module-you-can-trust/part-1-a-module-with-tests`, then the test.
