import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { recordView } from "@/lib/rate-limit";
import { UpvoteButton } from "@/features/interactions/UpvoteButton";
import { BookmarkButton } from "@/features/interactions/BookmarkButton";
import { ShareButton } from "@/features/interactions/ShareButton";
import { CommentSection } from "@/features/interactions/CommentSection";
import { FeedbackForm } from "@/features/feedback/FeedbackForm";
import { FeedbackList } from "@/features/feedback/FeedbackList";
import { StatsBar } from "@/features/products/StatsBar";

const getCachedProduct = unstable_cache(
  async (slug: string) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("products")
      .select("id, creator_id, slug, name, tagline, description, hero_image_url, screenshot_urls, video_url, website_url, github_url, pricing_type, pricing_amount, category, tags, upvote_count, comment_count, feedback_count, view_count, share_count, bookmark_count, avg_rating, published_at, creator:profiles!products_creator_id_fkey(username, display_name, avatar_url)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    return data;
  },
  ["product-detail"],
  { revalidate: 60, tags: ["product-detail"] },
);

const getCachedRelated = unstable_cache(
  async (category: string, excludeId: string) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("products")
      .select("slug, name, tagline, hero_image_url, upvote_count, category")
      .eq("status", "published")
      .eq("category", category)
      .neq("id", excludeId)
      .order("popularity_score", { ascending: false })
      .limit(4);
    return data ?? [];
  },
  ["related-products"],
  { revalidate: 60, tags: ["related-products"] },
);

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const supabase = createClient();
  const { data: product } = await supabase
    .from("products")
    .select("name, tagline, hero_image_url")
    .eq("slug", params.slug)
    .eq("status", "published")
    .maybeSingle();

  if (!product) {
    return { title: "Product not found — BharatHunt" };
  }

  return {
    title: `${product.name} — BharatHunt`,
    description: product.tagline,
    openGraph: {
      title: `${product.name} — BharatHunt`,
      description: product.tagline,
      type: "website",
      ...(product.hero_image_url && { images: [{ url: product.hero_image_url }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — BharatHunt`,
      description: product.tagline,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const headersList = headers();
  const ip = headersList.get("x-forwarded-for") ?? headersList.get("x-real-ip") ?? "unknown";

  const product = await getCachedProduct(params.slug);
  if (!product) notFound();

  recordView(product.id, ip).catch(() => {});

  const [related, upvoteData, bookmarkData] = await Promise.all([
    getCachedRelated(product.category, product.id),
    user
      ? supabase.from("upvotes").select("product_id").eq("product_id", product.id).eq("user_id", user.id).maybeSingle()
      : Promise.resolve(null),
    user
      ? supabase.from("bookmarks").select("product_id").eq("product_id", product.id).eq("user_id", user.id).maybeSingle()
      : Promise.resolve(null),
  ]);

  const userUpvoted = !!upvoteData?.data;
  const userBookmarked = !!bookmarkData?.data;

  const isCreator = !!user && user.id === product.creator_id;
  const categoryLabel = String(product.category).replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase());
  const priceDisplay =
    product.pricing_type === "free"
      ? "Free"
      : product.pricing_amount
        ? `₹${product.pricing_amount}`
        : product.pricing_type.charAt(0).toUpperCase() + product.pricing_type.slice(1);

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        <div>
          {product.hero_image_url && (
            <div className="relative rounded-xl overflow-hidden border border-ash mb-6 bg-ash/20 aspect-[2/1]">
              <Image
                src={product.hero_image_url}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
                priority
              />
            </div>
          )}

          <div className="flex items-start gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tighter text-pitch">
                {product.name}
              </h1>
              <p className="text-base text-charcoal mt-1.5 leading-relaxed">
                {product.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-xs font-bold px-2.5 py-1 bg-pitch text-porcelain rounded">
              {categoryLabel}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 bg-ash/50 text-charcoal rounded">
              {priceDisplay}
            </span>
            {product.tags?.map((tag: string) => (
              <span
                key={tag}
                className="text-xs font-medium px-2 py-0.5 bg-ash/30 text-charcoal/95 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <UpvoteButton slug={params.slug} initialCount={product.upvote_count} initialUpvoted={userUpvoted} authed={!!user} />
            <BookmarkButton slug={params.slug} initialBookmarked={userBookmarked} authed={!!user} />
            <ShareButton slug={params.slug} url={`${process.env.NEXT_PUBLIC_APP_URL ?? "https://bharathunt.org"}/products/${params.slug}`} />
          </div>

          <StatsBar
            initialViewCount={product.view_count}
            initialFeedbackCount={product.feedback_count}
            initialCommentCount={product.comment_count}
            avgRating={product.avg_rating}
          />

          {/* Screenshots */}
          {product.screenshot_urls && product.screenshot_urls.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-3">Screenshots</h2>
              <div className="grid grid-cols-2 gap-3">
                {product.screenshot_urls.map((url: string, i: number) => (
                  <div key={i} className="relative rounded-lg overflow-hidden border border-ash bg-ash/10 aspect-video">
                    <Image src={url} alt={`${product.name} screenshot ${i + 1}`} fill sizes="50vw" className="object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Demo video */}
          {product.video_url && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-3">Demo</h2>
              <div className="aspect-video rounded-xl overflow-hidden border border-ash bg-pitch">
                <iframe
                  src={product.video_url.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")}
                  title="Demo video"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {product.description && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-3">About</h2>
              <p className="text-sm text-pitch leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {product.website_url && (
              <a
                href={product.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-cinnabar text-porcelain rounded font-bold text-sm"
              >
                Visit website →
              </a>
            )}
            {product.github_url && (
              <a
                href={product.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-ash rounded font-semibold text-sm text-charcoal"
              >
                View on GitHub →
              </a>
            )}
          </div>

          {/* Feedback section */}
          <div className="mt-12 pt-8 border-t border-ash">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-4">Give feedback</h2>
                {user ? (
                  <FeedbackForm slug={params.slug} isCreator={isCreator} />
                ) : (
                  <p className="text-sm text-charcoal/90">
                    <a href="/login" className="text-cinnabar font-semibold underline underline-offset-2">Log in</a> to leave feedback.
                  </p>
                )}
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-4">Feedback ({product.feedback_count})</h2>
                <Suspense fallback={<p className="text-sm text-charcoal/90">Loading feedback...</p>}>
                  <FeedbackList slug={params.slug} />
                </Suspense>
              </div>
            </div>
          </div>

          {/* Comments section */}
          <div className="mt-10 pt-8 border-t border-ash">
            <Suspense fallback={<p className="text-sm text-charcoal/90">Loading comments...</p>}>
              <CommentSection slug={params.slug} authed={!!user} />
            </Suspense>
          </div>

          {/* Related products */}
          {related && related.length > 0 && (
            <div className="mt-10 pt-8 border-t border-ash">
              <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-4">
                More in {categoryLabel}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {related.map((r) => (
                  <a
                    key={r.slug}
                    href={`/products/${r.slug}`}
                    className="block border border-ash rounded-xl overflow-hidden hover:border-cinnabar/40 transition-colors"
                  >
                    <div className="relative h-20 bg-ash/20">
                      {r.hero_image_url ? (
                        <Image src={r.hero_image_url} alt={r.name} fill sizes="25vw" className="object-cover" loading="lazy" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-[10px] text-charcoal/95">No image</div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold text-pitch truncate">{r.name}</div>
                      <div className="text-[10px] text-charcoal/90 mt-0.5">↑ {r.upvote_count}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          {(() => {
            const creator = Array.isArray(product.creator) ? product.creator[0] : product.creator;
            if (!creator) return null;
            return (
              <div className="p-5 border border-ash rounded-xl">
                <h2 className="text-xs font-bold uppercase tracking-wide text-charcoal mb-3">Maker</h2>
                  <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-cinnabar flex items-center justify-center text-porcelain font-bold text-sm flex-shrink-0">
                    {creator.display_name?.charAt(0)?.toUpperCase() ?? "?"}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-pitch truncate">{creator.display_name}</div>
                    <div className="text-xs text-charcoal/90 truncate">@{creator.username}</div>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="p-5 border border-ash rounded-xl">
            <h2 className="text-xs font-bold uppercase tracking-wide text-charcoal mb-3">Details</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/90">Pricing</dt>
                <dd className="font-semibold text-pitch">{priceDisplay}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/90">Category</dt>
                <dd className="font-semibold text-pitch">{categoryLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/90">Published</dt>
                <dd className="font-semibold text-pitch">
                  {product.published_at
                    ? new Date(product.published_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

