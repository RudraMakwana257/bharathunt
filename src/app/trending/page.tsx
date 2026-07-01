"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

const categories = ["All", "SaaS", "AI Tool", "Mobile App", "Chrome Extension", "Open Source", "UI Kit", "Game"] as const;

const categoryQueryMap: Record<string, string> = {
  All: "",
  SaaS: "saas",
  "AI Tool": "ai_tool",
  "Mobile App": "mobile_app",
  "Chrome Extension": "chrome_extension",
  "Open Source": "open_source",
  "UI Kit": "ui_kit",
  Game: "game",
};

interface ProductCard {
  slug: string;
  name: string;
  tagline: string;
  hero_image_url: string | null;
  category: string;
  upvote_count: number;
  pricing_type: string;
  published_at: string;
  creator: { username: string; display_name: string; avatar_url: string | null } | null;
  trend_score: number;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export default function TrendingPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchTrending() {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("sort", "trending");
      params.set("page", String(page));
      params.set("limit", "12");
      const cat = categoryQueryMap[activeCategory];
      if (cat) params.set("category", cat);
      const res = await fetch(`/api/products?${params}`);
      const json = await res.json();
      if (cancelled) return;
      setProducts(json.data ?? []);
      setMeta(json.meta ?? null);
      setLoading(false);
    }
    fetchTrending();
    return () => { cancelled = true; };
  }, [activeCategory, page]);

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-b from-pitch to-porcelain/5">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🔥</span>
            <span className="text-xs font-bold uppercase tracking-widest text-cinnabar">Live now</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-porcelain mb-3">
            Trending on BharatHunt
          </h1>
          <p className="text-sm text-porcelain/80 max-w-xl leading-relaxed">
            Products gaining momentum right now. Rankings update every 15 minutes based on
            views, upvotes, comments, shares, bookmarks, and feedback from the last 24 hours.
          </p>
          {meta && (
            <div className="flex flex-wrap gap-6 mt-8">
              <div>
                <div className="text-2xl font-extrabold text-porcelain">{meta.total}</div>
                <div className="text-[10px] text-porcelain/60 uppercase tracking-wider font-semibold">Trending {meta.total === 1 ? "product" : "products"}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-porcelain">24h</div>
                <div className="text-[10px] text-porcelain/60 uppercase tracking-wider font-semibold">Score window</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-porcelain">15m</div>
                <div className="text-[10px] text-porcelain/60 uppercase tracking-wider font-semibold">Refresh interval</div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setPage(1); }}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? "bg-pitch text-porcelain"
                  : "bg-ash/30 text-charcoal/95 hover:bg-ash/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border border-ash rounded-xl h-64 animate-pulse bg-ash/10" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-sm text-charcoal/90">Nothing trending in this category right now.</p>
            <p className="text-xs text-charcoal/90 mt-1">Products need engagement within 24 hours to appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product, index) => (
              <Link
                key={product.slug}
                href={`/products/${product.slug}`}
                className="block border border-ash rounded-xl overflow-hidden hover:border-cinnabar/40 transition-colors"
              >
                <div className="relative h-36 bg-ash/30">
                  {product.hero_image_url ? (
                    <Image
                      src={product.hero_image_url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-xs text-charcoal/95">No image</div>
                  )}
                  <div className="absolute top-2 left-2 bg-pitch/80 text-porcelain text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                    <span>🔥</span>
                    <span>#{index + 1 + (page - 1) * 12}</span>
                  </div>
                  {product.trend_score > 50 && (
                    <div className="absolute top-2 right-2 bg-cinnabar text-porcelain text-[10px] font-bold px-2 py-0.5 rounded">
                      Hot
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    {product.creator && (
                      <span className="text-[10px] text-charcoal/95">@{product.creator.username}</span>
                    )}
                    <span className="text-[10px] text-charcoal/30">·</span>
                    <span className="text-[10px] text-charcoal/95">{product.category.replace(/_/g, " ")}</span>
                  </div>
                  <h2 className="text-sm font-bold text-pitch mb-0.5 truncate">{product.name}</h2>
                  <p className="text-xs text-charcoal/95 line-clamp-2 leading-relaxed">{product.tagline}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs font-semibold text-charcoal/95">↑ {product.upvote_count}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-ash/40 text-charcoal/90 rounded">
                      {product.pricing_type === "free"
                        ? "Free"
                        : product.pricing_type.charAt(0).toUpperCase() + product.pricing_type.slice(1)}
                    </span>
                    <span className="text-[10px] text-charcoal/90 ml-auto">
                      Score {product.trend_score}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-4 py-2 text-xs font-semibold border border-ash rounded disabled:opacity-30 disabled:cursor-not-allowed hover:border-cinnabar/50 transition-colors"
            >
              ← Previous
            </button>
            <span className="text-xs text-charcoal/90">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!meta?.hasMore}
              className="px-4 py-2 text-xs font-semibold border border-ash rounded disabled:opacity-30 disabled:cursor-not-allowed hover:border-cinnabar/50 transition-colors"
            >
              Next →
            </button>
          </div>
        )}

        {/* How trending works */}
        <section className="mt-20 mb-10 p-8 border border-ash rounded-xl bg-porcelain">
          <h2 className="text-sm font-bold uppercase tracking-wide text-charcoal mb-4">How trending works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-lg mb-1">👁️</div>
              <div className="text-xs font-bold text-pitch mb-0.5">Views (×1)</div>
              <div className="text-[10px] text-charcoal/90 leading-relaxed">Every visit to your product page counts</div>
            </div>
            <div>
              <div className="text-lg mb-1">⬆️</div>
              <div className="text-xs font-bold text-pitch mb-0.5">Upvotes (×3)</div>
              <div className="text-[10px] text-charcoal/90 leading-relaxed">The community votes for what they love</div>
            </div>
            <div>
              <div className="text-lg mb-1">💬</div>
              <div className="text-xs font-bold text-pitch mb-0.5">Comments (×5)</div>
              <div className="text-[10px] text-charcoal/90 leading-relaxed">Discussions signal genuine interest</div>
            </div>
            <div>
              <div className="text-lg mb-1">📝</div>
              <div className="text-xs font-bold text-pitch mb-0.5">Feedback (×10)</div>
              <div className="text-[10px] text-charcoal/90 leading-relaxed">Structured reviews carry the most weight</div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-ash text-[10px] text-charcoal/90 leading-relaxed">
            Scores reset daily. Only activity from the last 24 hours counts.
            Rankings refresh every 15 minutes via our scoring engine.
            <Link href="/products" className="text-cinnabar font-semibold ml-1 hover:underline">
              Browse all products →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
