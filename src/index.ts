/**
 * Build styles
 */
import './index.css';

import { IconText } from '@codexteam/icons';
import makeFragment from './utils/makeFragment';
import isNodeVisuallyEmpty from './utils/isNodeVisuallyEmpty';
import normalizeDivLines from './utils/normalizeDivLines';
import normalizeCollapsedWhitespaceAroundSoftBreak from './utils/normalizeCollapsedWhitespaceAroundSoftBreak';

import type {
  API,
  ConversionConfig,
  HTMLPasteEvent,
  PasteConfig,
  SanitizerConfig,
  ToolConfig,
  ToolboxConfig,
} from '@editorjs/editorjs';

/**
 * Base Paragraph Block for the Editor.js.
 * Represents a regular text block
 *
 * @author CodeX (team@codex.so)
 * @copyright CodeX 2018
 * @license The MIT License (MIT)
 */

/**
 * @typedef {object} ParagraphConfig
 * @property {string} placeholder - placeholder for the empty paragraph
 * @property {boolean} preserveBlank - Whether or not to keep blank paragraphs when saving editor data
 */
export interface ParagraphConfig extends ToolConfig {
  /**
   * Placeholder for the empty paragraph
   */
  placeholder?: string;

  /**
   * Whether or not to keep blank paragraphs when saving editor data
   */
  preserveBlank?: boolean;
}

/**
 * @typedef {object} ParagraphData
 * @description Tool's input and output data format
 * @property {string} text — Paragraph's content. Can include HTML tags: <a><b><i>
 */
export interface ParagraphData {
  /**
   * Paragraph's content
   */
  text: string;
}

/**
 * @typedef {object} ParagraphParams
 * @description Constructor params for the Paragraph tool, use to pass initial data and settings
 * @property {ParagraphData} data - Preload data for the paragraph.
 * @property {ParagraphConfig} config - The configuration for the paragraph.
 * @property {API} api - The Editor.js API.
 * @property {boolean} readOnly - Is paragraph is read-only.
 */
interface ParagraphParams {
  /**
   * Initial data for the paragraph
   */
  data: ParagraphData;
  /**
   * Paragraph tool configuration
   */
  config: ParagraphConfig;
  /**
   * Editor.js API
   */
  api: API;
  /**
   * Is paragraph read-only.
   */
  readOnly: boolean;
}

/**
 * @typedef {object} ParagraphCSS
 * @description CSS classes names
 * @property {string} block - Editor.js CSS Class for block
 * @property {string} wrapper - Paragraph CSS Class
 */
interface ParagraphCSS {
  /**
   * Editor.js CSS Class for block
   */
  block: string;
  /**
   * Paragraph CSS Class
   */
  wrapper: string;
}

export default class Paragraph {
  /**
   * Default placeholder for Paragraph Tool
   *
   * @returns {string}
   * @class
   */
  static get DEFAULT_PLACEHOLDER() {
    return '';
  }

  /**
   * The Editor.js API
   */
  api: API;

  /**
   * Is Paragraph Tool read-only
   */
  readOnly: boolean;

  /**
   * Paragraph Tool's CSS classes
   */
  private _CSS: ParagraphCSS;

  /**
   * Placeholder for Paragraph Tool
   */
  private _placeholder: string;

  /**
   * Paragraph's data
   */
  private _data: ParagraphData;

  /**
   * Paragraph's main Element
   */
  private _element: HTMLDivElement | null;

  /**
   * Whether or not to keep blank paragraphs when saving editor data
   */
  private _preserveBlank: boolean;

  /**
   * Render plugin`s main Element and fill it with saved data
   *
   * @param {object} params - constructor params
   * @param {ParagraphData} params.data - previously saved data
   * @param {ParagraphConfig} params.config - user config for Tool
   * @param {object} params.api - editor.js api
   * @param {boolean} readOnly - read only mode flag
   */
  constructor({ data, config, api, readOnly }: ParagraphParams) {
    this.api = api;
    this.readOnly = readOnly;

    this._CSS = {
      block: this.api.styles.block,
      wrapper: 'ce-paragraph',
    };

    if (!this.readOnly) {
      this.onKeyUp = this.onKeyUp.bind(this);
    }

    /**
     * Placeholder for paragraph if it is first Block
     *
     * @type {string}
     */
    this._placeholder = config.placeholder
      ? config.placeholder
      : Paragraph.DEFAULT_PLACEHOLDER;
    this._data = data ?? {};
    this._element = null;
    this._preserveBlank = config.preserveBlank ?? false;
  }

