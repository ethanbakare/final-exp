/** What was written stays in this tab only, until it is sent. */
export const OPEN_KEY = 'mail-open';
const DRAFT_KEY = 'mail-draft';
export type Draft = { from: string; subject: string; text: string };

export const readDraft = (): Partial<Draft> => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}');
  } catch {
    return {};
  }
};
export const keepDraft = (draft: Draft) => {
  try {
    if (draft.from || draft.subject || draft.text) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {}
};
export const keepOpen = (open: boolean) => {
  try {
    if (open) sessionStorage.setItem(OPEN_KEY, '1');
    else sessionStorage.removeItem(OPEN_KEY);
  } catch {}
};
