# Build the first product module

Start in a [derived project](project-derivation.md#start-a-new-project) after [setup](setup.md). Use its README to find the current plan and human actions. Follow [contributing](contributing.md#change-workflow) and the instructions in each directory you change. The example below is a practice brief. Product owners supply the actual business rules.

[Find the exact example at your baseline](project-derivation.md#find-the-exact-example) from local Git history, including the source map and tests.

**Before the first product screen**, use the project's design brief under `docs/project/design/`. Follow [product design approval](project-derivation.md#product-design-approval), review a representative task and establish the product's own visual foundations. API and domain work can proceed while the direction is pending.

## From one rule to one browser journey

Consider a product that needs to register a cost centre and list the entries the current user can read.

1. **Define the rule.** Record the actor, access boundary, uniqueness scope, classification, retry semantics and observable success and denial cases in the product plan. Track unanswered business decisions in the human checklist. Use a [product decision](adr/authoring.md#identity-and-metadata) only for a durable architecture choice.
2. **Write the first failing test.** Start with one rule under `apps/api/test/<module>/`. Keep domain and service code under `apps/api/src/features/<module>/` independent of HTTP and Prisma. Check the [application boundaries](architecture/application-boundaries.md) before sharing behavior.
3. **Persist only what the rule requires.** For durable data, follow the [migration policy](database/migrations.md), [schema documentation](database/schema-documentation.md) and [concurrency guidance](database/transactions-and-concurrency.md). Couple the model, reviewed SQL, metadata and runtime grants. Verify concurrent duplicates on disposable migrated PostgreSQL.
4. **Expose one operation at a time.** Declare the [API module](../apps/api/README.md#modules), input and response schemas, access requirements, error codes and route handlers. Compose it in `apps/api/src/modules.ts`. Test valid input, malformed input, denied access and a repeated write. Verify the list never returns another actor's restricted data. Follow the [regeneration order](setup.md#validate-regenerate-and-build) before using the SDK.
5. **Deliver a vertical slice.** Open `pnpm ui:catalog` for patterns and components. Check `pnpm ui:usage` and [existing UI](architecture/web-components.md#inspect-before-implementing). Build the form and list under `apps/web/src/<module>/`, call the SDK through the web client and compose the [web module](../apps/web/README.md#modules) in `apps/web/src/modules.tsx`. Use the approved theme and document reusable controls. Cover keyboard operation, narrow and wide layouts, validation, a lost response and recovery with synthetic users. Keep authorization on the server.
6. **Hand off.** Update the domain guide and affected references. Run [focused checks](validation.md#focused-checks), then `pnpm validate`. Review authored sources separately from regenerated output. Record the smallest useful evidence and the next unresolved decision. A reviewer should be able to identify both from the repository alone.

## Handoff exercise

Use two independent disposable projects at the same baseline, one per participant. Give a human and an agent the same brief below without prior chat history. Use synthetic data only. This exercise evaluates the contributor workflow and does not require an AI service in the product.

> Register a cost centre with a unique code and a display name. Only a registrar may create one. A reader may list permitted entries and cannot create one. Retrying the same creation after a lost response must produce one record. Before coding, identify where uniqueness applies, which product decision is missing and how you will demonstrate denial and replay.

Before opening either checkout, the facilitator prepares a separate answer sheet. Record the questions each participant raises before implementation. Give both participants the same clarification only after collecting their answers. Keep exercise assumptions out of product requirements.

| Observation | How to record it |
| --- | --- |
| Discovery | Baseline, participant role, located instructions, example, source and tests |
| Feedback | Minutes from start to the first relevant failing test and first passing test |
| Assumptions | Decisions guessed before clarification and decisions explicitly raised |
| Correctness | Denial, separation, duplicate and replay results plus any missed rule despite passing checks |
| Review cost | Authored and generated files changed, unrelated search collections touched and reviewer corrections |
| Handoff | Give a fresh reviewer just the checkout. Record whether they can explain the change, reproduce the checks and name remaining decisions. |

Record results in the exercise project's plan. Compare the same criteria across runs. Use missing evidence to improve one route or regression at a time. Keep automated checks and actual participant observations distinct.
