-- BharatHunt Scoring System
-- Run this in Supabase SQL Editor after 001_schema.sql

-- Enable pg_cron for scheduling score calculations
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Drop existing if re-running
DROP FUNCTION IF EXISTS calculate_product_scores CASCADE;

-- Score calculation function (bulk update all published products)
CREATE OR REPLACE FUNCTION calculate_product_scores()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE products p
  SET
    popularity_score = COALESCE((
      SELECT
        (COUNT(*) FILTER (WHERE pe.event_type = 'view')) * 1
        + (COUNT(*) FILTER (WHERE pe.event_type = 'upvote') - COUNT(*) FILTER (WHERE pe.event_type = 'unvote')) * 3
        + (COUNT(*) FILTER (WHERE pe.event_type = 'comment')) * 5
        + (COUNT(*) FILTER (WHERE pe.event_type = 'share')) * 6
        + (COUNT(*) FILTER (WHERE pe.event_type = 'bookmark') - COUNT(*) FILTER (WHERE pe.event_type = 'unbookmark')) * 4
        + (COUNT(*) FILTER (WHERE pe.event_type = 'feedback')) * 10
        - (COUNT(*) FILTER (WHERE pe.event_type = 'report')) * 15
      FROM product_events pe
      WHERE pe.product_id = p.id
    ), 0),
    trend_score = COALESCE((
      SELECT
        (COUNT(*) FILTER (WHERE pe.event_type = 'view')) * 1
        + (COUNT(*) FILTER (WHERE pe.event_type = 'upvote') - COUNT(*) FILTER (WHERE pe.event_type = 'unvote')) * 3
        + (COUNT(*) FILTER (WHERE pe.event_type = 'comment')) * 5
        + (COUNT(*) FILTER (WHERE pe.event_type = 'share')) * 6
        + (COUNT(*) FILTER (WHERE pe.event_type = 'bookmark') - COUNT(*) FILTER (WHERE pe.event_type = 'unbookmark')) * 4
        + (COUNT(*) FILTER (WHERE pe.event_type = 'feedback')) * 10
        - (COUNT(*) FILTER (WHERE pe.event_type = 'report')) * 15
      FROM product_events pe
      WHERE pe.product_id = p.id
        AND pe.created_at >= NOW() - INTERVAL '24 hours'
    ), 0)
  WHERE p.status = 'published';
END;
$$;

-- Purge events older than 7 days (not used in any score calculation)
CREATE OR REPLACE FUNCTION purge_old_events()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  DELETE FROM product_events
  WHERE created_at < NOW() - INTERVAL '7 days';
END;
$$;

-- Schedule score calculation every 15 minutes via pg_cron
SELECT cron.schedule(
  'calculate-scores',
  '*/15 * * * *',
  $$SELECT calculate_product_scores()$$
);

-- Schedule event purge daily at 2am
SELECT cron.schedule(
  'purge-old-events',
  '0 2 * * *',
  $$SELECT purge_old_events()$$
);
