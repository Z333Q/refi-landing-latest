/*
  # Prevent clients from updating performance metrics

  1. Security
    - Drop the always-true UPDATE policy for authenticated users
    - Revoke UPDATE from anon and authenticated
*/

DROP POLICY IF EXISTS "Only authenticated users can update metrics" ON public.performance_metrics;

REVOKE UPDATE ON public.performance_metrics FROM anon, authenticated;
