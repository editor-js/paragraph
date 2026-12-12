(function(){"use strict";try{if(typeof document<"u"){var e=document.createElement("style");e.appendChild(document.createTextNode(".ce-paragraph{line-height:1.6em;outline:none}.ce-block:only-of-type .ce-paragraph[data-placeholder-active]:empty:before,.ce-block:only-of-type .ce-paragraph[data-placeholder-active][data-empty=true]:before{content:attr(data-placeholder-active)}.ce-paragraph p:first-of-type{margin-top:0}.ce-paragraph p:last-of-type{margin-bottom:0}")),document.head.appendChild(e)}}catch(a){console.error("vite-plugin-css-injected-by-js",a)}})();
const m = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M8 9V7.2C8 7.08954 8.08954 7 8.2 7L12 7M16 9V7.2C16 7.08954 15.9105 7 15.8 7L12 7M12 7L12 17M12 17H10M12 17H14"/></svg>';
function u(s) {
  const e = document.createElement("div");
  e.innerHTML = s.trim();
  const i = document.createDocumentFragment();
  return i.append(...Array.from(e.childNodes)), i;
}
function a(s) {
  if ((s.textContent || "").trim() !== "")
    return !1;
  const i = Array.from(s.children);
  return i.length === 0 || i.length === 1 && i[0].tagName === "BR" ? !0 : i.every((n) => a(n));
}
function f(s) {
  return Array.from(s.children).some((i) => i.tagName === "DIV") ? d(s) : a(s) ? "" : s.innerHTML;
}
function d(s) {
  const e = Array.from(s.childNodes);
  if (!e.some((r) => r.nodeType === Node.ELEMENT_NODE && r.tagName === "DIV"))
    return s.innerHTML;
  const n = [];
  let t = "";
  const l = () => {
    t !== "" && (n.push(t), t = "");
  };
  for (const r of e) {
    if (r.nodeType === Node.ELEMENT_NODE && r.tagName === "DIV") {
      l(), n.push(f(r));
      continue;
    }
    if (r.nodeType === Node.TEXT_NODE) {
      const h = r.textContent || "";
      if (h.trim() === "")
        continue;
      t += h;
      continue;
    }
    r.nodeType === Node.ELEMENT_NODE && (t += r.outerHTML);
  }
  l();
  let o = n.join("<br>");
  return n.length > 1 && n[n.length - 1] === "" && (o += "<br>"), o;
}
/**
 * Base Paragraph Block for the Editor.js.
 * Represents a regular text block
 *
 * @author CodeX (team@codex.so)
 * @copyright CodeX 2018
 * @license The MIT License (MIT)
 */
