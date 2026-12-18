/*
  # Restrict arcade player profile creation to the signed-in player

  1. Security
    - Replace the always-true anon INSERT policy with one requiring id = auth.uid()
    - Revoke INSERT/UPDATE/DELETE from anon
*/

DROP POLICY IF EXISTS "Anyone can create a player profile" ON public.arcade_players;

CREATE POLICY "Players can create own profile"
  ON public.arcade_players
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

REVOKE INSERT, UPDATE, DELETE ON public.arcade_players FROM anon;
REVOKE DELETE ON public.arcade_players FROM authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.arcade_players TO service_role;
