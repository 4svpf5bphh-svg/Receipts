# Post Office (`online/`)

A small, game-agnostic asynchronous turn relay for **2 to 6 friends**, implemented as a plain JavaScript Cloudflare Worker backed by D1 with **zero runtime libraries**.

Players do not need to be online at the same time:

- One player creates a room (guarded by a server passphrase) and receives a 6-character code, a public room `seed`, and a private seat key.
- Friends join with the code, a nickname, and an optional phone-generated key; each seat's key is stored in D1 only as a SHA-256 hash.
- Each open turn accepts one sealed JSON choice per active player, editable until the turn closes.
- While a turn is open, `GET /rooms/:code` shows who has answered and returns only the caller's own choice (if sealed with their current key), never anybody else's.
- A turn closes atomically when every player still in has answered, or lazily once its deadline passes (unanswered active seats are recorded as `missed`; departed seats as `out`). Closing a turn generates a fresh 16-hex-character `roll` saved atomically with that closed turn.
- Seats can leave, be dropped (by the host or after 2 consecutive missed turns), or recover access via one-time 24-hour rejoin codes with full room-wide audit visibility.
- Returning players can fetch every closed turn in ascending order, all at once or incrementally.

---

## Local Setup & Testing (No Account Needed)

Everything runs locally via `wrangler` (a dev-only dependency; the Worker under `src/` imports no packages).

```bash
cd online
npm ci
npm test
```

To run the Worker locally against a local D1 SQLite database:

```bash
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

- `wrangler.toml` uses a local-only placeholder `database_id` (`00000000-0000-0000-0000-000000000000`) so migrations and `wrangler dev --local` work with no Cloudflare account or remote database.
- `.dev.vars` holds the local `CREATE_PASSPHRASE` secret and is ignored by git. `.dev.vars.example` contains a made-up placeholder phrase. If `CREATE_PASSPHRASE` is unset, `POST /rooms` returns `503 room_creation_disabled` with 0 database calls.

---

## Randomness (`seed` vs `roll`), Private Return Links, and Nickname Safety

### Public `seed` vs Per-Turn `roll`
- **`seed`** (16 hex characters) is **public** and shared with every player before play begins. Use it **only for initial room setup** (such as generating a shared starting board). It **must never** decide hidden information or any future event, because players can inspect it ahead of time.
- **`roll`** (16 hex characters, generated with `crypto.getRandomValues`) is created **when a turn closes** and saved atomically in `closed_turns` (`INSERT OR IGNORE`). It is never stored or sent before the turn closes, and if multiple requests race to close the same turn, exactly one `roll` is kept and returned to everyone. Use each closed turn's `roll` for turn-resolution luck that nobody could predict early.

### Private Way-Back Links (Fragment `#` URLs)
A game client can build a private bookmarkable return link that lets a player jump straight back into their seat without leaking their room code or private key to any web server, proxy, or HTTP `Referer` header:

```text
https://game.example/play#room=<room-code>&key=<seat-key>
```

Because browsers **never send the `#...` fragment** in HTTP requests, neither the static hosting server nor intermediate logs ever see the room code or seat key. On page load, the game reads `location.hash`, saves `{ code, key }` in local storage (or memory), and clears the fragment with `history.replaceState(null, "", location.pathname + location.search)`. If a phone generates its own 43-character base64url key (32 random bytes) before calling `POST /rooms/:code/join` or `POST /rooms/:code/rejoin`, it can save the key locally first so retrying after a lost network reply safely returns the same seat.

### Nicknames Are Plain Text
Nicknames are **untrusted plain text**. The Worker rejects control, invisible, and direction-changing Unicode characters while allowing ordinary accents and emoji, **not** HTML sanitization. A game client **must** always render nicknames with `element.textContent` (never `innerHTML` or unescaped HTML templates).

---

## Database Calls Per Endpoint

Each D1 call below is one round-trip (`env.DB.batch([...])`, running inside a single atomic SQLite transaction). All validation, size checks, passphrase verification, and bearer-token syntax checks run before touching D1, so rejected inputs make **0** database calls.

