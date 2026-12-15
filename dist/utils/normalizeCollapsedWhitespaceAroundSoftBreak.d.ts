/**
 * Drop collapsed-whitespace text nodes that are not visual lines next to a soft <br>:
 * leading `␠<br>…` and trailing `…<br>␠` (also `…<br>\n`).
 * After this, trailing `abc<br>␠` matches bare `abc<br>` for merge glue.
 *
 * @param {ParentNode} parent - Contenteditable root or merge fragment
 */
export default function normalizeCollapsedWhitespaceAroundSoftBreak(parent: ParentNode): void;
