/** Copies a text; false when the browser refused (Safari does without a tap just before, Chrome in a window behind). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
