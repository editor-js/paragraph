import isNodeVisuallyEmpty from './isNodeVisuallyEmpty';

/**
 * Serialize a single div-line's inner content.
 * Nested wrapper divs are normalized recursively; empty lines become ''.
 *
 * @param {HTMLElement} div - A line <div>
 * @returns {string} - Line HTML without the wrapping <div>
 */
function divToLineContent(div: HTMLElement): string {
  const hasNestedDiv = Array.from(div.children).some((child) => {
    return child.tagName === 'DIV';
  });

  if (hasNestedDiv) {
    return normalizeDivLines(div);
  }

  if (isNodeVisuallyEmpty(div)) {
    return '';
  }

  return div.innerHTML;
}

/**
 * Convert contenteditable div-lines to <br>-separated HTML.
 * Browsers may wrap soft line breaks in <div>s; sanitize allows only <br>, so
 * those divs would be stripped on save/merge and lines would collapse.
 * Example: <div>abc</div><div>def</div> -> abc<br>def
 *
 * @param {HTMLElement} element - Paragraph content root (or a nested wrapper)
 * @returns {string} HTML with <br> line breaks instead of div-lines
 */
export default function normalizeDivLines(element: HTMLElement): string {
  const children = Array.from(element.childNodes);
  const hasDirectDiv = children.some((node) => {
    return node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName === 'DIV';
  });

  if (!hasDirectDiv) {
    return element.innerHTML;
  }

  const lines: string[] = [];
  let inlineHtml = '';

  /**
   * Push buffered leading/adjacent inline content as its own line
   */
  const flushInline = (): void => {
    if (inlineHtml !== '') {
      lines.push(inlineHtml);
      inlineHtml = '';
    }
  };

  for (const child of children) {
    if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName === 'DIV') {
      flushInline();
      lines.push(divToLineContent(child as HTMLElement));
      continue;
    }

    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent || '';

      /**
       * Skip whitespace-only text nodes between div-lines (browser formatting)
       */
      if (text.trim() === '') {
        continue;
      }

      inlineHtml += text;
      continue;
    }

    if (child.nodeType === Node.ELEMENT_NODE) {
      inlineHtml += (child as HTMLElement).outerHTML;
    }
  }

  flushInline();

  let result = lines.join('<br>');

  /**
   * A trailing empty line must be `...<br><br>` to render as an empty visual line.
   * `join` alone yields a single trailing <br>, which is not a line.
   */
  if (lines.length > 1 && lines[lines.length - 1] === '') {
    result += '<br>';
  }

  return result;
}
