(function(){"use strict";try{if(typeof document<"u"){var e=document.createElement("style");e.appendChild(document.createTextNode(".ce-paragraph{line-height:1.6em;outline:none}.ce-block:only-of-type .ce-paragraph[data-placeholder-active]:empty:before,.ce-block:only-of-type .ce-paragraph[data-placeholder-active][data-empty=true]:before{content:attr(data-placeholder-active)}.ce-paragraph p:first-of-type{margin-top:0}.ce-paragraph p:last-of-type{margin-bottom:0}")),document.head.appendChild(e)}}catch(a){console.error("vite-plugin-css-injected-by-js",a)}})();
const u = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M8 9V7.2C8 7.08954 8.08954 7 8.2 7L12 7M16 9V7.2C16 7.08954 15.9105 7 15.8 7L12 7M12 7L12 17M12 17H10M12 17H14"/></svg>';
function f(s) {
  const e = document.createElement("div");
  e.innerHTML = s.trim();
  const t = document.createDocumentFragment();
  return t.append(...Array.from(e.childNodes)), t;
}
function l(s) {
  if ((s.textContent || "").trim() !== "")
    return !1;
  const t = Array.from(s.children);
  return t.length === 0 || t.length === 1 && t[0].tagName === "BR" ? !0 : t.every((n) => l(n));
}
function m(s) {
  return Array.from(s.children).some((t) => t.tagName === "DIV") ? h(s) : l(s) ? "" : s.innerHTML;
}
function h(s) {
  const e = Array.from(s.childNodes);
  if (!e.some((r) => r.nodeType === Node.ELEMENT_NODE && r.tagName === "DIV"))
    return s.innerHTML;
  const n = [];
  let i = "";
  const a = () => {
    i !== "" && (n.push(i), i = "");
  };
  for (const r of e) {
    if (r.nodeType === Node.ELEMENT_NODE && r.tagName === "DIV") {
      a(), n.push(m(r));
      continue;
    }
    if (r.nodeType === Node.TEXT_NODE) {
      const d = r.textContent || "";
      if (d.trim() === "")
        continue;
      i += d;
      continue;
    }
    r.nodeType === Node.ELEMENT_NODE && (i += r.outerHTML);
  }
  a();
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
  constructor({ data: e, config: t, api: n, readOnly: i }) {
    this.api = n, this.readOnly = i, this._CSS = {
      block: this.api.styles.block,
      wrapper: "ce-paragraph"
    }, this.readOnly || (this.onKeyUp = this.onKeyUp.bind(this)), this._placeholder = t.placeholder ? t.placeholder : c.DEFAULT_PLACEHOLDER, this._data = e ?? {}, this._element = null, this._preserveBlank = t.preserveBlank ?? !1;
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
    const { textContent: t } = this._element;
    t === "" && (this._element.innerHTML = "");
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
    const t = f(e.text), n = this._element.lastChild;
    n && n.nodeType === Node.ELEMENT_NODE && n.tagName === "BR" && this._element.removeChild(n);
    let i = this._element;
    for (; i.lastChild && i.lastChild.nodeType === Node.ELEMENT_NODE && i.lastChild.tagName === "DIV"; )
      i = i.lastChild;
    const a = t.firstChild;
    if (a !== null && a.nodeType === Node.ELEMENT_NODE && a.tagName === "DIV") {
      const r = t.removeChild(a);
      if (!l(r)) {
        if (l(i))
          for (; i.firstChild; )
            i.removeChild(i.firstChild);
        for (; r.firstChild; )
          i.appendChild(r.firstChild);
      }
      this._element.appendChild(t);
    } else {
      if (t.firstChild && l(i))
        for (; i.firstChild; )
          i.removeChild(i.firstChild);
      i.appendChild(t);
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
      text: h(e)
    };
  }
  /**
   * On paste callback fired from Editor.
   *
   * @param {HTMLPasteEvent} event - event with pasted data
   * @returns {Promise<void>} resolves when the pasted content is rendered
   */
  onPaste(e) {
    const t = {
      text: e.detail.data.innerHTML
    };
    return this._data = t, new Promise((n) => {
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
      icon: u,
      title: "Text"
    };
  }
}
export {
  c as default
};
