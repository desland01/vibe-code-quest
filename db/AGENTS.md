# Database map (code-tutor)

Interactive coding tutor progress, XP, leaderboards, and usage analytics (Postgres). Exclude auth/OTP/webhook internals and personal profile fields from agent_reader views.

Start by querying `agents.root` (`provider = 'truline'`), then `agents.tables`, `agents.columns`, and `agents.joins`. Query read-only views in `agents_views` as `agent_reader` rather than `public` base tables.

## Catalogued tables

| Table | Domain | Filter | Description |
|---|---|---|---|
| `progress` | learning | `TRUE` | Lesson and arcade completion progress records (pseudonymous user IDs). |
| `region_clicks` | analytics | `TRUE` | Aggregated UI/region interaction clicks. |
| `entitlements` | billing | `TRUE` | Plan access entitlements without payment secrets. |
| `usage_ledger` | usage | `TRUE` | Recorded AI tutor usage ledger entries. |
| `anon_usage` | usage | `TRUE` | Anonymous session usage counters. |
| `global_usage` | usage | `TRUE` | Global daily/period usage totals. |
| `guide_sessions` | learning | `TRUE` | Guided learning session metadata (non-PII). |
| `xp_awards` | gamification | `TRUE` | XP award ledger for completed exercises. |
| `leaderboard_entries` | gamification | `TRUE` | Public leaderboard standings. |
| `share_snapshots` | sharing | `TRUE` | Explicitly shared progress snapshots. |

## Excluded / private tables

- `profiles`: Contains user identity/contact PII; excluded from agent_reader.
- `otp_challenges`: Authentication one-time codes; strictly excluded.
- `processed_webhook_events`: Billing webhook idempotency internals.
- `usage_reservations`: Transient concurrency reservation locks.
- `leaderboard_write_limits`: Internal rate-limit state.

## Saved query recipes (`agents.root`)

- `skill/daily-lesson-progress`: Count completed lessons and XP awarded by day.
