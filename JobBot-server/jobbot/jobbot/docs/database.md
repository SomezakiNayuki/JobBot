# Database design

The `dev` profile uses Hibernate and disables Flyway. Check `ddl-auto` in [application-dev.yaml](../src/main/resources/application-dev.yaml). With `create`, every startup recreates the mapped tables and clears their data. With `update`, Hibernate keeps existing tables and does not drop obsolete columns.

```mermaid
erDiagram
    USERS ||--|| USER_PROFILE : has
    USERS ||--|| WORK_ELIGIBILITY : declares
    USERS ||--|| ACCOUNT : owns
    USERS ||--o{ JOB : posts
    USERS o|--o{ JOB : accepts
    JOB ||--o{ JOB_IMAGE : shows
    JOB ||--o{ JOB_COMMENT : hosts
    USERS ||--o{ JOB_COMMENT : authors
    USERS o|--o{ JOB_COMMENT : receives
    JOB ||--o| OUTCOME : produces
    OUTCOME ||--o{ PRODUCT_IMAGE : documents
    JOB ||--o{ PAYMENT : references
    ACCOUNT ||--o{ PAYMENT : pays
    ACCOUNT ||--o{ PAYMENT : receives
```

- The profile and work declaration use the user's primary key. Each account has a unique user foreign key. Bank details are optional, so registration can create empty accounts.
- Jobs have one employer and at most one worker. A job cannot be assigned to its own employer. Job deletion cascades to images and comments. Foreign keys protect outcome and payment history.
- A reply addresses a participant in the same discussion. Earlier comments can be deleted without removing replies.
- The unique `outcome.job_id` owns the job relationship. A job can exist before any outcome is submitted.
- Both payment parties reference accounts. The same accounts can participate repeatedly. Monetary columns use `DECIMAL(12,2)`. Status values are stored by name.
- This model supports recording outcomes and payments. No external verification, settlement or balance updates run when a job completes.

## Database setup

For a new MySQL installation, create the development database once.

```sql
CREATE DATABASE IF NOT EXISTS jobbot CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

For an existing Hibernate-managed development database with `ddl-auto: update`, stop the server and back up the database. If the old `job.expires_at` column exists, remove it once before restarting. The required column would otherwise prevent inserts. This preserves job rows and their start times.

```sql
ALTER TABLE job DROP COLUMN expires_at;
```

## Production and legacy data

The `prod` profile runs [Flyway V1](../src/main/resources/db/migration/V1__marketplace.sql) and [V2](../src/main/resources/db/migration/V2__use_job_start_time.sql) before Hibernate validates the schema. V2 removes the obsolete column and its check constraint automatically. Use a separate database for this profile. V1 expects an empty schema. Automatic baselining is disabled.

If you need existing records, take a backup and rehearse the transfer on a copy. Several legacy fields require decisions before import.

| Legacy data | Transfer considerations |
| --- | --- |
| Users and profiles | Check email uniqueness and field lengths. Resolve missing profile owners. The old registration code used `workEligible` as citizenship, so obtain a new declaration before permitting claims. |
| Job listings | Preserve IDs. Translate ordinal statuses using the original enum order. Review null status against worker assignment. Convert local times to UTC using the original time zone. |
| Images and comments | Check job ownership and references. Map comment `user_id` to `author_id`. |
| Outcomes | Reconcile `job.outcome_id` with `outcome.job_outcome` before creating the single unique job reference. |
| Payments | Identify each job and map payer and payee user IDs to account IDs. Legacy payments lack a job reference. Reconcile balances and rounding before transferring them. |
| Bank identifiers | Review leading zeros lost to numeric storage. The demo does not store raw card numbers. |

Compare row counts and balance totals, validate foreign keys and exercise the main workflows before switching a client to the new database. Retain the backup until the transfer is verified.
