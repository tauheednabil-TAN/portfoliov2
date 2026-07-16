import { decideBooking } from "@/lib/booking";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

/** One-click Approve/Decline links from the notification email land here. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const token = url.searchParams.get("token") ?? "";
  const action = url.searchParams.get("action");

  let result;
  if (!id || !token || (action !== "approve" && action !== "decline")) {
    result = { ok: false, title: "Invalid link", message: "Missing or malformed parameters." };
  } else if (!rateLimit(`decide:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    result = { ok: false, title: "Slow down", message: "Too many attempts — try again shortly." };
  } else {
    result = await decideBooking(id, action, token).catch((err) => {
      console.error("decide error:", err);
      return {
        ok: false,
        title: "Something went wrong",
        message: "Could not process the decision — check the admin portal.",
      };
    });
  }

  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${result.title}</title></head>
<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fff8f0;font-family:Segoe UI,Arial,sans-serif;color:#2b1b12">
  <div style="max-width:420px;background:#fff;border:1px solid #ecd6b8;border-radius:16px;padding:32px;text-align:center">
    <div style="font-size:40px">${result.ok ? "☕" : "😅"}</div>
    <h1 style="color:#6d4626;margin:12px 0">${result.title}</h1>
    <p>${result.message}</p>
  </div>
</body></html>`;
  return new Response(html, {
    status: result.ok ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