class c {
  /**
   * Default placeholder for Paragraph Tool
   *
   * @returns {string}
   * @class
   */
  static get DEFAULT_PLACEHOLDER() {
    return "";
  }
  /**
   * Render plugin`s main Element and fill it with saved data
   *
   * @param {object} params - constructor params
   * @param {ParagraphData} params.data - previously saved data
   * @param {ParagraphConfig} params.config - user config for Tool
   * @param {object} params.api - editor.js api
   * @param {boolean} readOnly - read only mode flag
   */
  constructor({ data: e, config: i, api: n, readOnly: t }) {
    this.api = n, this.readOnly = t, this._CSS = {
      block: this.api.styles.block,
      wrapper: "ce-paragraph"
    }, this.readOnly || (this.onKeyUp = this.onKeyUp.bind(this)), this._placeholder = i.placeholder ? i.placeholder : c.DEFAULT_PLACEHOLDER, this._data = e ?? {}, this._element = null, this._preserveBlank = i.preserveBlank ?? !1;
  }
  /**
   * Check if text content is empty and set empty string to inner html.
   * We need this because some browsers (e.g. Safari) insert <br> into empty contenteditanle elements
   *
   * @param {KeyboardEvent} e - key up event
   */
  onKeyUp(e) {
    if (e.code !== "Backspace" && e.code !== "Delete" || !this._element)
      return;
    const { textContent: i } = this._element;
    i === "" && (this._element.innerHTML = "");
  }
  /**
   * Create Tool's view
   *
   * @returns {HTMLDivElement}
   * @private
   */
  drawView() {
    const e = document.createElement("DIV");
    return e.classList.add(this._CSS.wrapper, this._CSS.block), e.contentEditable = "false", e.dataset.placeholderActive = this.api.i18n.t(this._placeholder), this._data.text && (e.innerHTML = this._data.text), this.readOnly || (e.contentEditable = "true", e.addEventListener("keyup", this.onKeyUp)), e;
  }
  /**
   * Return Tool's view
   *
   * @returns {HTMLDivElement}
   */
  render() {
    return this._element = this.drawView(), this._element;
  }
  /**
   * Method that specified how to merge two Text blocks.
   * Called by Editor.js by backspace at the beginning of the Block
   *
   * @param {ParagraphData} data
   * @public
   */
  merge(e) {
    if (!this._element)
      return;
    this._data.text += e.text;
    const i = u(e.text), n = this._element.lastChild;
    n && n.nodeType === Node.ELEMENT_NODE && n.tagName === "BR" && this._element.removeChild(n);
    let t = this._element;
    for (; t.lastChild && t.lastChild.nodeType === Node.ELEMENT_NODE && t.lastChild.tagName === "DIV"; )
      t = t.lastChild;
    const l = i.firstChild;
    if (l !== null && l.nodeType === Node.ELEMENT_NODE && l.tagName === "DIV") {
      const r = i.removeChild(l);
      if (!a(r)) {
        if (t !== this._element && a(t))
          for (; t.firstChild; )
            t.removeChild(t.firstChild);
        for (; r.firstChild; )
          t.appendChild(r.firstChild);
      }
      this._element.appendChild(i);
    } else {
      if (i.firstChild && t !== this._element && a(t))
        for (; t.firstChild; )
          t.removeChild(t.firstChild);
      t.appendChild(i);
    }
    this._element.normalize();
  }
  /**
   * Validate Paragraph block data:
   * - check for emptiness
   *
   * @param {ParagraphData} savedData — data received after saving
   * @returns {boolean} false if saved data is not correct, otherwise true
   * @public
   */
  validate(e) {
    return !(e.text.trim() === "" && !this._preserveBlank);
  }
  /**
   * Extract Tool's data from the view
   *
   * @param {HTMLDivElement} toolsContent - Paragraph tools rendered view
   * @returns {ParagraphData} - saved data
   * @public
   */
  save(e) {
    return {
      text: d(e)
    };
  }
  /**
   * On paste callback fired from Editor.
   *
   * @param {HTMLPasteEvent} event - event with pasted data
   * @returns {Promise<void>} resolves when the pasted content is rendered
   */
  onPaste(e) {
    const i = {
      text: e.detail.data.innerHTML
    };
    return this._data = i, new Promise((n) => {
      window.requestAnimationFrame(() => {
        this._element && (this._element.innerHTML = this._data.text || ""), n();
      });
    });
  }
  /**
   * Enable Conversion Toolbar. Paragraph can be converted to/from other tools
   * @returns {ConversionConfig}
   */
  static get conversionConfig() {
    return {
      export: "text",
      // to convert Paragraph to other block, use 'text' property of saved data
      import: "text"
      // to covert other block's exported string to Paragraph, fill 'text' property of tool data
    };
  }
  /**
   * Sanitizer rules
   * @returns {SanitizerConfig} - Edtior.js sanitizer config
   */
  static get sanitize() {
    return {
      text: {
        br: !0
      }
    };
  }
  /**
   * Returns true to notify the core that read-only mode is supported
   *
   * @returns {boolean}
   */
  static get isReadOnlySupported() {
    return !0;
  }
  /**
   * Used by Editor paste handling API.
   * Provides configuration to handle P tags.
   *
   * @returns {PasteConfig} - Paragraph Paste Setting
   */
  static get pasteConfig() {
    return {
      tags: ["P"]
    };
  }
  /**
   * Icon and title for displaying at the Toolbox
   *
   * @returns {ToolboxConfig} - Paragraph Toolbox Setting
   */
  static get toolbox() {
    return {
      icon: m,
      title: "Text"
    };
  }
}
export {
  c as default
};
