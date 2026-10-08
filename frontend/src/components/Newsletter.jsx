import { useState } from "react";
import { toast } from "sonner";
import { Send, Users } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { subscribeNewsletter } from "../lib/api";

export function Newsletter() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.includes("@") || !consent) {
      toast.error(t("newsInvalid"));
      return;
    }
    setBusy(true);
    try {
      await subscribeNewsletter(email, consent);
      toast.success(t("newsSuccess"));
      setEmail("");
      setConsent(false);
    } catch {
      toast.error(t("newsError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-testid="newsletter-signup-block" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10">
      <Reveal>
        <div className="relative overflow-hidden border border-white/10 bg-surface px-6 py-12 sm:px-12 lg:px-16 lg:py-16">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-red-500/10 blur-3xl" aria-hidden="true" />
          <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("newsEyebrow")}</p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("newsTitle")}</h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-400">{t("newsDesc")}</p>
              <p className="mt-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500" data-testid="newsletter-social-proof">
                <Users size={13} className="text-telemetry" />
                {t("newsProof")}
              </p>
            </div>
            <form onSubmit={submit} className="w-full" data-testid="newsletter-form" noValidate>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("newsPlaceholder")}
                  data-testid="newsletter-email-input"
                  className="h-12 flex-1 border border-white/15 bg-carbon px-4 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-500 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={busy}
                  data-testid="newsletter-submit-button"
                  className="inline-flex h-12 items-center justify-center gap-2 bg-red-500 px-7 font-display text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-red-600 disabled:opacity-50 transition-colors duration-300"
                >
                  {t("newsButton")}
                  <Send size={14} />
                </button>
              </div>
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-zinc-500" data-testid="newsletter-consent-label">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  data-testid="newsletter-consent-checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-red-500"
                />
                {t("newsConsent")}
              </label>
            </form>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
