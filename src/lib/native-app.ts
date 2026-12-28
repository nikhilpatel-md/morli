/** True only inside the Capacitor iPhone/iPad shell. The website stays unchanged. */
export function isNativeMorliApp(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}
