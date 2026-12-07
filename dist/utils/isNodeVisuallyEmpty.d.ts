/**
 * Check if a node is visually empty
 * A node is visually empty if it only contains whitespace or a single <br>.
 * Examples of visually empty nodes: <div></div>, <div><br></div>, <div> </div>
 * Examples of non-empty nodes: <div>text</div>, <div><br><br></div>
 *
 * @param {HTMLElement} node - The node to check
 * @returns {boolean} - True if the node renders as an empty line
 */
export default function isNodeVisuallyEmpty(node: HTMLElement): boolean;
