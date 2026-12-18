/*
  # Prevent clients from deleting performance metrics

  1. Security
    - Drop the always-true DELETE policy for authenticated users
    - Revoke DELETE from anon and authenticated
*/

DROP POLICY IF EXISTS "Only authenticated users can delete metrics" ON public.performance_metrics;

REVOKE DELETE ON public.performance_metrics FROM anon, authenticated;
