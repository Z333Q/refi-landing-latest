/*
  # Close client read access to contact submissions

  1. Security
    - Drop the policy keyed on an unverified JWT email claim
    - Revoke SELECT/UPDATE/DELETE from anon and authenticated (forms only insert)
*/

DROP POLICY IF EXISTS "Admin can read submissions" ON public.contact_submissions;

REVOKE SELECT, UPDATE, DELETE ON public.contact_submissions FROM anon, authenticated;

GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_submissions TO service_role;
