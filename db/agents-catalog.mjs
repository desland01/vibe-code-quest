// Single source of truth for the code-tutor database AGENTS map (provider: truline).
export default {
  "PROVIDER": "truline",
  "VIEW_SCHEMA": "agents_views",
  "name": "code-tutor",
  "overview": "Interactive coding tutor progress, XP, leaderboards, and usage analytics (Postgres). Exclude auth/OTP/webhook internals and personal profile fields from agent_reader views.",
  "tables": [
    {
      "name": "progress",
      "domain": "learning",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Lesson and arcade completion progress records (pseudonymous user IDs)."
    },
    {
      "name": "region_clicks",
      "domain": "analytics",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Aggregated UI/region interaction clicks."
    },
    {
      "name": "entitlements",
      "domain": "billing",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Plan access entitlements without payment secrets."
    },
    {
      "name": "usage_ledger",
      "domain": "usage",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Recorded AI tutor usage ledger entries."
    },
    {
      "name": "anon_usage",
      "domain": "usage",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Anonymous session usage counters."
    },
    {
      "name": "global_usage",
      "domain": "usage",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Global daily/period usage totals."
    },
    {
      "name": "guide_sessions",
      "domain": "learning",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Guided learning session metadata (non-PII)."
    },
    {
      "name": "xp_awards",
      "domain": "gamification",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "XP award ledger for completed exercises."
    },
    {
      "name": "leaderboard_entries",
      "domain": "gamification",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Public leaderboard standings."
    },
    {
      "name": "share_snapshots",
      "domain": "sharing",
      "primaryKey": "id",
      "rowFilter": "TRUE",
      "description": "Explicitly shared progress snapshots."
    }
  ],
  "excluded": {
    "profiles": "Contains user identity/contact PII; excluded from agent_reader.",
    "otp_challenges": "Authentication one-time codes; strictly excluded.",
    "processed_webhook_events": "Billing webhook idempotency internals.",
    "usage_reservations": "Transient concurrency reservation locks.",
    "leaderboard_write_limits": "Internal rate-limit state."
  },
  "joins": [
    {
      "name": "xp_to_leaderboard",
      "from": "xp_awards",
      "to": "leaderboard_entries",
      "type": "LEFT JOIN",
      "sql": "xp_awards.user_id = leaderboard_entries.user_id",
      "description": "Connect XP awards to public leaderboard totals."
    }
  ],
  "skills": [
    {
      "name": "daily-lesson-progress",
      "description": "Count completed lessons and XP awarded by day.",
      "uses": [
        "agents_views.progress",
        "agents_views.xp_awards"
      ]
    }
  ]
}
