export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const accountId = process.env.CF_ACCOUNT_ID;
  const apiToken = process.env.CF_API_TOKEN;
  if (!accountId || !apiToken) {
    return res.status(500).json({
      error: "CF_ACCOUNT_ID atau CF_API_TOKEN belum diisi di Vercel."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { prompt, steps = 4, width = 1024, height = 1024 } = body;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: "Prompt gambar kosong." });
    }

    const cfRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: String(prompt).trim(),
          steps: Number(steps) || 4,
          width: Number(width) || 1024,
          height: Number(height) || 1024
        })
      }
    );

    const data = await cfRes.json();
    if (!cfRes.ok || !data?.result?.image) {
      return res.status(cfRes.status || 500).json({
        error: data?.errors?.[0]?.message || "Workers AI gagal membuat gambar."
      });
    }

    return res.status(200).json({ image: data.result.image });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Terjadi kesalahan di server gambar."
    });
  }
}
