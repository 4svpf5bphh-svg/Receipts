# Post Office (`online/`)

A small, game-agnostic asynchronous turn relay for **2 to 6 friends**, implemented as a plain JavaScript Cloudflare Worker backed by D1 with **zero runtime libraries**.

Players do not need to be online at the same time:

- One player creates a room and receives a 6-character code, a random room `seed`, and a private seat key.
- Friends join with the code and a nickname; each gets their own private seat key (stored in D1 only as a SHA-256 hash).
- Each active turn accepts one sealed JSON choice per player, editable until the turn closes.
- While a turn is open, no choice contents are ever exposed — only who has answered.
- A turn closes atomically when everyone has answered or lazily once its deadline passes (unanswered seats are recorded as `missed`).
- Returning players can fetch every closed turn in ascending order, all at once or incrementally.

---

## Local Setup & Testing (No Account Needed)

Everything runs locally via `wrangler` (a dev-only dependency; the Worker itself under `src/` imports no packages).

```bash
cd online
npm install
npm test
```

To run the Worker locally against a local D1 SQLite database:

```bash
npm run db:migrate:local
npm run dev
```

`wrangler.toml` uses a local-only placeholder `database_id` (`00000000-0000-0000-0000-000000000000`) so migrations and `wrangler dev --local` work with no Cloudflare account and no remote resources.

---

## Database Calls Per Endpoint

Each D1 call below is a single round-trip (`env.DB.batch([...])`, which executes inside one atomic SQLite transaction). All request validation, size checks, and bearer-token syntax checks run in the Worker **before** touching D1, so malformed or oversized requests make **0** database calls.

| Endpoint | D1 Calls (Normal) | D1 Calls (On Deadline Expiry) | SQL Statements per Batch | Notes |
| --- | :---: | :---: | :---: | --- |
| `OPTIONS *` | **0** | **0** | 0 | CORS preflight |
| `GET /health` | **0** | **0** | 0 | Liveness check |
| Any invalid/oversized/missing-key request | **0** | **0** | 0 | Rejected in Worker before D1 |
| `POST /rooms` | **1** | — | 2 | Inserts room + seat 1 (retries up to 3x only on a ~1-in-887M code collision) |
| `POST /rooms/:code/join` | **1** | — | 4 | Atomic join + optional auto-start when `player_count == max_players` |
| `POST /rooms/:code/start` | **1** | — | 3 | Host (seat 1) starts early once at least 2 players joined |
| `GET /rooms/:code` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +5 (expiry) | 0 rows written unless deadline just passed; supports `ETag` / `304` |
| `PUT /rooms/:code/turns/:turn/choice` | **1** | **1** | 8 | Single atomic batch: lazy-expire if overdue, upsert choice, close if all answered, clean pending choices, read back |
| `GET /rooms/:code/turns` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +5 (expiry) | Paginated closed turns (`?after=&limit=`); supports `ETag` / `304` |
| `GET /rooms/:code/turns/:turn` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +5 (expiry) | Returns `403 turn_sealed` if open; immutable cache headers once closed |

### Staying Well Inside the Cloudflare Free Allowance

- **No constant checking**: There are no Cron Triggers, background timers, or Durable Objects. Expired turns close lazily on the next authenticated read or write.
- **No wasted writes on reads or bad keys**: `GET` endpoints run a pure read-only batch (`0` rows written) whenever the current turn has not passed its deadline. Unauthenticated or wrong-key requests can never trigger lazy-close writes.
- **Materialized closed turns**: Once a turn closes, all seats' outcomes (`answered` or `missed`) are snapshotted into one row in `closed_turns`, and temporary rows in `pending_choices` are deleted immediately. Catching up on 50 closed turns reads ~52 rows total in 1 D1 call instead of joining hundreds of per-seat rows.
- **Client caching & incremental sync**: Clients should check on app open/focus (not tight polling), send `If-None-Match` with the returned `ETag` for `304 Not Modified`, use `turn_deadline` to know when a turn is due, and pass `?after=<last_seen_turn>` to fetch only newly closed turns.

---

## API Reference

All JSON endpoints expect `Content-Type: application/json` and return `application/json`.
Authenticated endpoints require:

```http
Authorization: Bearer <seat-key>
```

