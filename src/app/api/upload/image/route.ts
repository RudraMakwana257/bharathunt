import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { uploadImage } from "@/lib/cloudinary";
import { checkRateLimit, validateRequestOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!validateRequestOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = await checkRateLimit(user.id, "image_upload", 5, 3600);
  if (!allowed) {
    return NextResponse.json({ error: "Too many uploads. Try again later." }, { status: 429 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Accepted: jpg, png, webp" },
      { status: 400 },
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File too large. Max 5MB" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const magic = buffer.slice(0, 4).toString("hex");
  const validMagic = ["ffd8ffe0", "ffd8ffe1", "ffd8ffdb", "89504e47", "52494646"];
  if (!validMagic.includes(magic)) {
    return NextResponse.json({ error: "Invalid image data" }, { status: 400 });
  }

  const base64 = buffer.toString("base64");
  const dataUri = `data:${file.type};base64,${base64}`;

  const result = await uploadImage(dataUri, `bharathunt/${user.id}`);

  return NextResponse.json({
    data: { url: result.url, public_id: result.publicId },
  });
}
