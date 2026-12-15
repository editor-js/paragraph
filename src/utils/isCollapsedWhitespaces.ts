/**
 * True when text is only collapsed whitespace (space, tab, LF, CR) — not nbsp.
 *
 * @param {string} textContent - Text to check
 * @returns {boolean}
 */
export default function isCollapsedWhitespaces(textContent: string): boolean {
  /**
   * Whitespace here is only:
   * "\t" TAB \u0009
   * "\n" LF  \u000A
   * "\r" CR  \u000D
   * " "  SPC \u0020
   */
  return !/[^\t\n\r ]/.test(textContent);
}
