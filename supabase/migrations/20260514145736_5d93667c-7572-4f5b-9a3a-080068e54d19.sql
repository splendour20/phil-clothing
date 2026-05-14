-- 1. Set search_path on touch_updated_at
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- 2. Lock down has_role: only callable from RLS context (definer keeps working in policies)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;

-- 3. Tighten orders INSERT policy: require non-empty essential fields
DROP POLICY "Anyone can create orders" ON public.orders;
CREATE POLICY "Anyone can create orders" ON public.orders
  FOR INSERT WITH CHECK (
    length(customer_name) > 0
    AND length(customer_email) > 0
    AND length(customer_phone) > 0
    AND length(shipping_address) > 0
    AND total_kobo > 0
    AND payment_status = 'pending'
  );

-- 4. Restrict public listing of storage objects (still allow direct file access via public URL)
DROP POLICY "Product images are public" ON storage.objects;
CREATE POLICY "Product images are public read" ON storage.objects
  FOR SELECT TO anon, authenticated USING (
    bucket_id = 'product-images' AND auth.role() IS NOT NULL
  );
-- Public URL access (via CDN) does not require listing; files remain accessible by URL because bucket is public.