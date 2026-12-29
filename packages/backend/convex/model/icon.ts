const ICON_ADDRESS = /^(?:https?:|data:image\/)/u;
export const MAX_ICON_ADDRESS_LENGTH = 4096;

export function iconAddress(candidate: string | undefined, pageUrl?: string) {
  const address = candidate && URL.parse(candidate, pageUrl)?.href;
  return address &&
    ICON_ADDRESS.test(address) &&
    address.length <= MAX_ICON_ADDRESS_LENGTH
    ? address
    : undefined;
}