  /**
   * Check if text content is empty and set empty string to inner html.
   * We need this because some browsers (e.g. Safari) insert <br> into empty contenteditanle elements
   *
   * @param {KeyboardEvent} e - key up event
   */
  onKeyUp(e: KeyboardEvent): void {
    if (e.code !== 'Backspace' && e.code !== 'Delete') {
      return;
    }

    if (!this._element) {
      return;
    }

    const { textContent } = this._element;

    if (textContent === '') {
      this._element.innerHTML = '';
    }
  }

  /**
   * Create Tool's view
   *
   * @returns {HTMLDivElement}
   * @private
   */
  drawView(): HTMLDivElement {
    const div = document.createElement('DIV');

    div.classList.add(this._CSS.wrapper, this._CSS.block);
    div.contentEditable = 'false';
    div.dataset.placeholderActive = this.api.i18n.t(this._placeholder);

    if (this._data.text) {
      div.innerHTML = this._data.text;
    }

    if (!this.readOnly) {
      div.contentEditable = 'true';
      div.addEventListener('keyup', this.onKeyUp);
    }

    /**
     * bypass property 'align' required in html div element
     */
    return div as HTMLDivElement;
  }

  /**
   * Return Tool's view
   *
   * @returns {HTMLDivElement}
   */
  render(): HTMLDivElement {
    this._element = this.drawView();

    return this._element;
  }