Room codes are case-insensitive on input and normalized to 6 uppercase characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (excluding ambiguous `0, O, 1, I, L`).

### 1. Health Check

`GET /health` — no auth required.

Response `200 OK`:
```json
{ "ok": true }
```

### 2. Create a Room

`POST /rooms` — no auth required.

Request body:
```json
{
  "nickname": "fox",
  "max_players": 4,
  "turn_ttl_seconds": 86400
}
```
- `nickname` (required): string, 1–24 chars (max 64 UTF-8 bytes), no ASCII control chars.
- `max_players` (optional): integer `2..6`, default `6`.
- `turn_ttl_seconds` (optional): integer `1..2592000` (up to 30 days), default `86400` (24 hours).

Response `201 Created`:
```json
{
  "code": "K7M3P9",
  "seed": "a7f3c9024b8e11d5",
  "status": "lobby",
  "turn": 0,
  "max_players": 4,
  "player_count": 1,
  "turn_ttl_seconds": 86400,
  "turn_opened_at": null,
  "turn_deadline": null,
  "seat": 1,
  "nickname": "fox",
  "key": "<seat-key>",
  "players": [{ "seat": 1, "nickname": "fox" }]
}
```
> Save `key` on the client immediately; it is returned only once and never stored in plaintext.

### 3. Join a Room

`POST /rooms/:code/join` — no auth required.

Request body:
```json
{ "nickname": "owl" }
```

Response `201 Created`: same shape as `POST /rooms`, with the caller's assigned `seat` (`2..max_players`) and private `key`. When the joining player fills `max_players`, the room automatically transitions to `status: "active"`, `turn: 1`, with `turn_opened_at` and `turn_deadline` populated.

Error responses:
- `404 room_not_found`
- `409 room_already_started`
- `409 room_full`
- `409 nickname_taken` (case-insensitive per room)

### 4. Start a Room Early

`POST /rooms/:code/start` — requires Seat 1 (creator) `Authorization: Bearer <seat-key>`.

Locks the player roster and opens Turn 1 once at least 2 players have joined (useful when `player_count < max_players`). Accepts no request body.

Response `200 OK`: room status object (same shape as `GET /rooms/:code`).

Error responses:
- `401 missing_key` / `invalid_key`
- `403 host_only` (non-seat-1 caller)
- `404 room_not_found`
- `409 need_more_players` (fewer than 2 players)
- `409 room_already_started`

### 5. Get Room Status

`GET /rooms/:code` — requires any seat's `Authorization: Bearer <seat-key>`.

Returns metadata and **only** whether each player has answered the current turn — never any choice data. Supports `If-None-Match` (`304 Not Modified`).

Response `200 OK`:
```json
{
  "code": "K7M3P9",
  "seed": "a7f3c9024b8e11d5",
  "status": "active",
  "turn": 1,
  "max_players": 2,
  "player_count": 2,
  "turn_ttl_seconds": 86400,
  "turn_opened_at": 1735160000000,
  "turn_deadline": 1735246400000,
  "closed_turns_count": 0,
  "your_seat": 2,
  "players": [
    { "seat": 1, "nickname": "fox", "answered": true },
    { "seat": 2, "nickname": "owl", "answered": false }
  ]
}
```

### 6. Submit or Update a Sealed Choice

`PUT /rooms/:code/turns/:turn/choice` — requires the caller's `Authorization: Bearer <seat-key>`.

The seat is always determined from the authenticated key. Calling this again before the turn closes replaces the caller's sealed choice for `:turn`.

Request body:
```json
{ "choice": { "move": "north", "bid": 3 } }
```
`choice` may be any non-`null` JSON value (object, array, string, number, or boolean) up to 4 KiB serialized and max nesting depth 8.

Response `200 OK`:
```json
{
  "code": "K7M3P9",
  "turn": 1,
  "seat": 2,
  "accepted": true,
  "turn_closed": true,
  "status": "active",
  "current_turn": 2,
  "turn_deadline": 1735246412345,
  "answered_count": 0,
  "player_count": 2
}
```

