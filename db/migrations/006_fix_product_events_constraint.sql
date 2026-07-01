-- Add CHECK constraint to product_events.event_type to prevent arbitrary event injection

ALTER TABLE product_events DROP CONSTRAINT IF EXISTS product_events_event_type_check;

ALTER TABLE product_events ADD CONSTRAINT product_events_event_type_check
  CHECK (event_type IN (
    'view',
    'upvote',
    'unvote',
    'bookmark',
    'unbookmark',
    'comment',
    'feedback',
    'share',
    'report',
    'product_create',
    'image_upload'
  ));
