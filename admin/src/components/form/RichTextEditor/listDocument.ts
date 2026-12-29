import { Node } from "@tiptap/react";
import { ListItem } from "@tiptap/extension-list";

/** A document that is one bullet list and nothing else, for fields the website shows as a list of points. */
export const ListDocument = Node.create({ name: "doc", topNode: true, content: "bulletList" });

/** Points hold one line each, with no lists inside them. */
export const ListPoint = ListItem.extend({
  content: "paragraph",
  addKeyboardShortcuts() {
    const { editor } = this;
    /** Joins this point to the one before it. The first one stays: there is no text outside the list. */
    const joinBackward = () => {
      const { empty, $from } = editor.state.selection;
      if (!empty || $from.parentOffset > 0) return false;
      editor.commands.joinTextblockBackward();
      return true;
    };
    return {
      Enter: () => {
        if (editor.state.selection.$from.parent.content.size > 0) editor.commands.splitListItem(this.name);
        return true;
      },
      Backspace: joinBackward,
    };
  },
});

/** Pasted lines each become a point. Their own bullets and the empty lines between them go. */
export const cleanPastedList = (text: string): string =>
  text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-–•*·✓✔]|\d+[.)])\s+/, "").trim())
    .filter(Boolean)
    .join("\n");
