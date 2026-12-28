/** What to say when the demo's own limits held a recording or a photo back; null for any other answer. */
export async function limitMessage(response: Response, tooLarge: string): Promise<string | null> {
  if (response.status === 413) return tooLarge;
  if (response.status !== 429) return null;
  const data = await response.json().catch(() => null);
  return data?.short || 'Demo limit reached, try later';
}
