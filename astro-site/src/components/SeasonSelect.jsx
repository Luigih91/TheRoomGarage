import { useLanguage } from "../i18n/LanguageContext";
import { sport } from "../lib/sport";

export function SeasonSelect({ year, onChange }) {
  const { t } = useLanguage();
  return (
    <label className="inline-flex items-center gap-3 font-mono text-xs uppercase text-zinc-300">
      {t("seasonLabel")}
      <select value={year} onChange={event => onChange(Number(event.target.value))}
        data-testid="sport-season-select" className="border border-white/20 bg-carbon px-3 py-2 text-zinc-100">
        {sport.years.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}
