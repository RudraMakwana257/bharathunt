declare module "@supabase/ssr" {
  import type { CookieOptions, SupabaseClient } from "@supabase/supabase-js";

  export type CookieMethods = {
    getAll(): { name: string; value: string }[];
    setAll(cookies: { name: string; value: string; options?: CookieOptions }[]): void;
  };

  export function createBrowserClient(
    supabaseUrl: string,
    supabaseKey: string,
    options?: {
      cookies?: CookieMethods;
    },
  ): SupabaseClient<any>;

  export function createServerClient(
    supabaseUrl: string,
    supabaseKey: string,
    options: {
      cookies: CookieMethods;
    },
  ): SupabaseClient<any>;
}
