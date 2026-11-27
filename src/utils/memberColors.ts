const MEMBER_COLORS = [
  { bg: '#3b82f6', text: '#ffffff' }, // blue
  { bg: '#10b981', text: '#ffffff' }, // emerald
  { bg: '#f59e0b', text: '#ffffff' }, // amber
  { bg: '#ef4444', text: '#ffffff' }, // red
  { bg: '#8b5cf6', text: '#ffffff' }, // violet
  { bg: '#ec4899', text: '#ffffff' }, // pink
  { bg: '#06b6d4', text: '#ffffff' }, // cyan
  { bg: '#84cc16', text: '#1f2937' }, // lime
  { bg: '#f97316', text: '#ffffff' }, // orange
  { bg: '#6366f1', text: '#ffffff' }, // indigo
];

const UNASSIGNED_COLOR = { bg: '#94a3b8', text: '#ffffff' };

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function getMemberColor(memberId: string | undefined): { bg: string; text: string } {
  if (!memberId) return UNASSIGNED_COLOR;
  const index = hashString(memberId) % MEMBER_COLORS.length;
  return MEMBER_COLORS[index];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}
