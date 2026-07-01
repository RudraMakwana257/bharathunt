import { NextResponse } from "next/server";
import { revalidateTag, unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { productSchema, slugify } from "@/lib/validations";
import { checkRateLimit, validateRequestOrigin } from "@/lib/rate-limit";

const getCachedProducts = unstable_cache(
  async (category: string, sort: string, page: number, limit: number) => {
    const supabase = createPublicClient();
    let query = supabase
      .from("products")
      .select("slug, name, tagline, hero_image_url, category, upvote_count, pricing_type, published_at, trend_score, creator:profiles!products_creator_id_fkey(username, display_name, avatar_url)", { count: "exact" })
      .eq("status", "published");

    if (category) query = query.eq("category", category);

    switch (sort) {
      case "trending": query = query.order("trend_score", { ascending: false }); break;
      case "upvotes": query = query.order("upvote_count", { ascending: false }); break;
      default: query = query.order("published_at", { ascending: false });
    }

    const offset = (page - 1) * limit;
    const { data, count } = await query.range(offset, offset + limit - 1);
    return { data: data ?? [], count: count ?? 0 };
  },
  ["products-list"],
  { revalidate: 60, tags: ["products-list"] },
);

export async function POST(request: Request) {
  if (!validateRequestOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = await checkRateLimit(user.id, "product_create", 3, 3600);
  if (!allowed) {
    return NextResponse.json({ error: "Too many products. Try again later." }, { status: 429 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const product = parsed.data;
  let slug = slugify(product.name);

  const { data: existing } = await supabase
    .from("products")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      creator_id: user.id,
      slug,
      name: product.name,
      tagline: product.tagline,
      description: product.description || null,
      hero_image_url: product.hero_image_url || null,
      screenshot_urls: product.screenshot_urls || [],
      video_url: product.video_url || null,
      website_url: product.website_url || null,
      github_url: product.github_url || null,
      pricing_type: product.pricing_type,
      pricing_amount: product.pricing_type === "free" ? null : (product.pricing_amount ?? null),
      category: product.category,
      tags: product.tags || [],
      status: product.status ?? "draft",
      published_at: product.status === "published" ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase
    .from("product_events")
    .insert({ product_id: data.id, event_type: "product_create", user_id: user.id });

  if (product.status === "published") {
    revalidateTag("products-list");
    revalidateTag("trending");
  }

  return NextResponse.json({ data }, { status: 201 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 12));
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") || "newest";

  const { data, count } = await getCachedProducts(category, sort, page, limit);

  return NextResponse.json({
    data,
    meta: { total: count, page, limit, hasMore: (page * limit) < count },
  });
}
