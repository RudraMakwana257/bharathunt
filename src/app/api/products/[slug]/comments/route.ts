import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, validateRequestOrigin } from "@/lib/rate-limit";

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
  const offset = (page - 1) * limit;

  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { data, count, error } = await supabase
    .from("comments")
    .select("*, user:profiles(username, display_name, avatar_url)", { count: "exact" })
    .eq("product_id", product.id)
    .is("parent_id", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const comments = await Promise.all(
    (data ?? []).map(async (comment) => {
      const { data: replies } = await supabase
        .from("comments")
        .select("*, user:profiles(username, display_name, avatar_url)")
        .eq("parent_id", comment.id)
        .order("created_at", { ascending: true });

      return { ...comment, replies: replies ?? [] };
    }),
  );

  return NextResponse.json({
    data: comments,
    meta: { total: count ?? 0, page, limit, hasMore: offset + limit < (count ?? 0) },
  });
}

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  if (!validateRequestOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = await checkRateLimit(user.id, "comment", 5, 60);
  if (!allowed) {
    return NextResponse.json({ error: "Too many comments. Try again later." }, { status: 429 });
  }

  const { data: product } = await supabase
    .from("products")
    .select("id, creator_id")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const body = await request.json();

  if (!body.body || typeof body.body !== "string" || body.body.trim().length === 0) {
    return NextResponse.json({ error: "Comment body is required" }, { status: 400 });
  }

  if (Array.from(body.body).length > 500) {
    return NextResponse.json({ error: "Comment must be under 500 characters" }, { status: 400 });
  }

  if (body.parent_id) {
    const { data: parent } = await supabase
      .from("comments")
      .select("id")
      .eq("id", body.parent_id)
      .maybeSingle();

    if (!parent) {
      return NextResponse.json({ error: "Parent comment not found" }, { status: 404 });
    }
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      product_id: product.id,
      user_id: user.id,
      body: body.body.trim(),
      parent_id: body.parent_id ?? null,
    })
    .select("*, user:profiles(username, display_name, avatar_url)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.rpc("increment_product_counter", {
    target_product_id: product.id,
    counter_column: "comment_count",
    delta: 1,
  });

  await supabase
    .from("product_events")
    .insert({ product_id: product.id, event_type: "comment", user_id: user.id });

  let notifyUserId = product.creator_id;
  if (body.parent_id) {
    const { data: parentComment } = await supabase
      .from("comments")
      .select("user_id")
      .eq("id", body.parent_id)
      .maybeSingle();
    if (parentComment) {
      notifyUserId = parentComment.user_id;
    }
  }

  if (notifyUserId && notifyUserId !== user.id) {
    void supabase.from("notifications").insert({
      user_id: notifyUserId,
      type: "new_comment",
      product_id: product.id,
      data: { comment_id: data.id, comment_body: data.body.slice(0, 100) },
    });
  }

  revalidateTag(`product-${params.slug}`);
  return NextResponse.json({ data }, { status: 201 });
}
