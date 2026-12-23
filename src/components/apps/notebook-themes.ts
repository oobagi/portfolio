export interface NotebookTheme {
  name: string;
  accent: string;
  muted: string;
  border: string;
  statusBg: string;
  statusFg: string;
  bullet: string;
  number: (n: number) => string;
  checked: string;
  unchecked: string;
  quote: string;
  divider: string;
  heading?: "italic" | "underline" | "plain";
  code?: "center" | "right";
}

const dot = (n: number) => `${n}.`;

// Copied from notebook-cli's internal/theme/theme.go.
export const themes: NotebookTheme[] = [
  { name: "dark", accent: "#00BFFF", muted: "#777777", border: "#555555", statusBg: "#333333", statusFg: "#CCCCCC", bullet: "▸", number: dot, checked: "[✓]", unchecked: "[∙]", quote: "▏", divider: "┈" },
  { name: "ocean", accent: "#81D4FA", muted: "#6688AA", border: "#1A5276", statusBg: "#0D3B66", statusFg: "#B3E5FC", bullet: "‣", number: (n) => `${n}│`, checked: "◉", unchecked: "◎", quote: "┃", divider: "─┈", code: "center" },
  { name: "forest", accent: "#81C784", muted: "#6B8E6B", border: "#2E5E2E", statusBg: "#1B4332", statusFg: "#C8E6C9", bullet: "→", number: (n) => `${n}»`, checked: "[✓]", unchecked: "[·]", quote: "▕", divider: "─┼", code: "center" },
  { name: "sunset", accent: "#FFCC80", muted: "#A1887F", border: "#5D4037", statusBg: "#4E342E", statusFg: "#FFECB3", bullet: "★", number: (n) => `${n})`, checked: "◆", unchecked: "◇", quote: "┃", divider: "⁓", heading: "italic", code: "right" },
  { name: "monochrome", accent: "#FAFAFA", muted: "#757575", border: "#616161", statusBg: "#424242", statusFg: "#E0E0E0", bullet: "*", number: dot, checked: "[x]", unchecked: "[ ]", quote: "|", divider: "-", heading: "plain", code: "right" },
  { name: "rose", accent: "#F8BBD0", muted: "#AD8B9E", border: "#6D3B55", statusBg: "#4A1942", statusFg: "#FCE4EC", bullet: "◦", number: (n) => `${n}│`, checked: "❤", unchecked: "○", quote: "│", divider: "•", heading: "italic", code: "center" },
  { name: "cyberpunk", accent: "#00FFFF", muted: "#8B008B", border: "#6A0DAD", statusBg: "#1A0033", statusFg: "#FF00FF", bullet: "»", number: (n) => `[${n}]`, checked: "[█]", unchecked: "[░]", quote: "║", divider: "═", heading: "underline", code: "center" },
  { name: "minimal", accent: "#D0D0D0", muted: "#606060", border: "#484848", statusBg: "#282828", statusFg: "#A0A0A0", bullet: "–", number: (n) => `${n}│`, checked: "✔", unchecked: "·", quote: "│", divider: "·", heading: "plain", code: "right" },
  { name: "retro", accent: "#66FF66", muted: "#338833", border: "#226622", statusBg: "#003300", statusFg: "#33FF33", bullet: ">", number: (n) => `${n})`, checked: "[X]", unchecked: "[_]", quote: "::", divider: "=", heading: "underline" },
  { name: "nord", accent: "#81A1C1", muted: "#4C566A", border: "#3B4252", statusBg: "#2E3440", statusFg: "#D8DEE9", bullet: "⁃", number: dot, checked: "[✓]", unchecked: "[∙]", quote: "│", divider: "─" },
  { name: "solarized", accent: "#2AA198", muted: "#586E75", border: "#073642", statusBg: "#002B36", statusFg: "#93A1A1", bullet: "•", number: dot, checked: "(✓)", unchecked: "( )", quote: "┃", divider: "┄", heading: "underline", code: "center" },
  { name: "dracula", accent: "#FF79C6", muted: "#6272A4", border: "#44475A", statusBg: "#282A36", statusFg: "#F8F8F2", bullet: "❦", number: (n) => `${n}│`, checked: "▣", unchecked: "▢", quote: "▐", divider: "─┄", heading: "italic" },
  { name: "tokyo", accent: "#BB9AF7", muted: "#565F89", border: "#3B4261", statusBg: "#1A1B26", statusFg: "#C0CAF5", bullet: "└", number: (n) => `[${n}]`, checked: "☑", unchecked: "☐", quote: "▎", divider: "─", code: "right" },
  { name: "lavender", accent: "#DDD6FE", muted: "#7C6F9C", border: "#4C3D6B", statusBg: "#2E1065", statusFg: "#E9D5FF", bullet: "✧", number: dot, checked: "✦", unchecked: "✧", quote: "│", divider: "‥", heading: "italic", code: "center" },
  { name: "ember", accent: "#FB923C", muted: "#92400E", border: "#7C2D12", statusBg: "#431407", statusFg: "#FED7AA", bullet: "▶", number: (n) => `${n}▸`, checked: "●", unchecked: "○", quote: "█", divider: "━", heading: "underline" },
  { name: "catppuccin", accent: "#CBA6F7", muted: "#585B70", border: "#45475A", statusBg: "#1E1E2E", statusFg: "#CDD6F4", bullet: "∙", number: (n) => `${n})`, checked: "~✓~", unchecked: "~ ~", quote: "│", divider: "┉" },
];