| Endpoint | D1 Calls (Normal) | D1 Calls (On Deadline Expiry) | SQL Statements per Batch | Notes |
| --- | :---: | :---: | :---: | --- |
| `OPTIONS *` | **0** | **0** | 0 | CORS preflight |
| `GET /health` | **0** | **0** | 0 | Liveness check |
| Rejected input / wrong or unset passphrase / missing or malformed key | **0** | **0** | 0 | Refused in Worker before D1 |
| `POST /rooms` | **1** | — | 3 | Deletes up to 5 stale (>60d, no future deadline) rooms, enforces 200-room cap, inserts room + seat 1 (retries up to 3x only on ~1-in-887M code collision) |
| `POST /rooms/:code/join` | **1** | — | 4 | Idempotent replay if key already seated; otherwise takes lowest free seat + auto-starts if full |
| `POST /rooms/:code/start` | **1** | — | 3 | Dynamic host (lowest active seat) starts early once >= 2 players joined |
| `GET /rooms/:code` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +6 (expiry) | Includes caller's own current-key sealed choice + rejoin audit trail; 0 writes unless deadline passed; supports `ETag` / `304` |
| `PUT /rooms/:code/turns/:turn/choice` | **1** | **1** | 10 | Single atomic batch: lazy-expire if overdue, upsert sealed choice, close with fresh `roll` if all active seats answered, clean pending choices, read back |
| `GET /rooms/:code/turns` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +6 (expiry) | Paginated closed turns with `roll` (`?after=&limit=`); supports `ETag` / `304` |
| `GET /rooms/:code/turns/:turn` | **1** (read-only) | **2** (read + lazy close) | 2 (normal) / +6 (expiry) | Returns `403 turn_sealed` while open; immutable cache headers once closed |
| `POST /rooms/:code/leave` | **1** | **1** | 16 | Single atomic batch: lobby leave frees seat/nick (host blocked); active leave marks `out`, discards open choice, closes turn if all remaining answered, finishes room if empty |
| `POST /rooms/:code/seats/:seat/drop` | **1** | **1** | 15 | Single atomic batch: lazy-expire if overdue, then host drops any other seat or any active player drops a seat with >= 2 consecutive missed turns; closes turn if all remaining answered |
| `POST /rooms/:code/seats/:seat/rejoin-code` | **1** | — | 3 | Host issues code for any other seat, or any active player for host; replaces older code; bumps room version |
| `POST /rooms/:code/rejoin` | **1** | **1** | 9 | Single atomic batch: lazy-expire if overdue, redeems code once (or safely replays same code + same key), rotates key, restores `out` seat to `in` |

### Staying Well Inside the Cloudflare Free Allowance

- **No constant checking**: Zero Cron Triggers, timers, or Durable Objects. Overdue turns close lazily on the next authenticated read or write, and if nobody looks across several deadlines, only **one** turn closes.
- **No wasted writes**: `GET` calls perform pure read-only batches (`0` rows written) when the active turn has not expired. Wrong keys, wrong passphrases, and invalid rejoin codes write `0` rows.
- **Bounded storage**: At most **200 rooms** exist at once. Each `POST /rooms` first cascades-deletes up to **5** rooms that ended or went quiet over **60 days** ago (never touching any room whose `turn_deadline` is still in the future).
- **Materialized closed turns & client caching**: Each closed turn is stored as one row in `closed_turns`, `pending_choices` rows are removed on close, `GET /rooms/:code` and `GET /rooms/:code/turns` support `ETag` / `304`, and `GET /rooms/:code/turns/:turn` returns `Cache-Control: private, max-age=31536000, immutable`.

---

## API Reference

JSON endpoints require `Content-Type: application/json` and return `application/json`.
Authenticated endpoints require:

```http
Authorization: Bearer <seat-key>
```

Room codes are case-insensitive on input and normalized to 6 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (no `0, O, 1, I, L`).
The **host** is always the lowest seat number still `status: "in"`.

### 1. Health Check
`GET /health` — no auth required.
- `200 OK`: `{ "ok": true }`

### 2. Create a Room
`POST /rooms` — requires `passphrase` matching server secret `CREATE_PASSPHRASE` (compared in constant time).

Request body:
```json
{
  "passphrase": "<passphrase>",
  "nickname": "fox",
  "max_players": 4,
  "turn_ttl_seconds": 86400
}
```
- `passphrase` (required): string compared against `CREATE_PASSPHRASE`.
- `nickname` (required): plain-text string, 1–24 chars (<= 64 UTF-8 bytes), no control, invisible, or direction-changing chars (ordinary accents and emoji allowed).
- `max_players` (optional): integer `2..6`, default `6`.
- `turn_ttl_seconds` (optional): integer `1..2592000` (up to 30 days), default `86400`.

