-- BharatHunt MVP Schema
-- Run this in Supabase SQL Editor

-- 1. Profiles (extends auth.users)
CREATE TABLE profiles (
  id            uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username      text UNIQUE NOT NULL,
  display_name  text NOT NULL,
  bio           text,
  avatar_url    text,
  website_url   text,
  twitter_handle text,
  created_at    timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'username', 'user_' || substr(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 2. Products
CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  slug            text UNIQUE NOT NULL,
  name            text NOT NULL CHECK (char_length(name) <= 60),
  tagline         text NOT NULL CHECK (char_length(tagline) <= 120),
  description     text,
  hero_image_url  text,
  screenshot_urls text[] DEFAULT '{}',
  video_url       text,
  website_url     text,
  github_url      text,
  pricing_type    text NOT NULL DEFAULT 'free'
                    CHECK (pricing_type IN ('free','freemium','paid')),
  pricing_amount  numeric,
  category        text NOT NULL,
  tags            text[] DEFAULT '{}',
  status          text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','published')),
  popularity_score  numeric DEFAULT 0,
  trend_score       numeric DEFAULT 0,
  view_count        integer DEFAULT 0,
  upvote_count      integer DEFAULT 0,
  comment_count     integer DEFAULT 0,
  feedback_count    integer DEFAULT 0,
  share_count       integer DEFAULT 0,
  bookmark_count    integer DEFAULT 0,
  report_count      integer DEFAULT 0,
  avg_rating        numeric,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published products are viewable by everyone"
  ON products FOR SELECT
  USING (status = 'published' OR auth.uid() = creator_id);

CREATE POLICY "Authenticated users can create products"
  ON products FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Creators can update their own products"
  ON products FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own products"
  ON products FOR DELETE USING (auth.uid() = creator_id);

CREATE INDEX idx_products_status_score ON products(status, popularity_score DESC);
CREATE INDEX idx_products_status_trend ON products(status, trend_score DESC);
CREATE INDEX idx_products_creator ON products(creator_id);
CREATE INDEX idx_products_category ON products(category) WHERE status = 'published';

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 3. Feedback
CREATE TABLE feedback (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  loved       text CHECK (char_length(loved) <= 300),
  didnt_work  text CHECK (char_length(didnt_work) <= 300),
  suggestion  text CHECK (char_length(suggestion) <= 300),
  rating      integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE(product_id, user_id)
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Feedback is viewable by everyone"
  ON feedback FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create feedback"
  ON feedback FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own feedback"
  ON feedback FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own feedback"
  ON feedback FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_feedback_product ON feedback(product_id, created_at DESC);

CREATE TRIGGER feedback_updated_at
  BEFORE UPDATE ON feedback
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 4. Upvotes
CREATE TABLE upvotes (
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
);

ALTER TABLE upvotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Upvotes are viewable by everyone"
  ON upvotes FOR SELECT USING (true);

CREATE POLICY "Authenticated users can upvote"
  ON upvotes FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can remove their own upvote"
  ON upvotes FOR DELETE USING (auth.uid() = user_id);

-- 5. Comments
CREATE TABLE comments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_id   uuid REFERENCES comments(id) ON DELETE CASCADE,
  body        text NOT NULL CHECK (char_length(body) <= 500),
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comments are viewable by everyone"
  ON comments FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON comments FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own comments"
  ON comments FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_comments_product ON comments(product_id, created_at DESC);

-- 6. Bookmarks
CREATE TABLE bookmarks (
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookmarks"
  ON bookmarks FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can bookmark"
  ON bookmarks FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can remove their own bookmark"
  ON bookmarks FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);

-- 7. Product Events (for view counting, trending score, rate limiting)
CREATE TABLE product_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid REFERENCES profiles(id) ON DELETE SET NULL,
  ip_address  text,
  event_type  text NOT NULL,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE product_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Product events are insertable by anyone"
  ON product_events FOR INSERT WITH CHECK (true);

CREATE POLICY "Product events are readable by everyone"
  ON product_events FOR SELECT USING (true);

CREATE INDEX idx_events_product_time ON product_events(product_id, created_at DESC);
CREATE INDEX idx_events_time ON product_events(created_at DESC);
CREATE INDEX idx_events_type_ip ON product_events(event_type, ip_address, created_at DESC);
CREATE INDEX idx_events_type_user ON product_events(event_type, user_id, created_at DESC) WHERE user_id IS NOT NULL;

-- RPC: increment product view count
CREATE OR REPLACE FUNCTION increment_view_count(target_product_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE products
  SET view_count = view_count + 1
  WHERE id = target_product_id;
END;
$$;

-- 8. Notifications
CREATE TABLE notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        text NOT NULL,
  product_id  uuid REFERENCES products(id) ON DELETE CASCADE,
  data        jsonb DEFAULT '{}',
  read        boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX idx_notifs_user_unread ON notifications(user_id, read) WHERE read = false;
