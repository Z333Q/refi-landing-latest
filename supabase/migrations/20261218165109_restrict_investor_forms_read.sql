/*
  # Close client read access to investor form submissions

  1. Security
    - Drop the policy that let every signed-in account read all investor submissions
    - Revoke SELECT/UPDATE/DELETE from anon and authenticated (the form only inserts)
*/

DROP POLICY IF EXISTS "Authenticated users can view all submissions" ON public.investor_forms;

REVOKE SELECT, UPDATE, DELETE ON public.investor_forms FROM anon, authenticated;

GRANT INSERT ON public.investor_forms TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investor_forms TO service_role;
