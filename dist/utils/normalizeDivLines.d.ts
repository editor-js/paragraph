/**
 * Normalize browser-generated block <div> lines into <br>-separated HTML.
 * Keeps the same visual lines so Paragraph.sanitize ({ br: true }) does not
 * collapse multi-line content on save / merge.
 *
 * Examples:
 * - <div>abc</div><div>def</div> -> abc<br>def
 * - xyz<div>abc</div> -> xyz<br>abc
 * - <div><br></div> between lines -> an empty line (extra <br>)
 * - <div><b>a</b>c</div> -> <b>a</b>c
 *
 * @param {HTMLElement} element - Paragraph content root (or a nested wrapper)
 * @returns {string} - HTML using <br> for line breaks instead of <div> lines
 */
export default function normalizeDivLines(element: HTMLElement): string;