Response `201 Created`:
```json
{
  "code": "K7M3P9",
  "seed": "a7f3c9024b8e11d5",
  "status": "lobby",
  "turn": 0,
  "host_seat": 1,
  "max_players": 4,
  "player_count": 1,
  "turn_ttl_seconds": 86400,
  "turn_opened_at": null,
  "turn_deadline": null,
  "seat": 1,
  "nickname": "fox",
  "key": "<seat-key>",
  "players": [{ "seat": 1, "nickname": "fox", "status": "in" }]
}
```
Errors: `400`, `401 missing_passphrase` / `invalid_passphrase`, `413`, `415`, `503 room_creation_disabled` / `room_limit_reached`.

### 3. Join a Room
`POST /rooms/:code/join` — no passphrase or auth header required.

Request body:
```json
{
  "nickname": "owl",
  "key": "<optional-43-char-base64url-key>"
}
```
- `key` (optional): 43 base64url chars (`[A-Za-z0-9_-]{43}`, from 32 random bytes). If omitted, the server generates one.
- If `key` already belongs to a seat in this room, returns `200 OK` with that existing seat (even if the room is full or already started) so retrying a lost reply is safe.
- Otherwise takes the lowest free seat in `1..max_players`, returns `201 Created`, and automatically starts Turn 1 when `player_count == max_players`.

Errors: `400`, `404 room_not_found`, `409 room_already_started` / `room_full` / `nickname_taken` / `join_rejected`, `413`, `415`.

### 4. Start a Room Early
`POST /rooms/:code/start` — requires host `Authorization: Bearer <seat-key>`. Accepts no body.
- `200 OK`: room status object (same shape as `GET /rooms/:code`).
- Errors: `400`, `401`, `403 host_only`, `404 room_not_found`, `409 need_more_players` / `room_already_started`, `413`.

### 5. Get Room Status
`GET /rooms/:code` — requires any seated player's `Authorization: Bearer <seat-key>`. Supports `If-None-Match` (`304 Not Modified`).

Returns room metadata, per-seat `answered` flags, `rejoin` audit metadata visible to everyone, and **only the caller's own sealed choice** (`your_choice`, `your_choice_at`) if sealed using their current key (never anyone else's, and `null` after a rejoin until the new key seals a choice). The `ETag` differs per seat and changes whenever room state or caller's own choice visibility changes.

Response `200 OK`:
```json
{
  "code": "K7M3P9",
  "seed": "a7f3c9024b8e11d5",
  "status": "active",
  "turn": 1,
  "host_seat": 1,
  "max_players": 2,
  "player_count": 2,
  "active_player_count": 2,
  "turn_ttl_seconds": 86400,
  "turn_opened_at": 1735160000000,
  "turn_deadline": 1735246400000,
  "closed_turns_count": 0,
  "your_seat": 1,
  "your_choice": { "move": "north" },
  "your_choice_at": 1735160005000,
  "players": [
    {
      "seat": 1,
      "nickname": "fox",
      "status": "in",
      "answered": true,
      "missed_streak": 0,
      "rejoin": null
    },
    {
      "seat": 2,
      "nickname": "owl",
      "status": "in",
      "answered": false,
      "missed_streak": 0,
      "rejoin": {
        "issued_by_seat": 1,
        "created_at": 1735160010000,
        "expires_at": 1735246410000,
        "used_at": null
      }
    }
  ]
}
```
Errors: `400`, `401`, `404 room_not_found`.

### 6. Submit or Update a Sealed Choice
`PUT /rooms/:code/turns/:turn/choice` — requires an active (`status: "in"`) seat's `Authorization: Bearer <seat-key>`.

Request body: `{ "choice": <any non-null JSON value, finite numbers only, <= 4 KiB, depth <= 8> }`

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
  "player_count": 2,
  "active_player_count": 2
}
```
Errors: `400`, `401`, `403 seat_out`, `404 room_not_found`, `409 room_not_started` / `turn_closed` / `turn_not_open` / `room_finished`, `413`, `415`.

### 7. Fetch Closed Turns in Order
`GET /rooms/:code/turns?after=0&limit=50` — requires any seated player's `Authorization: Bearer <seat-key>`. Supports `If-None-Match` (`304 Not Modified`).
- `after` (optional): integer `0..1000`, default `0`.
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
      "roll": "9f2a4c8e1b07d35a",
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
      "roll": "3c71b04e88a2f190",
      "choices": [
        { "seat": 1, "nickname": "fox", "status": "out", "choice": null, "submitted_at": null },
        { "seat": 2, "nickname": "owl", "status": "missed", "choice": null, "submitted_at": null }
      ]
    }
  ],
  "has_more": false,
  "next_after": 2
}
```
Errors: `400`, `401`, `404 room_not_found`.

