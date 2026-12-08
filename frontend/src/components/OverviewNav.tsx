import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../i18n/I18nContext";

export function OverviewNav({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const zh = lang === "zh";
  const label = zh ? "本页目录" : "On this page";
  const sections = [
    ["new-this-week", zh ? "本周最新" : "New"],
    ["picks", zh ? "精选推荐" : "Picks"],
    ["categories", zh ? "协议分类" : "Categories"],
    ["scenarios", zh ? "工作流" : "Workflows"],
    ["add-skill", zh ? "添加技能" : "Add Skill"],
  ];

  if (compact) return (
    <select aria-label={label} value="" className="ps-input min-h-11"
      onChange={e => navigate(`/#${e.target.value}`)}>
      <option value="" disabled>{label}</option>
      {sections.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
    </select>
  );
  return (
    <nav aria-label={label} className="flex gap-1.5">
      {sections.map(([id, text]) => (
        <Link key={id} to={`/#${id}`} className="inline-flex min-h-11 items-center rounded-md px-2.5 text-xs text-[var(--ps-text-secondary)] hover:bg-[var(--hover-surface)] hover:text-[var(--ps-neon-cyan)]">{text}</Link>
      ))}
    </nav>
  );
}
