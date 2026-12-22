export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function isInlineThumbnail(value: string) {
  if (!/^data:image\/(png|jpeg|webp|gif);base64,/.test(value)) return false;
  const data = value.slice(value.indexOf(",") + 1);
  if (!data.length || data.length % 4 || data.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4) return false;
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return data.length * 3 / 4 - padding <= MAX_IMAGE_BYTES && /^[A-Za-z0-9+/]+={0,2}$/.test(data);
}

export function normalizeThumbnail(input: string) {
  const value = input.trim();
  if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) return value;
  const url = new URL(value);
  if (url.hostname !== "drive.google.com") return value;

  const id = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/|$)/)?.[1]
    ?? url.searchParams.get("id");
  if (!id || !/^[\w-]+$/.test(id)) return value;

  const params = new URLSearchParams({ id, sz: "w1600" });
  const key = url.searchParams.get("resourcekey");
  if (key) params.set("resourcekey", key);
  return `https://drive.google.com/thumbnail?${params}`;
}