### 8. Fetch One Closed Turn
`GET /rooms/:code/turns/:turn` — requires any seated player's `Authorization: Bearer <seat-key>`.
- Closed turn: `200 OK` with `roll`, `ETag`, and `Cache-Control: private, max-age=31536000, immutable` (supports `If-None-Match` -> `304`).
- Open turn before deadline: `403 turn_sealed` (no choices or `roll`).
- Active turn past deadline: lazily closes and returns `200 OK`.
- Otherwise: `404 turn_not_found`.

### 9. Leave a Room
`POST /rooms/:code/leave` — requires caller's `Authorization: Bearer <seat-key>`. Accepts no body.
- **In lobby**: frees the caller's seat and nickname (`host` cannot leave in lobby -> `409 host_cannot_leave_lobby`).
- **In active room**: marks caller `status: "out"`, discards any sealed choice for the open turn, transfers host to lowest remaining active seat if needed, closes the open turn atomically with a fresh `roll` if all remaining active seats have answered, or marks the room `finished` if nobody is left.
- `200 OK`: updated room status with `left_seat` (and `turn_closed` when active).
- Errors: `400`, `401`, `404 room_not_found`, `409 host_cannot_leave_lobby` / `room_finished` / `seat_already_out` / `leave_rejected`, `413`.

### 10. Drop Another Seat
`POST /rooms/:code/seats/:seat/drop` — requires an active (`status: "in"`) seat's `Authorization: Bearer <seat-key>`. Accepts no body.
- Allowed for the **host** against any other seat, or for **any active player** against a seat with `missed_streak >= 2` (including the host).
- **In lobby**: frees the seat and nickname.
- **In active room**: marks the target `status: "out"`, discards their open sealed choice, and closes the open turn atomically if every remaining active seat has answered.
- `200 OK`: updated room status with `dropped_seat` and `turn_closed`.
- Errors: `400 invalid_seat` / `cannot_drop_self`, `401`, `403 seat_out` / `drop_not_allowed`, `404 room_not_found` / `seat_not_found`, `409 room_finished` / `seat_already_out`, `413`.

### 11. Request a Rejoin Code
`POST /rooms/:code/seats/:seat/rejoin-code` — requires an active (`status: "in"`) seat's `Authorization: Bearer <seat-key>`. Accepts no body.
- Allowed for the **host** targeting any other seat (`in` or `out`), or **any other active player** targeting the **host's** seat.
- Generates a random 32-char base64url (192-bit) one-time code valid for 24 hours, stored only as a SHA-256 hash. Replaces any previous code for that seat. Visible in room status (`rejoin` audit object on that seat).

Response `201 Created`:
```json
{
  "code": "K7M3P9",
  "seat": 2,
  "issued_by_seat": 1,
  "rejoin_code": "<rejoin-code>",
  "created_at": 1735160010000,
  "expires_at": 1735246410000
}
```
Errors: `400 invalid_seat` / `cannot_rejoin_self`, `401`, `403 seat_out` / `rejoin_code_not_allowed`, `404 room_not_found` / `seat_not_found`, `409 room_finished`, `413`.

### 12. Rejoin a Seat
`POST /rooms/:code/rejoin` — no auth header or passphrase required.

Request body:
```json
{
  "rejoin_code": "<rejoin-code>",
  "key": "<optional-43-char-base64url-key>"
}
```
- Rotates the seat's key (old key immediately stops working), brings an `out` seat back to `status: "in"` (waited for starting from the open turn), and records `used_at` in room status.
- Any choice sealed on the open turn with the old key still counts when the turn closes, but cannot be read via `GET /rooms/:code` using the new key.
- Re-sending the same `rejoin_code` with the same `key` safely returns `200 OK` with the seat.
- `200 OK`: same credential response shape as `POST /rooms/:code/join`.
- Errors: `400`, `401 invalid_rejoin_code`, `404 room_not_found`, `409 rejoin_code_used` / `room_finished` / `key_already_in_use` / `rejoin_rejected`, `410 rejoin_code_expired`, `413`, `415`.

