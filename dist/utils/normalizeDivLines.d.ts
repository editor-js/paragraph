/**
 * Convert contenteditable div-lines to <br>-separated HTML.
 * Browsers may wrap soft line breaks in <div>s; sanitize allows only <br>, so
 * those divs would be stripped on save/merge and lines would collapse.
 * Example: <div>abc</div><div>def</div> -> abc<br>def
 *
 * @param {HTMLElement} element - Paragraph content root (or a nested wrapper)
 * @returns {string} HTML with <br> line breaks instead of div-lines
 */
export default function normalizeDivLines(element: HTMLElement): string;
