type Tool = {
  name: string
  iconPath: string
  /** When set, the SVG silhouette is tinted via CSS mask. Omit for multi-color marks. */
  color?: string
  orbitOrder?: number
}

export const tools: Tool[] = [
  { name: 'VS Code', iconPath: '/icons/vscode.svg', orbitOrder: 4 },
  { name: 'Antigravity', iconPath: '/icons/antigravity.svg', orbitOrder: 1 },
  { name: 'Codex', iconPath: '/icons/codex.svg', color: '#000000', orbitOrder: 2 },
  { name: 'Claude Code', iconPath: '/icons/claude-code-logo.png', orbitOrder: 3 },
  { name: 'Google Workspace', iconPath: '/icons/googleworkspace.svg' },
  { name: 'GitHub', iconPath: '/icons/ai/github.svg', orbitOrder: 5 },
  { name: 'Vercel', iconPath: '/icons/vercel.svg', orbitOrder: 6 },
]

export const orbitTools = tools
  .filter((tool): tool is Tool & { orbitOrder: number } => tool.orbitOrder !== undefined)
  .sort((a, b) => a.orbitOrder - b.orbitOrder)
