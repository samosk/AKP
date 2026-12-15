import * as cheerio from "cheerio";

// Field names match the `products` table, so the app can prefill the form directly.
export type ScrapedProduct = {
  link: string;              // normalized URL
  name?: string;
  price?: number;
  store?: string;            // e.g. "bauhaus.se"
  article_number?: string;
  product_image?: string;
  product_desc?: string;
  sources: string[];
};

export class ScrapeError extends Error {
  constructor(message: string, public status = 422) {
    super(message);
  }
}

const UA =
  "Mozilla/5.0 (compatible; RenovationApp/1.0; +https://yourapp.example/bot)";

// Only these shops can be scraped. This also protects against SSRF.
const ALLOWED_HOSTS = ["bauhaus.se", "www.bauhaus.se" /* add more shops */];

function assertAllowed(url: URL) {
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ScrapeError("Bad protocol", 400);
  }
  if (!ALLOWED_HOSTS.includes(url.hostname)) {
    throw new ScrapeError("Shop not supported", 400);
  }
}

/** Strip query string and hash so the same product shares one cache entry. */
export function normalizeUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new ScrapeError("Invalid URL", 400);
  }
  assertAllowed(url);
  url.hash = "";
  url.search = "";
  return url.toString();
}

export async function scrapeProduct(normalizedUrl: string): Promise<ScrapedProduct> {
  const url = new URL(normalizedUrl);

  const res = await fetch(url, {
    headers: { "User-Agent": UA, "Accept-Language": "sv-SE,sv;q=0.9,en;q=0.8" },
    redirect: "follow",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new ScrapeError(`Shop returned ${res.status}`, 502);

  // A redirect could have sent us somewhere not on the allowlist
  assertAllowed(new URL(res.url));

  const html = await res.text();
  const $ = cheerio.load(html);

  // First non-empty value per field wins: adapter > JSON-LD > meta tags
  const layers = [
    { name: "adapter", data: siteAdapter(url, $) },
    { name: "jsonld", data: fromJsonLd($) },
    { name: "meta", data: fromMeta($) },
  ];

  const result: ScrapedProduct = {
    link: normalizedUrl,
    store: url.hostname.replace(/^www\./, ""),
    sources: [],
  };
  const fields = result as unknown as Record<string, unknown>;
  for (const { name, data } of layers) {
    let used = false;
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined && v !== "" && fields[k] === undefined) {
        fields[k] = v;
        used = true;
      }
    }
    if (used) result.sources.push(name);
  }

  if (result.product_image) {
    result.product_image = new URL(result.product_image, url).toString();
  }

  if (!result.name && result.price === undefined) {
    throw new ScrapeError("Could not find product data on that page");
  }
  return result;
}

// ---------- Layer: JSON-LD ----------
type JsonObject = Record<string, unknown>;

const isObject = (v: unknown): v is JsonObject =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const first = (v: unknown): unknown => (Array.isArray(v) ? v[0] : v);
const asString = (v: unknown): string | undefined =>
  typeof v === "string" ? v : undefined;

function fromJsonLd($: cheerio.CheerioAPI): Partial<ScrapedProduct> {
  const nodes: JsonObject[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const json: unknown = JSON.parse($(el).text());
      const list = Array.isArray(json) ? json : [json];
      for (const n of list) {
        if (!isObject(n)) continue;
        nodes.push(n);
        if (Array.isArray(n["@graph"])) nodes.push(...n["@graph"].filter(isObject));
      }
    } catch {
      /* ignore malformed blocks */
    }
  });

  const product = nodes.find((n) => {
    const t = n["@type"];
    return t === "Product" || (Array.isArray(t) && t.includes("Product"));
  });
  if (!product) return {};

  const offer = first(product.offers);
  const offerObj: JsonObject = isObject(offer) ? offer : {};
  const image = first(product.image);

  return {
    name: asString(product.name),
    product_desc: asString(product.description),
    product_image: asString(image) ?? (isObject(image) ? asString(image.url) : undefined),
    article_number: asString(product.sku) ?? asString(product.mpn),
    price: toNumber(offerObj.price ?? offerObj.lowPrice),
  };
}

// ---------- Layer: Open Graph / meta ----------
function fromMeta($: cheerio.CheerioAPI): Partial<ScrapedProduct> {
  const meta = (p: string) =>
    $(`meta[property="${p}"], meta[name="${p}"]`).attr("content")?.trim();

  return {
    name: meta("og:title") ?? $("h1").first().text().trim(),
    product_image: meta("og:image"),
    product_desc: meta("og:description") ?? meta("description"),
    price: toNumber(meta("product:price:amount") ?? meta("og:price:amount")),
  };
}

// ---------- Layer: site-specific adapters ----------
function siteAdapter(url: URL, $: cheerio.CheerioAPI): Partial<ScrapedProduct> {
  if (url.hostname.endsWith("bauhaus.se")) return bauhaus($);
  return {};
}

function bauhaus($: cheerio.CheerioAPI): Partial<ScrapedProduct> {
  // Name: og:title on bauhaus.se is a short form ("SVERIGE VIT 8X21 FORMPRESSAD BASIC"),
  // the <title> has the full product name followed by " | BAUHAUS".
  const name = $("title").first().text().replace(/\s*\|\s*BAUHAUS\s*$/i, "").trim();

  // Description: the short lead sentence ("Stilren dörr i enkelt utförande!")
  const fullDesc =
    $('meta[name="description"], meta[property="og:description"]').first().attr("content")?.trim() ?? "";
  const lead = fullDesc.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? fullDesc.slice(0, 200);

  // Article number: "Artikeldata" table row  | Artikelnummer | 1245509 |
  // NOTE: the image filename is NOT the article number on bauhaus.se (e.g. 4330657A.jpg).
  const attrs: Record<string, string> = {};
  $("table tr").each((_, tr) => {
    const cells = $(tr).find("th, td");
    if (cells.length >= 2) {
      attrs[cells.eq(0).text().trim().toLowerCase()] = cells.eq(1).text().trim();
    }
  });

  return {
    name: name || undefined,
    product_desc: lead || undefined,
    article_number: attrs["artikelnummer"],
  };
}

// ---------- Helpers ----------
function toNumber(v: unknown): number | undefined {
  if (v == null) return undefined;
  // Handles 69.95, "69,95", "1 299,00 kr"
  const s = String(v).replace(/\s/g, "").replace(/[^\d,.-]/g, "");
  const normalized = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : undefined;
}