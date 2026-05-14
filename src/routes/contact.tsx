import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — Phil Fashion" }] }),
  component: Contact,
});

function Contact() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24 grid md:grid-cols-2 gap-16">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Contact</p>
        <h1 className="mt-3 font-display text-5xl">Get in touch</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">For press, custom orders, or wholesale enquiries — the atelier is here.</p>
        <ul className="mt-10 space-y-4 text-sm">
          <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-gold" /> hello@philfashion.ng</li>
          <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-gold" /> +234 800 000 0000</li>
          <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-gold" /> Victoria Island, Lagos</li>
        </ul>
      </div>
      <form className="bg-card border border-border/60 p-8 space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Thanks — we'll be in touch."); }}>
        <input required placeholder="Name" className="w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
        <input required type="email" placeholder="Email" className="w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
        <textarea required rows={5} placeholder="Message" className="w-full bg-input/40 border border-border focus:border-gold outline-none px-3 py-3" />
        <button className="w-full bg-gold text-gold-foreground py-3 text-xs uppercase tracking-[0.2em]">Send</button>
      </form>
    </div>
  );
}
