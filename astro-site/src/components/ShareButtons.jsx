import { useState } from "react";
import { Twitter, Facebook, MessageCircle, Link2, Check } from "lucide-react";
import { toast } from "sonner";
import { SITE } from "../config/site";
import { useLanguage } from "../i18n/LanguageContext";

export function ShareButtons({ slug, title }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const url = `${SITE.url}/articolo/${slug}`;
  const shareText = `${title} — ${SITE.name}`;

  const channels = [
    {
      id: "x",
      label: "X",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      icon: MessageCircle,
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`,
    },
    {
      id: "facebook",
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      toast.success(t("linkCopied"));
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error(url);
    }
  };

  return (
    <div className="flex items-center gap-2" data-testid="share-buttons">
      <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400 mr-1">{t("shareLabel")}</span>
      {channels.map((c) => (
        <a
          key={c.id}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("shareLabel")} — ${c.label}`}
          data-testid={`share-${c.id}-button`}
          className="flex h-9 w-9 items-center justify-center border border-white/15 text-zinc-400 hover:border-red-500 hover:text-red-400 transition-colors duration-300"
        >
          <c.icon size={14} />
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={t("linkCopied")}
        data-testid="share-copy-button"
        className="flex h-9 w-9 items-center justify-center border border-white/15 text-zinc-400 hover:border-red-500 hover:text-red-400 transition-colors duration-300"
      >
        {copied ? <Check size={14} className="text-red-400" /> : <Link2 size={14} />}
      </button>
    </div>
  );
}
