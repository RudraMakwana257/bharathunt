"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export function Navbar() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{
    username: string;
    display_name: string;
    avatar_url: string | null;
  } | null>(null);
  const [hasProducts, setHasProducts] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) fetchProfile(user.id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setHasProducts(false);
      }
    });
    return () => listener?.subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data: p } = await supabase
      .from("profiles")
      .select("username, display_name, avatar_url")
      .eq("id", userId)
      .maybeSingle();
    if (p) {
      setProfile(p);
      const { count } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", userId)
        .eq("status", "published");
      setHasProducts((count ?? 0) > 0);
    }
  }

  // Close dropdown on outside click and Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    function handleMouseDown(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/");
  }, []);

  const closeAll = useCallback(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, []);

  const avatarUrl = profile?.avatar_url;
  const displayName = profile?.display_name ?? user?.email ?? "User";
  const username = profile?.username ?? "user";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-ash bg-porcelain/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-lg font-extrabold tracking-tighter text-pitch">
          Bharat<span className="text-cinnabar">Hunt</span>.
        </Link>
        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/products" className="font-medium text-charcoal hover:text-pitch transition-colors">
            Products
          </Link>
          <Link href="/trending" className="font-medium text-charcoal hover:text-pitch transition-colors">
            Trending
          </Link>
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="w-8 h-8 rounded-full overflow-hidden border border-ash flex items-center justify-center text-xs font-bold text-pitch bg-ash/30 hover:border-cinnabar/50 transition-colors"
                aria-label="User menu"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  initial
                )}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-10 w-56 bg-porcelain border border-ash rounded-xl shadow-lg py-2 text-sm">
                  <div className="px-4 py-2">
                    <div className="font-bold text-pitch truncate">{displayName}</div>
                    <div className="text-xs text-charcoal/90 truncate">@{username}</div>
                  </div>
                  <div className="border-t border-ash my-1" />
                  {hasProducts && (
                    <Link
                      href="/dashboard"
                      onClick={closeAll}
                      className="block px-4 py-2 text-charcoal hover:bg-ash/20 transition-colors"
                    >
                      Dashboard
                    </Link>
                  )}
                  <Link
                    href="/submit"
                    onClick={closeAll}
                    className="block px-4 py-2 text-charcoal hover:bg-ash/20 transition-colors"
                  >
                    Submit product
                  </Link>
                  <Link
                    href={`/profile/${username}`}
                    onClick={closeAll}
                    className="block px-4 py-2 text-charcoal hover:bg-ash/20 transition-colors"
                  >
                    My profile
                  </Link>
                  <div className="border-t border-ash my-1" />
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-charcoal hover:bg-ash/20 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 border border-ash text-charcoal rounded font-semibold transition-colors hover:border-charcoal/40"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-3 py-1.5 bg-pitch text-porcelain rounded font-bold"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden flex flex-col gap-1 p-1"
          aria-label="Menu"
        >
          <span
            className={`block w-5 h-0.5 bg-pitch transition-transform ${mobileOpen ? "rotate-45 translate-y-1.5" : ""}`}
          />
          <span
            className={`block w-5 h-0.5 bg-pitch transition-opacity ${mobileOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block w-5 h-0.5 bg-pitch transition-transform ${mobileOpen ? "-rotate-45 -translate-y-1.5" : ""}`}
          />
        </button>
      </div>
      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-ash bg-porcelain px-4 py-4 space-y-3">
          {user && (
            <div className="flex items-center gap-3 pb-3 border-b border-ash">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-ash flex items-center justify-center text-xs font-bold text-pitch bg-ash/30 flex-shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  initial
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-pitch truncate">{displayName}</div>
                <div className="text-xs text-charcoal/90 truncate">@{username}</div>
              </div>
            </div>
          )}
          <Link
            href="/products"
            onClick={() => setMobileOpen(false)}
            className="block text-sm font-medium text-charcoal"
          >
            Products
          </Link>
          <Link
            href="/trending"
            onClick={() => setMobileOpen(false)}
            className="block text-sm font-medium text-charcoal"
          >
            Trending
          </Link>
          {user ? (
            <>
              {hasProducts && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-charcoal"
                >
                  Dashboard
                </Link>
              )}
              <Link
                href="/submit"
                onClick={() => setMobileOpen(false)}
                className="block text-sm font-medium text-charcoal"
              >
                Submit product
              </Link>
              <Link
                href={`/profile/${username}`}
                onClick={() => setMobileOpen(false)}
                className="block text-sm font-medium text-charcoal"
              >
                My profile
              </Link>
              <div className="border-t border-ash pt-3">
                <button
                  onClick={handleLogout}
                  className="block text-sm font-medium text-charcoal/95 hover:text-cinnabar transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-ash">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block text-center text-sm font-semibold px-3 py-2 border border-ash text-charcoal rounded"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="block text-center text-sm font-bold px-3 py-2 bg-pitch text-porcelain rounded"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
