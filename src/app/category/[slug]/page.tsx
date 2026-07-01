import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Metadata } from "next";

const categoryLabels: Record<string, string> = {
  saas: "SaaS",
  ai_tool: "AI Tool",
  mobile_app: "Mobile App",
  chrome_extension: "Chrome Extension",
  open_source: "Open Source",
  ui_kit: "UI Kit",
  game: "Game",
};

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const label = categoryLabels[params.slug] || params.slug.replace(/_/g, " ");
  return {
    title: `${label} Products — BharatHunt`,
    description: `Discover the best ${label} products built by Indian makers and founders.`,
  };
}

const getCachedCategoryProducts = unstable_cache(
  async (category: string) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("products")
      .select("slug, name, tagline, hero_image_url, category, upvote_count, pricing_type, trend_score, creator:profiles!products_creator_id_fkey(username, display_name, avatar_url)")
      .eq("status", "published")
      .eq("category", category)
      .order("trend_score", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(50);
    return data ?? [];
  },
  ["category-products"],
  { revalidate: 60, tags: ["products-list"] },
);

export default async function CategoryPage({ params }: Props) {
  const label = categoryLabels[params.slug] || null;
  if (!label) notFound();

  const products = await getCachedCategoryProducts(params.slug);

  return (
    <div className="px-4 py-16 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-cinnabar mb-1">Category</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-pitch">{label} Products</h1>
        <p className="text-sm text-charcoal/90 mt-1">
          {products?.length ?? 0} product{(products?.length ?? 0) !== 1 ? "s" : ""} in this category
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(products ?? []).map((product) => (
          <Link
            key={product.slug}
            href={`/products/${product.slug}`}
            className="block border border-ash rounded-xl overflow-hidden hover:border-cinnabar/40 transition-colors"
          >
            <div className="relative h-36 bg-ash/30">
              {product.hero_image_url ? (
                <Image src={product.hero_image_url} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" loading="lazy" />
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-charcoal/95">No image</div>
              )}
            </div>
            <div className="p-4">
              <h2 className="text-sm font-bold text-pitch mb-0.5 truncate">{product.name}</h2>
              <p className="text-xs text-charcoal/95 line-clamp-2 leading-relaxed">{product.tagline}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-semibold px-2 py-0.5 bg-ash/40 text-charcoal/90 rounded">
                  {product.pricing_type === "free" ? "Free" : product.pricing_type.charAt(0).toUpperCase() + product.pricing_type.slice(1)}
                </span>
                <span className="text-xs font-semibold text-charcoal/95">↑ {product.upvote_count}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {(!products || products.length === 0) && (
        <p className="text-sm text-charcoal/90 text-center py-12">No products in this category yet.</p>
      )}
    </div>
  );
}
