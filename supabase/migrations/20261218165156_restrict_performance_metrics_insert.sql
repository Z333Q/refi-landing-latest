/*
  # Prevent clients from inserting performance metrics

  1. Security
    - Drop the always-true INSERT policy for authenticated users
    - Revoke INSERT from anon and authenticated; metrics are maintained by the operator
*/

DROP POLICY IF EXISTS "Only authenticated users can insert metrics" ON public.performance_metrics;

REVOKE INSERT ON public.performance_metrics FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.performance_metrics TO service_role;
