/**
 * Which content entries stay unpublished: drafts (`isDraft: true`) and every post under a draft
 * parent (`parentPost`, at any depth), whether or not the child is a draft itself.
 * Ids and parent references are compared case-insensitively, like post routes.
 */
export interface DraftSource {
  id: string;
  data: { isDraft?: unknown; parentPost?: unknown };
}

export function unpublishedIds(entries: readonly DraftSource[]): Set<string> {
  const byId = new Map(entries.map((e) => [e.id.toLowerCase(), e]));
  const hidden = (id: string, seen: Set<string>): boolean => {
    const entry = byId.get(id);
    if (!entry || seen.has(id)) return false;
    if (entry.data.isDraft === true) return true;
    seen.add(id);
    const parent = entry.data.parentPost;
    return typeof parent === 'string' && hidden(parent.toLowerCase(), seen);
  };
  return new Set(entries.filter((e) => hidden(e.id.toLowerCase(), new Set())).map((e) => e.id));
}
