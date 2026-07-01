import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { checkFeedbackRateLimit, validateRequestOrigin } from "@/lib/rate-limit";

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
    .from("feedback")
    .select("*, user:profiles(username, display_name, avatar_url)", { count: "exact" })
    .eq("product_id", product.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data: data ?? [],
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

  const { data: product } = await supabase
    .from("products")
    .select("id, creator_id")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { data: existing } = await supabase
    .from("feedback")
    .select("id")
    .eq("product_id", product.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (product.creator_id === user.id) {
    return NextResponse.json(
      { error: "You cannot submit feedback for your own product" },
      { status: 403 },
    );
  }

  if (existing) {
    return NextResponse.json(
      { error: "You have already submitted feedback for this product" },
      { status: 409 },
    );
  }

  const rateAllowed = await checkFeedbackRateLimit(user.id, product.id);
  if (!rateAllowed) {
    return NextResponse.json({ error: "You can only submit feedback once per day" }, { status: 429 });
  }

  const body = await request.json();

  if (!body.rating || body.rating < 1 || body.rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
  }

  if (body.loved && body.loved.length > 300) {
    return NextResponse.json({ error: "Loved field must be under 300 characters" }, { status: 400 });
  }

  if (body.didnt_work && body.didnt_work.length > 300) {
    return NextResponse.json({ error: "Didn't work field must be under 300 characters" }, { status: 400 });
  }

  if (body.suggestion && body.suggestion.length > 300) {
    return NextResponse.json({ error: "Suggestion field must be under 300 characters" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("feedback")
    .insert({
      product_id: product.id,
      user_id: user.id,
      loved: body.loved ?? null,
      didnt_work: body.didnt_work ?? null,
      suggestion: body.suggestion ?? null,
      rating: body.rating,
    })
    .select("*, user:profiles(username, display_name, avatar_url)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.rpc("add_feedback_and_update_product", {
    p_product_id: product.id,
    p_rating: body.rating,
  });

  await supabase
    .from("product_events")
    .insert({ product_id: product.id, event_type: "feedback", user_id: user.id });

  if (product.creator_id !== user.id) {
    void supabase.from("notifications").insert({
      user_id: product.creator_id,
      type: "new_feedback",
      product_id: product.id,
      data: { rating: body.rating, loved: body.loved ?? null, didnt_work: body.didnt_work ?? null },
    });
  }

  revalidateTag(`product-${params.slug}`);
  return NextResponse.json({ data }, { status: 201 });
}
