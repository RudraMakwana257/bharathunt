import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validateRequestOrigin } from "@/lib/rate-limit";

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
    .select("id")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { data: existing } = await supabase
    .from("bookmarks")
    .select()
    .eq("product_id", product.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("bookmarks")
      .delete()
      .eq("product_id", product.id)
      .eq("user_id", user.id);

    await supabase.rpc("increment_product_counter", {
      target_product_id: product.id,
      counter_column: "bookmark_count",
      delta: -1,
    });

    await supabase
      .from("product_events")
      .insert({ product_id: product.id, event_type: "unbookmark", user_id: user.id });

    return NextResponse.json({ data: { bookmarked: false } });
  }

  await supabase
    .from("bookmarks")
    .insert({ product_id: product.id, user_id: user.id });

  await supabase.rpc("increment_product_counter", {
    target_product_id: product.id,
    counter_column: "bookmark_count",
    delta: 1,
  });

  await supabase
    .from("product_events")
    .insert({ product_id: product.id, event_type: "bookmark", user_id: user.id });

  return NextResponse.json({ data: { bookmarked: true } });
}
