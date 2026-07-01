-- BharatHunt Seed Data
-- Run this in Supabase SQL Editor after migrations
-- Creates sample users, products, and interactions to preview the UI

-- ============================================================
-- 1. CREATE TEST USERS (bypasses trigger by inserting direct)
-- ============================================================
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, aud, role)
VALUES
  ('a0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'rahul@example.com', '', now(), '{"display_name":"Rahul Kumar","username":"rahulkumar"}', now(), now(), 'authenticated', 'authenticated'),
  ('a0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'priya@example.com', '', now(), '{"display_name":"Priya Sharma","username":"priyasharma"}', now(), now(), 'authenticated', 'authenticated'),
  ('a0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'arjun@example.com', '', now(), '{"display_name":"Arjun Patel","username":"arjunpatel"}', now(), now(), 'authenticated', 'authenticated'),
  ('a0000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'ananya@example.com', '', now(), '{"display_name":"Ananya Reddy","username":"ananyareddy"}', now(), now(), 'authenticated', 'authenticated'),
  ('a0000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000', 'vikram@example.com', '', now(), '{"display_name":"Vikram Singh","username":"vikramsingh"}', now(), now(), 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- The trigger handle_new_user() should auto-create profiles.
-- If it doesn't (e.g. trigger disabled), uncomment:
-- INSERT INTO profiles (id, username, display_name) VALUES
--   ('a0000000-0000-0000-0000-000000000001', 'rahulkumar', 'Rahul Kumar'),
--   ('a0000000-0000-0000-0000-000000000002', 'priyasharma', 'Priya Sharma'),
--   ('a0000000-0000-0000-0000-000000000003', 'arjunpatel', 'Arjun Patel'),
--   ('a0000000-0000-0000-0000-000000000004', 'ananyareddy', 'Ananya Reddy'),
--   ('a0000000-0000-0000-0000-000000000005', 'vikramsingh', 'Vikram Singh')
-- ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. CREATE SAMPLE PRODUCTS
-- ============================================================
INSERT INTO products (id, creator_id, slug, name, tagline, description, pricing_type, pricing_amount, category, tags, status, trend_score, popularity_score, view_count, upvote_count, comment_count, feedback_count, share_count, bookmark_count, avg_rating, published_at, created_at, updated_at)
VALUES
  (
    'p1000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'finsight',
    'FinSight',
    'AI-powered expense tracking for Indian freelancers and creators.',
    'FinSight connects to your UPI, bank accounts, and payment gateways to automatically categorise every transaction. Built for Indian freelancers who juggle multiple income streams.

Features:
- Auto-categorisation of UPI transactions
- GST-ready invoice generation
- Income tax estimation (New & Old regime)
- Multi-platform: Web + Android + iOS',
    'freemium', 0, 'saas', ARRAY['fintech', 'accounting', 'ai'], 'published',
    92, 85, 1420, 128, 34, 18, 56, 42, 4.3,
    now() - interval '14 days', now() - interval '14 days', now() - interval '14 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000002',
    'bhashini-translate',
    'Bhashini Translate',
    'Real-time Indian language translation API for your app or website.',
    'Bhashini Translate is a developer-first translation API supporting 22 Indian languages. Built on top of the government Bhashini project with additional optimisations for regional dialects.

Supports:
- 22 Indian languages including Maithili, Dogri, and Bodo
- Real-time speech-to-text in 12 languages
- OCR for Indian scripts
- SDKs for JS, Python, Ruby, Go',
    'paid', 999, 'ai_tool', ARRAY['nlp', 'api', 'languages'], 'published',
    88, 72, 980, 94, 27, 14, 42, 31, 4.6,
    now() - interval '10 days', now() - interval '10 days', now() - interval '10 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000003',
    'eve-ai-closet',
    'Eve — AI Closet',
    'Your personal AI stylist that curates outfits from your existing wardrobe.',
    'Eve learns your style preferences, scans your wardrobe photos, and suggests outfit combinations based on the weather, occasion, and your calendar.

No more spending 20 minutes deciding what to wear. Just open Eve, see what it recommends, and get dressed.

Integrates with Myntra, Ajio, and Tata Cliq for "complete the look" suggestions.',
    'free', null, 'mobile_app', ARRAY['fashion', 'ai', 'lifestyle'], 'published',
    75, 90, 2100, 156, 41, 22, 78, 53, 4.1,
    now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000004',
    'sabzi-se',
    'Sabzi.se',
    'Weekly vegetable subscription with hyperlocal delivery in 30 min.',
    'Sabzi.se connects you directly with local mandi vendors. No middlemen, no markup. Choose your weekly vegetable box and get it delivered within 30 minutes.

Available in: Bengaluru, Hyderabad, Chennai, Pune, Delhi-NCR

Each box is hand-picked and packed within 4 hours of harvest. We track freshness from farm to fridge.',
    'paid', 349, 'mobile_app', ARRAY['groceries', 'delivery', 'local'], 'published',
    70, 65, 1560, 82, 19, 11, 34, 25, 4.5,
    now() - interval '5 days', now() - interval '5 days', now() - interval '5 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000005',
    'desi-devtools',
    'Desi DevTools',
    'VS Code extension pack for Indian developers — 12 essential tools.',
    'A curated collection of 12 VS Code extensions that every Indian developer needs:

1. UPI Payment Snippet Generator
2. Aadhaar Masking (for screenshots)
3. Hindi/English Toggle Comments
4. Rupee Symbol Formatter
5. Indian Timezone Converter
6. ISD Code Autocomplete
7. PAN Number Validator
8. GST Number Formatter
9. IFSC Code Lookup
10. Indian Address Formatter
11. Railway PNR Checker (status bar)
12. Chai Break Reminder ⏱️',
    'free', null, 'chrome_extension', ARRAY['developer-tools', 'productivity', 'india'], 'published',
    65, 55, 890, 67, 22, 9, 28, 18, 4.4,
    now() - interval '3 days', now() - interval '3 days', now() - interval '3 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000006',
    'a0000000-0000-0000-0000-000000000001',
    'medhak',
    'Medhak AI',
    'AI co-pilot for doctors — transcribes, summarises, and structures patient notes.',
    'Medhak listens to doctor-patient conversations and automatically generates structured clinical notes. Integrates with all major hospital management systems in India.

- Supports English + Hindi code-switching
- Ayurveda and Unani medicine modules
- Prescription auto-generation with ICD-11 codes
- Integration with Practo, 1mg, PharmEasy APIs',
    'paid', 2499, 'ai_tool', ARRAY['healthcare', 'ai', 'productivity'], 'published',
    60, 48, 720, 43, 15, 7, 22, 14, 4.2,
    now() - interval '2 days', now() - interval '2 days', now() - interval '2 days'
  ),
  (
    'p1000000-0000-0000-0000-000000000007',
    'a0000000-0000-0000-0000-000000000003',
    'ragpickers-ui',
    'Ragpickers UI',
    'Open-source React component library inspired by Indian design aesthetics.',
    'Ragpickers UI is a React component library that brings Indian design sensibilities to the web. Vibrant colours, fluid typography (Devanagari + Latin), and patterns inspired by Indian textiles and architecture.

Includes:
- 40+ components
- Built with Radix + Tailwind
- Accessible by default
- Figma design kit included
- Dual language support built-in',
    'free', null, 'ui_kit', ARRAY['react', 'ui-library', 'open-source'], 'published',
    55, 42, 540, 51, 18, 8, 20, 16, 4.7,
    now() - interval '1 day', now() - interval '1 day', now() - interval '1 day'
  ),
  (
    'p1000000-0000-0000-0000-000000000008',
    'a0000000-0000-0000-0000-000000000002',
    'chai-backend',
    'Chai 🫖 Backend',
    'Node.js backend framework with zero-config Indian payment gateways.',
    'Chai Backend is a Node.js framework that comes with pre-configured integrations for Razorpay, Cashfree, PayU, and PhonePe — so you can start accepting payments in minutes instead of days.

Other built-in features:
- Aadhaar eSign integration
- PAN and GST verification
- Indian address autocomplete (Postal PIN db)
- UPI Intent / Collect / QR generation
- E-way bill generation for logistics',
    'freemium', 0, 'open_source', ARRAY['nodejs', 'payments', 'framework'], 'published',
    50, 38, 410, 36, 12, 5, 16, 10, 4.0,
    now() - interval '12 hours', now() - interval '12 hours', now() - interval '12 hours'
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 3. SEED UPVOTES (spread across users and products)
-- ============================================================
INSERT INTO upvotes (product_id, user_id)
SELECT p.id, u.id
FROM (VALUES
  ('p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002'),
  ('p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003'),
  ('p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004'),
  ('p1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001'),
  ('p1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000004'),
  ('p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001'),
  ('p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002'),
  ('p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004'),
  ('p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000005'),
  ('p1000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001'),
  ('p1000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000003'),
  ('p1000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002'),
  ('p1000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000004'),
  ('p1000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000005'),
  ('p1000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001'),
  ('p1000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000002'),
  ('p1000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000004'),
  ('p1000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001'),
  ('p1000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000005')
) AS seed(product_id, user_id)
CROSS JOIN LATERAL (SELECT id FROM products WHERE id = seed.product_id) p
CROSS JOIN LATERAL (SELECT id FROM auth.users WHERE id = seed.user_id) u
ON CONFLICT DO NOTHING;

-- ============================================================
-- 4. SEED COMMENTS
-- ============================================================
INSERT INTO comments (id, product_id, user_id, body, created_at)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'Been using this for a month. The auto-categorisation of UPI transactions is surprisingly accurate. Saved me hours at tax time.', now() - interval '10 days'),
  ('c0000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'Does it support GST filing directly or just invoice generation?', now() - interval '9 days'),
  ('c0000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'The UI is clean. One thing missing: split expense tracking for group projects.', now() - interval '8 days'),
  ('c0000000-0000-0000-0000-000000000004', 'p1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005', 'Used this for a multilingual chatbot project. The Bodo and Maithili support is surprisingly good — better than Google Translate for those.', now() - interval '7 days'),
  ('c0000000-0000-0000-0000-000000000005', 'p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'My wife thought I hired a personal stylist. Great app!', now() - interval '5 days'),
  ('c0000000-0000-0000-0000-000000000006', 'p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'Would love to see a men''s version specifically for Indian wedding season outfits.', now() - interval '4 days'),
  ('c0000000-0000-0000-0000-000000000007', 'p1000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'The Chai Break Reminder extension is absolutely essential. I have it set to 11 AM and 4 PM.', now() - interval '2 days'),
  ('c0000000-0000-0000-0000-000000000008', 'p1000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000005', 'Finally! A component library that doesn''t look like it was designed in California.', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 5. SEED FEEDBACK
-- ============================================================
INSERT INTO feedback (id, product_id, user_id, loved, didnt_work, suggestion, rating, created_at)
VALUES
  ('f0000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000005',
   'The auto-categorisation is magic. It correctly identified a payment to "Chai Sutta" as food and "UrbanClap" as services.',
   'The mobile app crashes when I try to export PDF invoices for months with more than 50 transactions.',
   'Add a dark mode and the ability to split a single UPI transaction across multiple categories.',
   4, now() - interval '6 days'),
  ('f0000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
   'Latency is impressive — under 200ms for Hindi-English translation. The SDK docs are well written.',
   'The speech-to-text for Tamil is significantly worse than for Hindi. False positives on common words.',
   'Add a playground/console on the website so devs can test before signing up.',
   3, now() - interval '5 days'),
  ('f0000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000005',
   'The weather-based outfit suggestions are surprisingly accurate. It knew it was raining in Bangalore before I did.',
   'It sometimes suggests outfits that are in the laundry. Would be great to mark items as unavailable.',
   'Add a "packing list" feature for trips. I always forget something.',
   5, now() - interval '3 days')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 6. SEED PRODUCT EVENTS (views)
-- ============================================================
DO $$
DECLARE
  pid uuid;
BEGIN
  FOR pid IN SELECT id FROM products LOOP
    INSERT INTO product_events (product_id, event_type, ip_address, created_at)
    SELECT pid, 'view', '203.0.113.' || ceil(random() * 254)::int, now() - (random() * interval '14 days')
    FROM generate_series(1, 40 + ceil(random() * 80)::int);
  END LOOP;
END $$;

-- ============================================================
-- 7. UPDATE COUNTS TO MATCH SEEDED DATA
-- ============================================================
DO $$
DECLARE
  pid uuid;
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM products LOOP
    UPDATE products p
    SET upvote_count  = (SELECT count(*) FROM upvotes u WHERE u.product_id = r.id),
        comment_count = (SELECT count(*) FROM comments c WHERE c.product_id = r.id),
        feedback_count= (SELECT count(*) FROM feedback f WHERE f.product_id = r.id),
        view_count    = (SELECT count(*) FROM product_events e WHERE e.product_id = r.id AND e.event_type = 'view'),
        avg_rating    = COALESCE((SELECT round(avg(rating)::numeric, 1) FROM feedback f WHERE f.product_id = r.id), 0),
        share_count   = ceil(random() * 80)::int,
        bookmark_count= ceil(random() * 50)::int
    WHERE p.id = r.id;
  END LOOP;
END $$;