---

## Complete Error Reference

All errors return `{ "error": "<code>", "message": "..." }` with `Cache-Control: no-store`.

| Status | Error Code | Meaning |
| :---: | --- | --- |
| `400` | `cannot_drop_self` | Called `/drop` on your own seat (use `/leave`) |
| `400` | `cannot_rejoin_self` | Requested a rejoin code for your own seat |
| `400` | `choice_too_deep` | `choice` JSON nesting depth exceeds 8 |
| `400` | `invalid_body` | JSON body is not an object or could not be read |
| `400` | `invalid_choice` | `choice` missing, `null`, non-serializable, or contains non-finite number (`1e999`, `Infinity`, `NaN`) |
| `400` | `invalid_content_length` | Malformed `Content-Length` header |
| `400` | `invalid_json` | Missing, empty, or syntactically invalid JSON |
| `400` | `invalid_key_format` | Optional client `key` is not 43 base64url chars |
| `400` | `invalid_max_players` | `max_players` not an integer in `2..6` |
| `400` | `invalid_nickname` | Empty, >24 chars, >64 UTF-8 bytes, or contains control/invisible/bidi chars |
| `400` | `invalid_query` | Unsupported or out-of-range `after` / `limit` query param |
| `400` | `invalid_rejoin_code` | Malformed `rejoin_code` string format |
| `400` | `invalid_room_code` | Room code is not 6 valid alphabet chars |
| `400` | `invalid_seat` | `:seat` path parameter not an integer in `1..6` |
| `400` | `invalid_turn` | `:turn` path parameter not an integer in `1..1000` |
| `400` | `invalid_turn_ttl` | `turn_ttl_seconds` not an integer in `1..2592000` |
| `400` | `invalid_utf8` | Request body is not valid UTF-8 |
| `400` | `unknown_field` | Request JSON object contains an unexpected property |
| `401` | `invalid_key` | Bearer token format invalid or key does not match any seat in room |
| `401` | `invalid_passphrase` | Room creation passphrase does not match `CREATE_PASSPHRASE` |
| `401` | `invalid_rejoin_code` | Rejoin code does not match any active/recent code in room |
| `401` | `missing_key` | `Authorization: Bearer <key>` header omitted |
| `401` | `missing_passphrase` | `passphrase` omitted or empty on `POST /rooms` |
| `403` | `drop_not_allowed` | Caller is not host and target has `< 2` consecutive missed turns |
| `403` | `host_only` | Only the current host can call `/start` |
| `403` | `rejoin_code_not_allowed` | Non-host requested a rejoin code for a non-host seat |
| `403` | `seat_out` | Caller's seat is marked `out` and cannot act |
| `403` | `turn_sealed` | Requested turn is still open; choices are sealed |
| `404` | `not_found` | Unknown URL path |
| `404` | `room_not_found` | Room code does not exist |
| `404` | `seat_not_found` | Seat does not exist in this room |
| `404` | `turn_not_found` | Closed turn not found |
| `405` | `method_not_allowed` | Unsupported HTTP method (`Allow` header lists valid methods) |
| `409` | `host_cannot_leave_lobby` | Host attempted to leave before game started |
| `409` | `join_rejected` | Fallback join conflict |
| `409` | `key_already_in_use` | Rejoin client `key` already belongs to another seat in room |
| `409` | `leave_rejected` | Fallback leave conflict |
| `409` | `need_more_players` | Fewer than 2 players in lobby when starting |
| `409` | `nickname_taken` | Nickname already in use in room (case- and NFC-insensitive) |
| `409` | `rejoin_code_used` | Rejoin code already redeemed with a different key |
| `409` | `rejoin_rejected` | Fallback rejoin conflict |
| `409` | `room_already_started` | Room is no longer in `lobby` |
| `409` | `room_finished` | Room is finished (all seats left or reached 1000 turns) |
| `409` | `room_full` | Room already has `max_players` seated |
| `409` | `room_not_started` | Choice submitted while room is still in `lobby` |
| `409` | `seat_already_out` | Seat is already `out` |
| `409` | `turn_closed` | Turn already closed (all answered or deadline passed) |
| `409` | `turn_not_open` | Choice submitted for a future turn |
| `410` | `rejoin_code_expired` | Rejoin code exceeded its 24-hour lifetime |
| `413` | `choice_too_large` | Serialized `choice` exceeds 4096 UTF-8 bytes |
| `413` | `payload_too_large` | Request body exceeds 8192 bytes (or >256 bytes on bodyless POST) |
| `414` | `uri_too_long` | URL pathname exceeds 128 characters |
| `415` | `unsupported_media_type` | `Content-Type` is not `application/json` |
| `500` | `internal_error` | Unexpected internal error |
| `503` | `room_creation_disabled` | `CREATE_PASSPHRASE` secret is not configured |
| `503` | `room_limit_reached` | Server is at its 200-room cap after stale cleanup |

