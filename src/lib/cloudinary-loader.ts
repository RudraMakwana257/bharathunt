export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (!src.includes("res.cloudinary.com")) return src;
  const q = quality ?? "auto";
  const params = `f_auto,q_${q},w_${width}`;
  return src.replace("/upload/", `/upload/${params}/`);
}
