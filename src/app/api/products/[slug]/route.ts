import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productSchema, slugify } from "@/lib/validations";

export async function PATCH(request: Request, { params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("products")
    .select("creator_id, slug, published_at")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.creator_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
  let slug = params.slug;

  if (product.name && slugify(product.name) !== existing.slug) {
    slug = slugify(product.name);
    const { data: slugConflict } = await supabase
      .from("products")
      .select("slug")
      .eq("slug", slug)
      .neq("slug", params.slug)
      .maybeSingle();
    if (slugConflict) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }
  }

  const { data, error } = await supabase
    .from("products")
    .update({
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
      slug,
      status: product.status ?? "draft",
      published_at: product.status === "published" && !existing.published_at
        ? new Date().toISOString()
        : undefined,
    })
    .eq("slug", params.slug)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const wasPublished = existing.published_at || product.status === "published";
  const isNowPublished = product.status === "published" || !!data.published_at;

  revalidateTag(`product-${data.slug}`);
  revalidateTag("products-list");
  if (wasPublished !== isNowPublished) {
    revalidateTag("trending");
  }

  return NextResponse.json({ data });
}