---

## Limits

| Limit | Value |
| --- | --- |
| Active rooms cap | `200` |
| Stale room deletion per `POST /rooms` | up to `5` rooms quiet/ended `> 60 days` (never with a future `turn_deadline`) |
| Players per room | `2` to `6` |
| Max turns per room | `1000` |
| Turn duration (`turn_ttl_seconds`) | `1` to `2592000` (30 days; default `86400`) |
| Rejoin code lifetime | `24 hours`, single-use (safe idempotent replay with same key) |
| Consecutive missed turns for non-host drop | `2` |
| Client-supplied seat key | exact 43 base64url chars (32 random bytes) |
| Nickname length | `1..24` chars, max `64` UTF-8 bytes, plain text only |
| Request body cap (stream-enforced) | `8192` bytes (8 KiB) |
| Serialized `choice` JSON cap | `4096` bytes (4 KiB), non-`null`, finite numbers only, max depth `8` |
| URL path length cap | `128` chars |
| `GET /turns` page `limit` | `1..100` (default `50`) |

---

## File Layout

```text
online/
├── .dev.vars.example                    # Made-up local passphrase template (copy to gitignored .dev.vars)
├── migrations/
│   └── 0001_init.sql                    # D1 schema (rooms, players, pending_choices, closed_turns, rejoin_codes)
├── src/
│   ├── constants.js                     # Protocol constants and size/rate limits
│   ├── crypto.js                        # Web Crypto helpers (codes, seed, roll, keys, SHA-256, timing-safe eq)
│   ├── format.js                        # JSON payload formatters and ETag builders
│   ├── http.js                          # HTTP responses, CORS, ETag matcher, bounded body readers
│   ├── validation.js                    # Input, nickname, choice (finite/depth), key, and query validation
│   ├── worker.js                        # Zero-dependency Cloudflare Worker entry point & router
│   ├── db/
│   │   ├── rooms.js                     # Create (cap + stale cleanup), idempotent join, start, status read
│   │   ├── seats-leave.js               # Leave and drop atomic batches
│   │   ├── seats-rejoin.js              # Rejoin code issuance and redemption atomic batches
│   │   ├── turns-sql.js                 # Shared SQL builders for atomic turn closing, rolls, and streaks
│   │   └── turns.js                     # Submit choice and closed-turn readers
│   └── handlers/
│       ├── rooms.js                     # Room lifecycle HTTP handlers
│       ├── seats-leave.js               # Leave and drop HTTP handlers
│       ├── seats-rejoin.js              # Rejoin code and rejoin HTTP handlers
│       └── turns.js                     # Choice submit and closed-turn HTTP handlers
├── test/
│   ├── helpers.js                       # Shared local D1 + DB-call counting test harness
│   ├── rooms-and-auth.test.js           # Health, room creation/join/start, falsy choices, key auth
│   ├── sealed-and-own-choice.test.js    # Sealed choices, own-choice visibility, ETags, pre-close roll privacy
│   ├── concurrency-and-deadlines.test.js# Concurrent answers, racing rolls, late answers, pagination
│   ├── rejoin.test.js                   # Client keys, idempotent join/rejoin, rejoin codes, anti-peek
│   ├── leave-and-drop.test.js           # Lobby/active leave & drop, dynamic host, 2-miss drop, drop race
│   ├── validation-and-passphrase.test.js# Passphrase, 1e999, invisible/bidi nicknames, accents/emoji, limits
│   ├── capacity-and-cleanup.test.js     # 60-day cascade cleanup across all tables and 200-room cap race
│   └── e2e-runtime.test.js              # End-to-end workerd isolate + wrangler local D1 migration test
├── package.json
├── wrangler.toml
└── README.md
```
