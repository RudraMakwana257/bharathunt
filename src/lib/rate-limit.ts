import { createClient } from "@/lib/supabase/server";

export async function recordView(productId: string, ip: string): Promise<boolean> {
  const supabase = createClient();
  const twentyFourHoursAgo = new Date(Date.now() - 86400000).toISOString();

  const { count } = await supabase
    .from("product_events")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId)
    .eq("event_type", "view")
    .eq("ip_address", ip)
    .gte("created_at", twentyFourHoursAgo);

  if (count && count > 0) {
    return false;
  }

  const { error } = await supabase.from("product_events").insert({
    product_id: productId,
    event_type: "view",
    ip_address: ip,
  });

  if (error) return false;

  await supabase.rpc("increment_view_count", { product_id: productId });

  return true;
}

export async function checkFeedbackRateLimit(userId: string, productId: string): Promise<boolean> {
  const supabase = createClient();
  const twentyFourHoursAgo = new Date(Date.now() - 86400000).toISOString();

  const { count } = await supabase
    .from("feedback")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("product_id", productId)
    .gte("created_at", twentyFourHoursAgo);

  return count === 0;
}

export async function checkReportRateLimit(userId: string): Promise<boolean> {
  const supabase = createClient();
  const oneHourAgo = new Date(Date.now() - 3600000).toISOString();

  const { count } = await supabase
    .from("product_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("event_type", "report")
    .gte("created_at", oneHourAgo);

  return count === 0;
}

export function validateRequestOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!origin && !referer) return true;
  const source = origin ?? referer ?? "";
  return source.startsWith(appUrl) || source.startsWith("http://localhost:3000");
}

export async function checkRateLimit(
  userId: string,
  eventType: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<boolean> {
  const supabase = createClient();
  const since = new Date(Date.now() - windowSeconds * 1000).toISOString();

  const { count } = await supabase
    .from("product_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("event_type", eventType)
    .gte("created_at", since);

  return (count ?? 0) < maxRequests;
}