Error responses:
- `400 invalid_choice` / `choice_too_deep` / `invalid_turn` / `unknown_field`
- `401 missing_key` / `invalid_key`
- `404 room_not_found`
- `409 room_not_started`
- `409 turn_closed` (late submission after deadline or after everyone answered; never spills into the next turn)
- `409 turn_not_open` (future turn)
- `409 room_finished` (room reached `MAX_TURNS`)
- `413 payload_too_large` / `choice_too_large`

### 7. Fetch Closed Turns in Order

`GET /rooms/:code/turns?after=0&limit=50` — requires any seat's `Authorization: Bearer <seat-key>`.

Returns closed turns strictly in ascending `turn` order. Open-turn sealed choices are never queried or returned. Supports `If-None-Match` (`304 Not Modified`).

Query parameters:
- `after` (optional): integer `0..1000`, default `0` (returns turns strictly greater than `after`).
- `limit` (optional): integer `1..100`, default `50`.

Response `200 OK`:
```json
{
  "code": "K7M3P9",
  "seed": "a7f3c9024b8e11d5",
  "status": "active",
  "current_turn": 3,
  "turn_deadline": 1735332800000,
  "turns": [
    {
      "turn": 1,
      "opened_at": 1735160000000,
      "closed_at": 1735160012345,
      "close_reason": "all_answered",
      "choices": [
        { "seat": 1, "nickname": "fox", "status": "answered", "choice": { "move": "north" }, "submitted_at": 1735160005000 },
        { "seat": 2, "nickname": "owl", "status": "answered", "choice": { "move": "south" }, "submitted_at": 1735160012345 }
      ]
    },
    {
      "turn": 2,
      "opened_at": 1735160012345,
      "closed_at": 1735246412345,
      "close_reason": "deadline",
      "choices": [
        { "seat": 1, "nickname": "fox", "status": "answered", "choice": { "move": "east" }, "submitted_at": 1735170000000 },
        { "seat": 2, "nickname": "owl", "status": "missed", "choice": null, "submitted_at": null }
      ]
    }
  ],
  "has_more": false,
  "next_after": 2
}
```

### 8. Fetch One Closed Turn

`GET /rooms/:code/turns/:turn` — requires any seat's `Authorization: Bearer <seat-key>`.

- If `:turn` is closed: returns `200 OK` with `Cache-Control: private, max-age=31536000, immutable` and an `ETag`.
- If `:turn` is currently open and before its deadline: returns **`403 Forbidden`** `{ "error": "turn_sealed" }` with no choice data.
- If `:turn` is the active turn and its deadline has passed: lazily closes it (marking unanswered seats `missed`) and returns `200 OK`.
- Otherwise: returns `404 turn_not_found`.

---

## Limits & Input Validation

| Limit | Value | Error Status |
| --- | --- | :---: |
| Players per room | `2` to `6` | `400` / `409` |
| Max turns per room | `1000` | `400` / `409` |
| Turn duration (`turn_ttl_seconds`) | `1` to `2592000` (30 days; default `86400`) | `400` |
| Nickname length | `1..24` chars, max `64` UTF-8 bytes, no control chars | `400` |
| Request body size (stream-enforced) | `8192` bytes (8 KiB) | `413` |
| Serialized `choice` JSON size | `4096` bytes (4 KiB), non-`null` | `413` / `400` |
| `choice` JSON nesting depth | max `8` | `400` |
| URL path length | max `128` chars | `414` |
| Unknown JSON fields / query params | rejected | `400` |
| `GET /turns` page `limit` | `1..100` (default `50`) | `400` |

---

## File Layout

```text
online/
├── migrations/
│   └── 0001_init.sql       # D1 schema (rooms, players, pending_choices, closed_turns)
├── src/
│   ├── constants.js        # Protocol constants and size limits
│   ├── crypto.js           # Web Crypto API helpers (codes, seeds, keys, SHA-256)
│   ├── db.js               # Atomic D1 batch operations and lazy deadline closing
│   ├── validation.js       # Bounded body reader, input validation, auth parsing
│   └── worker.js           # Zero-dependency Cloudflare Worker entry point & router
├── test/
│   ├── worker.test.js      # Comprehensive Worker + local D1 tests with DB call assertions
│   └── e2e-runtime.test.js # End-to-end workerd isolate + local D1 migration test
├── package.json
├── wrangler.toml
└── README.md
```
