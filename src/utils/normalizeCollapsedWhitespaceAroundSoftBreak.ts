import isCollapsedWhitespaces from './isCollapsedWhitespaces';

/**
 * Drop collapsed-whitespace text nodes that are not visual lines next to a soft <br>:
 * leading `␠<br>…` and trailing `…<br>␠` (also `…<br>\n`).
 * After this, trailing `abc<br>␠` matches bare `abc<br>` for merge glue.
 *
 * @param {ParentNode} parent - Contenteditable root or merge fragment
 */
export default function normalizeCollapsedWhitespaceAroundSoftBreak(parent: ParentNode): void {
  const first = parent.firstChild;

  if (first !== null &&
    first.nodeType === Node.TEXT_NODE &&
    isCollapsedWhitespaces(first.textContent || '')) {
    const next = first.nextSibling;

    if (next !== null &&
      next.nodeType === Node.ELEMENT_NODE &&
      (next as HTMLElement).tagName === 'BR') {
      parent.removeChild(first);
    }
  }

  const last = parent.lastChild;

  if (last === null || last.nodeType !== Node.TEXT_NODE) {
    return;
  }

  if (!isCollapsedWhitespaces(last.textContent || '')) {
    return;
  }

  const previous = last.previousSibling;

  if (previous === null ||
    previous.nodeType !== Node.ELEMENT_NODE ||
    (previous as HTMLElement).tagName !== 'BR') {
    return;
  }

  parent.removeChild(last);
}
