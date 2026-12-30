/**
 * Lets React work on a page the browser has translated. Google Translate replaces text nodes with its
 * own `<font>` elements; React then throws a NotFoundError when it removes or inserts next to the text
 * it knew, and the whole page crashes (https://github.com/facebook/react/issues/11538).
 *
 * Call once, before the first render. Only calls that would have thrown behave differently.
 */
export function tolerateTranslatedPages() {
  // Always called below with an explicit `this`.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const { removeChild, insertBefore } = Node.prototype;

  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    // Already taken out by the translation: nothing left to remove.
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };

  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    node: T,
    next: Node | null,
  ): T {
    // The neighbour is gone: at the end is better than nowhere.
    return insertBefore.call(this, node, next?.parentNode === this ? next : null) as T;
  };
}
