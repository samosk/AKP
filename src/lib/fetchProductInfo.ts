import { supabase } from '@/lib/supabase';

// Field names match the `products` table columns.
export type ProductInfo = {
  name?: string;
  price?: number;
  store?: string;
  link?: string;
  article_number?: string;
  product_image?: string;
  product_desc?: string;
  cached?: boolean;
};

export async function fetchProductInfo(url: string): Promise<ProductInfo> {
  // supabase-js attaches the signed-in user's token automatically
  const { data, error } = await supabase.functions.invoke('scrape-product', {
    body: { url },
  });

  if (error) {
    // For non-2xx responses, error.context is the raw Response
    let message = error.message;
    try {
      const body = await (error as any).context?.json();
      if (body?.error) message = body.error;
    } catch {
      /* keep default message */
    }
    throw new Error(message);
  }
  return data as ProductInfo;
}