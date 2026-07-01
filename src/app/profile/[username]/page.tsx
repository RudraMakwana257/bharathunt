import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

const getCachedProfile = unstable_cache(
  async (username: string) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, bio")
      .eq("username", username)
      .maybeSingle();
    return data;
  },
  ["profile"],
  { revalidate: 60, tags: ["products-list"] },
);

const getCachedProfileProducts = unstable_cache(
  async (creatorId: string) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("products")
      .select("slug, name, tagline, hero_image_url, category, upvote_count, pricing_type, creator:profiles!products_creator_id_fkey(username, display_name, avatar_url)")
      .eq("creator_id", creatorId)
      .eq("status", "published")
      .order("published_at", { ascending: false });
    return data ?? [];
  },
  ["profile-products"],
  { revalidate: 60, tags: ["products-list"] },
);

interface Props {
  params: { username: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("username", params.username)
    .maybeSingle();

  if (!profile) return { title: "Profile Not Found — BharatHunt" };

  return {
    title: `${profile.display_name || params.username} — BharatHunt`,
    description: `Products by ${profile.display_name || params.username} on BharatHunt.`,
  };
}

export default async function ProfilePage({ params }: Props) {
  const profile = await getCachedProfile(params.username);
  if (!profile) notFound();

  const products = await getCachedProfileProducts(profile.id);

  return (
    <div className="px-4 py-16 max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-10">
        <div className="relative w-14 h-14 rounded-full bg-ash/50 flex items-center justify-center text-lg font-bold text-charcoal overflow-hidden">
          {profile.avatar_url ? (
            <Image src={profile.avatar_url} alt={profile.display_name || params.username} fill sizes="56px" className="object-cover" />
          ) : (
            (profile.display_name || params.username).charAt(0).toUpperCase()
          )}
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-pitch">{profile.display_name || params.username}</h1>
          <p className="text-sm text-charcoal/90">@{params.username}</p>
          {profile.bio && <p className="text-sm text-charcoal/95 mt-1 max-w-md">{profile.bio}</p>}
        </div>
      </div>

      {/* Products */}
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-cinnabar mb-1">Products</p>
        <h2 className="text-lg font-extrabold text-pitch">
          {products?.length ?? 0} product{(products?.length ?? 0) !== 1 ? "s" : ""} published
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(products ?? []).map((product) => (
          <Link
            key={product.slug}
            href={`/products/${product.slug}`}
            className="block border border-ash rounded-xl overflow-hidden hover:border-cinnabar/40 transition-colors"
          >
            <div className="relative h-32 bg-ash/20">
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
                  {product.category.replace(/_/g, " ")}
                </span>
                <span className="text-xs font-semibold text-charcoal/95">↑ {product.upvote_count}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {(!products || products.length === 0) && (
        <p className="text-sm text-charcoal/90 text-center py-12">No products published yet.</p>
      )}
    </div>
  );
}
