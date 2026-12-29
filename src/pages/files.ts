/** Hands a file to the user: the share sheet on a phone, a download on a PC. */
export async function share(blob: Blob, name: string): Promise<boolean> {
  const f = new File([blob], name, { type: blob.type }), phone = matchMedia('(pointer: coarse)').matches;
  if (phone && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if ((e as Error).name == 'AbortError') return false; } }
  const a = document.createElement('a'), url = URL.createObjectURL(f); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); return true;
}
