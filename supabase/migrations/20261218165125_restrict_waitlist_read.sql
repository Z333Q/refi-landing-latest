/*
  # Close client read access to the waitlist

  1. Security
    - Drop the policy that let every signed-in account read all waitlist emails
    - Revoke SELECT/UPDATE/DELETE from anon and authenticated (sign-up only inserts)
*/

DROP POLICY IF EXISTS "Authenticated users can read waitlist" ON public.waitlist;

REVOKE SELECT, UPDATE, DELETE ON public.waitlist FROM anon, authenticated;

GRANT INSERT ON public.waitlist TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.waitlist TO service_role;
