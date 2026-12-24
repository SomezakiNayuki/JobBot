# JobBot

JobBot is a Spring Boot backend for casual work. An employer posts a job with a fixed price and a start time. Workers can ask questions, claim an open job and report progress. The database decides which claim succeeds if two workers act at once.

**Demo only.** Registration and login still store and compare plaintext passwords. Use fictional details and disposable passwords. Keep this service local until authentication has been hardened. Work eligibility is self-reported. Payments and outcomes have persistence models only.

## Run locally

Use JDK 17 and MySQL 8. Run commands in the directory containing `pom.xml`.

The development profile uses Hibernate with Flyway disabled. Use a disposable local database. If you keep an existing schema with `ddl-auto: update`, follow the [database upgrade notes](docs/database.md#database-setup) before restarting.

1. Start local MySQL with an existing `jobbot` database, or run `docker compose up -d --wait` for a local MySQL container.
2. Launch `JobbotApplication` in IntelliJ or run `.\mvnw.cmd spring-boot:run` (`sh mvnw spring-boot:run` on macOS or Linux).
3. Open [Swagger UI](http://localhost:8080/swagger-ui/index.html).

[application-dev.yaml](src/main/resources/application-dev.yaml) connects to `localhost:3306/jobbot` with username `root` and password `password`. The development profile no longer loads `.local/jobbot.properties`. If using another port, change both the Compose `DB_PORT` and the Spring datasource URL.

The `prod` profile still uses Flyway and reads `DB_URL`, `DB_USER`, `DB_PASSWORD` and `FRONTEND_ORIGIN` from the environment.

- [OpenAPI contract](src/main/resources/static/api.yaml)
- [Frontend migration guide](docs/frontend.md)
- [Database notes](docs/database.md)

## Try a workflow

Use two independent browser sessions, such as a regular window and a private window. Swagger UI in each window uses that window's session cookie.

1. In the first window, register an employer through `POST /api/user/create`. Registration signs the user in.
2. Use `POST /api/jobs` with a future start time. Keep the returned job ID.

```json
{
  "title": "Move boxes",
  "pay": 75.50,
  "location": "Sydney",
  "time": "2035-04-10T09:00:00+10:00",
  "description": "Move six boxes from the lobby to the storeroom."
}
```

3. In the second window, register a different demo user with the following payload.

```json
{
  "username": "Alex",
  "email": "alex@example.org",
  "password": "demo-only",
  "workEligible": true,
  "citizen": true,
  "idCardNumber": "DEMO-01"
}
```

4. Claim the job through `POST /api/jobs/{jobId}/accept`. A second claim returns HTTP 409.
5. Send `{"status":"COMPLETED"}` to `PATCH /api/jobs/{jobId}/status`. The assignment is now final.

## Architecture

One deployable Java application groups code by feature. Controllers implement generated Spring interfaces. Services own transaction boundaries, domain objects enforce lifecycle rules, and repositories handle persistence. MapStruct converts entities to public views inside transactions. Open Session in View is disabled.

| Package | Responsibility |
| --- | --- |
| `user` | Registration, authentication, profiles and work declarations |
| `job` | Listings, ownership, images and assignment lifecycle |
| `comment` | Discussion threads and replies to participants |
| `outcome`, `payment` | Delivery evidence, accounts and transaction records |
| `common` | Session access, CORS, error handling and messages |

```mermaid
stateDiagram-v2
    [*] --> POSTING: Employer publishes
    POSTING --> EXPIRED: Start time reached
    POSTING --> IN_PROGRESS: Worker claims
    IN_PROGRESS --> DELAYED: Worker pauses
    DELAYED --> IN_PROGRESS: Worker resumes
    IN_PROGRESS --> COMPLETED
    DELAYED --> COMPLETED
    COMPLETED --> [*]
```

An unclaimed listing expires at its start time. A conditional database update checks the start time, assignment status and ownership before assigning a worker. Editing, deleting and changing status take a row lock for the duration of the transaction. Only the employer can edit a listing and its images, even after expiry or assignment. Only the employer can delete a listing, and only while it is unassigned.

## Build and test

```powershell
.\mvnw.cmd verify
```

The build validates `api.yaml` and generates the Spring API interfaces and DTOs under `target/generated-sources/openapi`. Change the YAML first and run `generate-sources` to refresh IDE types. Generated files stay out of source control.

JUnit 5, MockMvc and H2 cover domain rules, persistence, HTTP validation, session ownership and concurrent claims. The test profile creates a disposable schema.

For project history, see the [original concept](https://dizzybot.atlassian.net/wiki/spaces/SD/pages/65538), [release goals](https://dizzybot.atlassian.net/wiki/spaces/SD/pages/33324) and [contribution notes](docs/contributing.md). These links to Atlassian may require access.
