import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatNGN, slugify } from "@/lib/format";
import { resolveImage } from "@/lib/asset-map";

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

type P = { id?: string; name: string; slug: string; description: string; price_kobo: number; category: string; sizes: string[]; stock: number; images: string[]; featured: boolean };

const empty: P = { name: "", slug: "", description: "", price_kobo: 0, category: "tops", sizes: ["S","M","L","XL"], stock: 0, images: [], featured: false };

function AdminProducts() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<P | null>(null);
  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const del = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-products"] }); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-display text-2xl">Products</h2>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 bg-gold text-gold-foreground px-4 py-2 text-xs uppercase tracking-[0.2em]"><Plus className="h-4 w-4" /> New</button>
      </div>

      <div className="overflow-x-auto border border-border/60">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-[0.18em]">
            <tr><th className="text-left p-3">Name</th><th className="text-left p-3">Cat</th><th className="text-left p-3">Price</th><th className="text-left p-3">Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products?.map(p => (
              <tr key={p.id} className="border-t border-border/60">
                <td className="p-3 flex items-center gap-3"><img src={resolveImage(p.images?.[0])} className="h-10 w-10 object-cover" alt="" /> {p.name}</td>
                <td className="p-3 text-muted-foreground">{p.category}</td>
                <td className="p-3 font-mono">{formatNGN(p.price_kobo)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 text-right">
                  <button onClick={() => setEditing(p as P)} className="p-2 hover:text-gold"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => del(p.id)} className="p-2 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <Editor product={editing} onClose={() => { setEditing(null); qc.invalidateQueries({ queryKey: ["admin-products"] }); }} />}
    </div>
  );
}

function Editor({ product, onClose }: { product: P; onClose: () => void }) {
  const [p, setP] = useState<P>(product);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const path = `${Date.now()}-${slugify(file.name)}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { data: pub } = supabase.storage.from("product-images").getPublicUrl(path);
      setP(prev => ({ ...prev, images: [...prev.images, pub.publicUrl] }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setUploading(false); }
  };

  const save = async () => {
    setSaving(true);
    const slug = p.slug || slugify(p.name);
    const payload = { ...p, slug };
    const { error } = p.id
      ? await supabase.from("products").update(payload).eq("id", p.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) toast.error(error.message); else { toast.success("Saved"); onClose(); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto">
      <div className="bg-card border border-border w-full max-w-2xl p-8 my-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-display text-2xl">{p.id ? "Edit" : "New"} product</h3>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          <Inp label="Name" value={p.name} onChange={v => setP({ ...p, name: v, slug: p.slug || slugify(v) })} />
          <Inp label="Slug" value={p.slug} onChange={v => setP({ ...p, slug: v })} />
          <label className="block">
            <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Description</span>
            <textarea value={p.description} onChange={e => setP({ ...p, description: e.target.value })} rows={3} className="mt-1 w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-2" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <Inp label="Price (₦)" type="number" value={String(p.price_kobo / 100)} onChange={v => setP({ ...p, price_kobo: Math.round(Number(v) * 100) })} />
            <Inp label="Stock" type="number" value={String(p.stock)} onChange={v => setP({ ...p, stock: Number(v) })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Inp label="Category" value={p.category} onChange={v => setP({ ...p, category: v })} />
            <Inp label="Sizes (comma)" value={p.sizes.join(",")} onChange={v => setP({ ...p, sizes: v.split(",").map(s => s.trim()).filter(Boolean) })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={p.featured} onChange={e => setP({ ...p, featured: e.target.checked })} /> Featured
          </label>

          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-2">Images</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {p.images.map((src, i) => (
                <div key={i} className="relative">
                  <img src={resolveImage(src)} className="h-20 w-20 object-cover" alt="" />
                  <button onClick={() => setP({ ...p, images: p.images.filter((_, x) => x !== i) })} className="absolute -top-2 -right-2 bg-destructive rounded-full p-1"><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 border border-dashed border-border hover:border-gold px-4 py-2 cursor-pointer text-xs uppercase tracking-[0.18em]">
              <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload image"}
              <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); }} />
            </label>
          </div>
        </div>
        <div className="mt-8 flex gap-3 justify-end">
          <button onClick={onClose} className="px-6 py-3 border border-border text-xs uppercase tracking-[0.2em]">Cancel</button>
          <button onClick={save} disabled={saving} className="px-6 py-3 bg-gold text-gold-foreground text-xs uppercase tracking-[0.2em] disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}

function Inp({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} className="mt-1 w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-2" />
    </label>
  );
}
