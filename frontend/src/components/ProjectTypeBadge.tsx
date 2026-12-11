import { useI18n } from "../i18n/I18nContext";

const TYPE_CONFIG: Record<string, { label_zh: string; label_en: string; borderColor: string; bgColor: string; textColor: string }> = {
  "agent-framework": { label_zh: "Agent 框架", label_en: "Agent framework", borderColor: "rgba(168,85,247,0.3)", bgColor: "rgba(168,85,247,0.1)", textColor: "var(--ps-neon-purple)" },
  "mcp-server": { label_zh: "MCP", label_en: "MCP", borderColor: "rgba(0,240,255,0.3)", bgColor: "rgba(0,240,255,0.08)", textColor: "var(--ps-neon-cyan)" },
  "claude-skill": { label_zh: "Claude", label_en: "Claude", borderColor: "rgba(168,85,247,0.3)", bgColor: "rgba(168,85,247,0.1)", textColor: "var(--ps-neon-purple)" },
  "codex-skill": { label_zh: "Codex", label_en: "Codex", borderColor: "rgba(34,211,238,0.3)", bgColor: "rgba(34,211,238,0.1)", textColor: "var(--ps-neon-green)" },
  "agent-tool": { label_zh: "Agent 工具", label_en: "Agent tool", borderColor: "rgba(0,240,255,0.3)", bgColor: "rgba(0,240,255,0.08)", textColor: "var(--ps-neon-cyan)" },
  "llm-plugin": { label_zh: "LLM 插件", label_en: "LLM plugin", borderColor: "rgba(245,158,11,0.3)", bgColor: "rgba(245,158,11,0.1)", textColor: "var(--ps-neon-amber)" },
  "skill": { label_zh: "技能", label_en: "Skill", borderColor: "rgba(34,211,238,0.3)", bgColor: "rgba(34,211,238,0.1)", textColor: "var(--ps-neon-green)" },
  "tool": { label_zh: "工具", label_en: "Tool", borderColor: "rgba(148,163,184,0.3)", bgColor: "rgba(148,163,184,0.08)", textColor: "var(--ps-text-secondary)" },
};

interface Props {
  type: string;
}

export function ProjectTypeBadge({ type }: Props) {
  const { lang } = useI18n();
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG["tool"];
  return (
    <span
      className="px-1.5 py-0.5 text-[11px] font-medium rounded whitespace-nowrap shrink-0"
      style={{ border: `1px solid ${cfg.borderColor}`, background: cfg.bgColor, color: cfg.textColor }}
    >
      {lang === "zh" ? cfg.label_zh : cfg.label_en}
    </span>
  );
}
