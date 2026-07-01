import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import { ProductForm } from "@/features/products/ProductForm";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();
  const { data: product } = await supabase
    .from("products")
    .select("name")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) return { title: "Edit Product — BharatHunt" };

  return {
    title: `Edit ${product.name} — BharatHunt`,
    description: `Update your product listing for ${product.name}.`,
  };
}

export default async function EditProductPage({ params }: Props) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!product) notFound();

  if (product.creator_id !== user.id) {
    redirect("/");
  }

  return (
    <div className="px-4 py-16 max-w-2xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-cinnabar mb-1">Edit product</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-pitch">{product.name}</h1>
        <p className="text-sm text-charcoal/90 mt-1">Update your product listing</p>
      </div>
      <ProductForm
        initialData={{
          name: product.name,
          tagline: product.tagline,
          description: product.description || "",
          hero_image_url: product.hero_image_url || "",
          screenshot_urls: product.screenshot_urls || [],
          video_url: product.video_url || "",
          website_url: product.website_url || "",
          github_url: product.github_url || "",
          pricing_type: product.pricing_type,
          pricing_amount: product.pricing_amount?.toString() || "",
          category: product.category,
          tags: product.tags || [],
          status: product.status,
        }}
        isEdit
        productSlug={params.slug}
      />
    </div>
  );
}
