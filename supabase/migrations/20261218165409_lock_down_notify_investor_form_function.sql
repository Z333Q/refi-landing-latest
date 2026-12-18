/*
  # Lock down the investor notification trigger function

  1. Security
    - Pin search_path so the SECURITY DEFINER body cannot resolve against another schema
    - Revoke EXECUTE from PUBLIC, anon and authenticated (it is a trigger function)
*/

CREATE OR REPLACE FUNCTION public.notify_investor_form_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  request_id bigint;
  function_url text;
BEGIN
  function_url := current_setting('app.settings.supabase_url', true) || '/functions/v1/notify-investor-form';

  SELECT
    net.http_post(
      url := function_url,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
      ),
      body := jsonb_build_object('record', to_jsonb(NEW))
    ) INTO request_id;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_investor_form_submission() FROM PUBLIC, anon, authenticated;
