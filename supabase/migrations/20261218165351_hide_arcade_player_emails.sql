/*
  # Keep arcade player emails out of the public read path

  1. Security
    - Revoke table-wide SELECT from anon and authenticated
    - Re-grant SELECT on the display columns only (no email)
    - Players keep full read of their own row via a column-limited grant is not possible,
      so the email column stays operator-only (service role).
*/

REVOKE SELECT ON public.arcade_players FROM anon, authenticated;

GRANT SELECT (id, username, created_at, last_played_at) ON public.arcade_players TO anon, authenticated;
