# Migrating a JobBot client

The [OpenAPI document](../src/main/resources/static/api.yaml) is the canonical API. The new routes replace the old handlers. All paths in the table are relative to `/api`.

| Previous request | New request |
| --- | --- |
| `POST /user/create`, `POST /user/authenticate`, `POST /user/logout` | Same routes, session cookie and success payloads |
| `GET /user/get/{userId}` | `GET /users/{userId}` |
| `GET /job/get` | `GET /jobs` |
| `GET /job/get/{userId}` | `GET /users/{userId}/jobs/posted` |
| `GET /job/get/{userId}/accepted` | `GET /users/{userId}/jobs/accepted` |
| `POST /job/create` | `POST /jobs` |
| `POST /job/update` | `PUT /jobs/{jobId}` |
| `DELETE /job/delete/{id}` | `DELETE /jobs/{jobId}` |
| `POST /job/accept/{id}` | `POST /jobs/{jobId}/accept` |
| `POST /job/setStatus/{id}` | `PATCH /jobs/{jobId}/status` |
| `GET /job/get/{id}/images` | `GET /jobs/{jobId}/images` |
| `POST /job/uploadImage/{id}` | `POST /jobs/{jobId}/images` |
| `DELETE /job/deleteImage/{jobId}/{imageId}` | `DELETE /jobs/{jobId}/images/{imageId}` |
| `GET /job/get/{jobId}/comments` | `GET /jobs/{jobId}/comments` |
| `POST /job/addComment/{jobId}` | `POST /jobs/{jobId}/comments` |
| `DELETE /job/deleteComment/{jobId}/{userId}/{commentId}` | `DELETE /jobs/{jobId}/comments/{commentId}` |

A new `GET /jobs/{jobId}` returns an individual listing.

## Request and response changes

- Send the session cookie on writes. Cross-origin Angular requests should use `withCredentials: true`. Set `FRONTEND_ORIGIN` to the exact UI origin.
- Remove actor IDs from posting, accepting and commenting requests. The server uses the session. Claiming a job takes an empty body. A reply can still specify `replyToUserId`.
- Registration keeps `workEligible` as a self-declaration. Set `citizen` separately. A worker must supply a fictional ID and either declare citizenship or supply a supported non-visitor visa code. Other users can still post jobs.
- Use ISO 8601 timestamps with an offset. Responses use UTC. An unassigned job becomes `EXPIRED` when its start time is reached. Pay is a positive number with at most two decimal places.
- Job writes return the job directly. Read `id`, `status` (formerly `jobStatusEnum`), `employerId`, `employeeId` and `available` from the job object. Use the path for IDs on updates.
- Comment and image creation return HTTP 201 with the resource directly. Send uploads as multipart field `file`. The server checks JPEG or PNG signatures and caps individual files at 10 MiB. Image responses encode bytes as base64.
- Deletes and logout return HTTP 204 with an empty body. Public user responses include only `id` and `username`.

## Errors

Handle the HTTP status and stable `code` field. Display `detail` to users. Field validation can return an `errors` object. Duplicate registration now returns HTTP 409.

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "detail": "The job is no longer available.",
  "instance": "/api/jobs/42/accept",
  "code": "JOB_UNAVAILABLE"
}
```

[ErrorCode](../src/main/java/org/dizzybot/jobbot/common/exception/ErrorCode.java) maps business failures to HTTP statuses. [messages.properties](../src/main/resources/messages.properties) holds the display text.
