// Proxy server-side ke API AI, biar browser nggak kena blokir CORS.
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ status: false, message: "POST only" });

  const { prompt, sessionId } = req.body || {};
  if (!prompt) return res.status(400).json({ status: false, message: "prompt kosong" });

  const apiKey = process.env.API_KEY || "aevoramd";
  try {
    const upstream = await fetch(
      "https://api.jerexd.my.id/api/ai/uncercored-agent?apikey=" + apiKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, sessionId: sessionId || "web" }),
      }
    );
    const data = await upstream.json().catch(() => null);
    if (!data) return res.status(502).json({ status: false, message: "API balas bukan JSON (HTTP " + upstream.status + ")" });
    return res.status(upstream.ok ? 200 : upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({ status: false, message: "Gagal hubungi API: " + err.message });
  }
}
