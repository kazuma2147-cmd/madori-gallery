export const config = { maxDuration: 30 };

// 国土交通省 不動産情報ライブラリAPI プロキシ
// XIT001: 不動産価格（取引価格・成約価格）情報
// XIT002: 都道府県内市区町村一覧
// XPT002: 地価公示・地価調査のポイント（GeoJSON）
const ALLOWED_ENDPOINTS = new Set(['XIT001', 'XIT002', 'XPT002']);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.REINFOLIB_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'REINFOLIB_API_KEY が設定されていません。不動産情報ライブラリ（reinfolib.mlit.go.jp）でAPIキーを申請し、Vercelの環境変数に設定してください。' });

  const { endpoint, ...params } = req.query;
  if (!ALLOWED_ENDPOINTS.has(endpoint)) return res.status(400).json({ error: `不正なendpoint: ${endpoint}` });

  try {
    const qs = new URLSearchParams(params).toString();
    const r = await fetch(`https://www.reinfolib.mlit.go.jp/ex-api/external/${endpoint}?${qs}`, {
      headers: { 'Ocp-Apim-Subscription-Key': apiKey },
    });
    const text = await r.text();
    res.setHeader('Content-Type', 'application/json');
    if (!r.ok) {
      if (r.status === 401) return res.status(401).json({ error: 'APIキーが無効です。REINFOLIB_API_KEY を確認してください。' });
      return res.status(r.status).json({ error: `不動産情報ライブラリAPIエラー (${r.status}): ${text.slice(0, 200)}` });
    }
    return res.status(200).send(text);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
