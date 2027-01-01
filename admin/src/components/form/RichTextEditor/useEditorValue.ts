import { useEditorState, type Editor } from "@tiptap/react";

/** Something about the text at the cursor, kept up to date as the cursor moves. Reading it from `editor` directly goes stale. */
export function useEditorValue<T>(editor: Editor, read: (editor: Editor) => T, otherwise: T): T {
  return useEditorState({ editor, selector: ({ editor }) => (!editor || editor.isDestroyed ? otherwise : read(editor)) }) as T;
}

/** Keeps the cursor clear of the toolbar above and the save button below while the page scrolls along. */
export const CLEAR_OF_BARS = { top: 90, bottom: 90, left: 0, right: 0 };
