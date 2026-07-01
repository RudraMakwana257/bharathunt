import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: productIds } = await supabase
    .from("products")
    .select("id")
    .eq("creator_id", user.id);

  const ids = productIds?.map((p) => p.id) ?? [];

  if (ids.length === 0) {
    return NextResponse.json({
      data: {
        total_products: 0,
        total_views: 0,
        total_upvotes: 0,
        total_comments: 0,
        total_feedback: 0,
        total_bookmarks: 0,
        total_shares: 0,
        today_upvotes: 0,
      },
    });
  }

  const { data: totals } = await supabase
    .from("products")
    .select("view_count, upvote_count, comment_count, feedback_count, bookmark_count, share_count")
    .in("id", ids);

  const aggregated = (totals ?? []).reduce(
    (acc, p) => ({
      total_views: acc.total_views + (p.view_count ?? 0),
      total_upvotes: acc.total_upvotes + (p.upvote_count ?? 0),
      total_comments: acc.total_comments + (p.comment_count ?? 0),
      total_feedback: acc.total_feedback + (p.feedback_count ?? 0),
      total_bookmarks: acc.total_bookmarks + (p.bookmark_count ?? 0),
      total_shares: acc.total_shares + (p.share_count ?? 0),
    }),
    { total_views: 0, total_upvotes: 0, total_comments: 0, total_feedback: 0, total_bookmarks: 0, total_shares: 0 },
  );

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const { count: todayUpvotes } = await supabase
    .from("product_events")
    .select("*", { count: "exact", head: true })
    .in("product_id", ids)
    .eq("event_type", "upvote")
    .gte("created_at", todayStart.toISOString());

  return NextResponse.json({
    data: {
      total_products: ids.length,
      ...aggregated,
      today_upvotes: todayUpvotes ?? 0,
    },
  });
}
