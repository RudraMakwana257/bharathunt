-- Fix RLS INSERT policies to enforce user_id ownership
-- Previously used auth.role() = 'authenticated' which allowed
-- any authenticated user to insert rows as any other user.
-- Now uses auth.uid() = <column> to enforce row ownership.

-- 1. Products: enforce creator_id = auth.uid()
DROP POLICY IF EXISTS "Authenticated users can create products" ON products;
CREATE POLICY "Users can create products"
  ON products FOR INSERT WITH CHECK (auth.uid() = creator_id);

-- 2. Upvotes: enforce user_id = auth.uid()
DROP POLICY IF EXISTS "Authenticated users can upvote" ON upvotes;
CREATE POLICY "Users can upvote"
  ON upvotes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. Comments: enforce user_id = auth.uid()
DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
CREATE POLICY "Users can create comments"
  ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Feedback: enforce user_id = auth.uid()
DROP POLICY IF EXISTS "Authenticated users can create feedback" ON feedback;
CREATE POLICY "Users can create feedback"
  ON feedback FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Bookmarks: enforce user_id = auth.uid()
DROP POLICY IF EXISTS "Authenticated users can bookmark" ON bookmarks;
CREATE POLICY "Users can bookmark"
  ON bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