  /**
   * Method that specified how to merge two Text blocks.
   * Called by Editor.js by backspace at the beginning of the Block
   *
   * @param {ParagraphData} data
   * @public
   */
  merge(data: ParagraphData): void {
    if (!this._element) {
      return;
    }

    this._data.text += data.text;

    /**
     * We use appendChild instead of innerHTML to keep the links of the existing nodes
     * (for example, shadow caret)
     */
    const fragment = makeFragment(data.text);

    /**
     * Soft-break whitespace is not a visual line: drop leading `␠<br>` on the fragment
     * and trailing `<br>␠` / `<br>\n` on the target so they match bare `<br>` glue.
     */
    normalizeCollapsedWhitespaceAroundSoftBreak(fragment);
    normalizeCollapsedWhitespaceAroundSoftBreak(this._element);

    /**
     * Line-glue merge: result = currentLines[0..n-2] + (currentLast + fragmentFirst) + fragmentLines[1..].
     * A single trailing <br> after content is not a visual line — strip one before gluing.
     * Examples:
     * - abc<br> + 'Next' -> abcNext
     * - abc<br>␠ / abc<br>\n + 'Next' -> abcNext (same as abc<br>)
     * - abc<br><br> + 'Next' -> abc<br>Next
     * - <div>abc</div><br> + 'Next' -> <div>abcNext</div>
     */
    const trailing = this._element.lastChild;

    if (trailing &&
      trailing.nodeType === Node.ELEMENT_NODE &&
      (trailing as HTMLElement).tagName === 'BR') {
      this._element.removeChild(trailing);
    }

    /**
     * Deepest last line <div>, or the root when there are no line divs.
     */
    let appendTarget: HTMLElement = this._element;

    while (appendTarget.lastChild &&
      appendTarget.lastChild.nodeType === Node.ELEMENT_NODE &&
      (appendTarget.lastChild as HTMLElement).tagName === 'DIV') {
      appendTarget = appendTarget.lastChild as HTMLElement;
    }

    const firstNode = fragment.firstChild;
    const firstLineIsDiv = firstNode !== null &&
      firstNode.nodeType === Node.ELEMENT_NODE &&
      (firstNode as HTMLElement).tagName === 'DIV';

    if (firstLineIsDiv) {
      /**
       * Fragment starts with a div-line: unwrap that line into the current last line,
       * then append any remaining fragment lines onto the root.
       * Examples:
       * - xyz + <div>abc</div><div>def</div> -> xyzabc<div>def</div>
       * - xyz + <div><br></div><div>abc</div> -> xyz<div>abc</div>
       * - <div>xyz</div><div><br></div> + <div><br></div><div>abc</div> ->
       *   <div>xyz</div><div><br></div><div>abc</div>
       */
      const firstLine = fragment.removeChild(firstNode) as HTMLElement;

      if (!isNodeVisuallyEmpty(firstLine)) {
        /**
         * Clear placeholder content only inside an empty line <div>, never the root.
         * Clearing the root would drop leftover empty <br> lines (P5: <br><br> + Next).
         */
        if (appendTarget !== this._element && isNodeVisuallyEmpty(appendTarget)) {
          while (appendTarget.firstChild) {
            appendTarget.removeChild(appendTarget.firstChild);
          }
        }

        while (firstLine.firstChild) {
          appendTarget.appendChild(firstLine.firstChild);
        }
      }

      this._element.appendChild(fragment);
    } else {
      /**
       * Text / inline / <br>-separated fragment: append into the deepest last line.
       * Empty last line keeps its div and replaces the placeholder <br>.
       * Leading <br> content appends as-is (empty first line glues without an extra div).
       * Examples:
       * - <div>abc</div><div>def</div> + 'Next' -> <div>abc</div><div>defNext</div>
       * - <div><br></div><div>abc</div><div><br></div> + 'Next' ->
       *   <div><br></div><div>abc</div><div>Next</div>
       * - xyz + <br>abc -> xyz<br>abc
       * - <br><br> + 'Next' -> <br>Next (do not clear the remaining root <br>)
       */
      if (fragment.firstChild &&
        appendTarget !== this._element &&
        isNodeVisuallyEmpty(appendTarget)) {
        while (appendTarget.firstChild) {
          appendTarget.removeChild(appendTarget.firstChild);
        }
      }

      appendTarget.appendChild(fragment);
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
  validate(savedData: ParagraphData): boolean {
    if (savedData.text.trim() === '' && !this._preserveBlank) {
      return false;
    }

    return true;
  }

  /**
   * Extract Tool's data from the view
   *
   * @param {HTMLDivElement} toolsContent - Paragraph tools rendered view
   * @returns {ParagraphData} - saved data
   * @public
   */
  save(toolsContent: HTMLDivElement): ParagraphData {
    /**
     * Contenteditable may wrap soft breaks in <div>s; sanitize allows only <br>,
     * so convert div-lines first or save/merge would collapse them to one line.
     * Example: <div>abc</div><div>def</div> -> abc<br>def
     */
    return {
      text: normalizeDivLines(toolsContent),
    };
  }

  /**
   * Remove keyup listener when the block is destroyed
   *
   * @public
   */
  destroy(): void {
    this._element?.removeEventListener('keyup', this.onKeyUp);
  }

  /**
   * On paste callback fired from Editor.
   *
   * @param {HTMLPasteEvent} event - event with pasted data
   * @returns {Promise<void>} resolves when the pasted content is rendered
   */
  onPaste(event: HTMLPasteEvent): Promise<void> {
    const data = {
      text: event.detail.data.innerHTML,
    };

    this._data = data;

    return new Promise((resolve) => {
      /**
       * We use requestAnimationFrame for performance purposes
       */
      window.requestAnimationFrame(() => {
        if (this._element) {
          this._element.innerHTML = this._data.text || '';
        }

        resolve();
      });
    });
  }

  /**
   * Enable Conversion Toolbar. Paragraph can be converted to/from other tools
   * @returns {ConversionConfig}
   */
  static get conversionConfig(): ConversionConfig {
    return {
      export: 'text', // to convert Paragraph to other block, use 'text' property of saved data
      import: 'text', // to covert other block's exported string to Paragraph, fill 'text' property of tool data
    };
  }

  /**
   * Sanitizer rules
   * @returns {SanitizerConfig} - Edtior.js sanitizer config
   */
  static get sanitize(): SanitizerConfig {
    return {
      text: {
        br: true,
      },
    };
  }

  /**
   * Returns true to notify the core that read-only mode is supported
   *
   * @returns {boolean}
   */
  static get isReadOnlySupported(): boolean {
    return true;
  }

  /**
   * Used by Editor paste handling API.
   * Provides configuration to handle P tags.
   *
   * @returns {PasteConfig} - Paragraph Paste Setting
   */
  static get pasteConfig(): PasteConfig {
    return {
      tags: ['P'],
    };
  }

  /**
   * Icon and title for displaying at the Toolbox
   *
   * @returns {ToolboxConfig} - Paragraph Toolbox Setting
   */
  static get toolbox(): ToolboxConfig {
    return {
      icon: IconText,
      title: 'Text',
    };
  }
}
