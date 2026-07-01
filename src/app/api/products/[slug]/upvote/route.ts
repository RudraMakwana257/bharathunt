import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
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
    .from("upvotes")
    .select()
    .eq("product_id", product.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error: deleteError } = await supabase
      .from("upvotes")
      .delete()
      .eq("product_id", product.id)
      .eq("user_id", user.id);

    if (!deleteError) {
      await supabase.rpc("increment_product_counter", {
        target_product_id: product.id,
        counter_column: "upvote_count",
        delta: -1,
      });

      await supabase
        .from("product_events")
        .insert({ product_id: product.id, event_type: "unvote", user_id: user.id });
    }

    revalidateTag(`product-${params.slug}`);
    revalidateTag("trending");
    return NextResponse.json({ data: { upvoted: false } });
  }

  const { error: insertError } = await supabase
    .from("upvotes")
    .insert({ product_id: product.id, user_id: user.id });

  if (!insertError) {
    await supabase.rpc("increment_product_counter", {
      target_product_id: product.id,
      counter_column: "upvote_count",
      delta: 1,
    });

    await supabase
      .from("product_events")
      .insert({ product_id: product.id, event_type: "upvote", user_id: user.id });
  }

  revalidateTag(`product-${params.slug}`);
  revalidateTag("trending");
  return NextResponse.json({ data: { upvoted: true } });
}
