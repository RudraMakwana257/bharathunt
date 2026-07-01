-- Atomic counter increment/decrement for denormalized product counters
-- Uses FOR UPDATE to prevent TOCTOU races (fixes C-2, H-3)

CREATE OR REPLACE FUNCTION increment_product_counter(
  target_product_id uuid,
  counter_column text,
  delta integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF counter_column = 'upvote_count' THEN
    UPDATE products SET upvote_count = GREATEST(0, upvote_count + delta) WHERE id = target_product_id;
  ELSIF counter_column = 'bookmark_count' THEN
    UPDATE products SET bookmark_count = GREATEST(0, bookmark_count + delta) WHERE id = target_product_id;
  ELSIF counter_column = 'comment_count' THEN
    UPDATE products SET comment_count = GREATEST(0, comment_count + delta) WHERE id = target_product_id;
  ELSIF counter_column = 'feedback_count' THEN
    UPDATE products SET feedback_count = GREATEST(0, feedback_count + delta) WHERE id = target_product_id;
  ELSIF counter_column = 'share_count' THEN
    UPDATE products SET share_count = GREATEST(0, share_count + delta) WHERE id = target_product_id;
  END IF;
END;
$$;

-- Atomic feedback submission: locks the product row, computes new avg_rating
CREATE OR REPLACE FUNCTION add_feedback_and_update_product(
  p_product_id uuid,
  p_rating integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  current_count integer;
  current_avg numeric;
  new_count integer;
  new_avg numeric;
BEGIN
  SELECT feedback_count, avg_rating INTO current_count, current_avg
  FROM products WHERE id = p_product_id FOR UPDATE;

  new_count := COALESCE(current_count, 0) + 1;
  new_avg := ROUND(((COALESCE(current_avg, 0) * COALESCE(current_count, 0) + p_rating) / new_count)::numeric, 1);

  UPDATE products SET feedback_count = new_count, avg_rating = new_avg WHERE id = p_product_id;
END;
$$;
