export function GET() {
  const key = process.env.INDEXNOW_KEY;
  return key && /^[a-zA-Z0-9-]{8,128}$/.test(key)
    ? new Response(key, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    : new Response(null, { status: 404 });
}
