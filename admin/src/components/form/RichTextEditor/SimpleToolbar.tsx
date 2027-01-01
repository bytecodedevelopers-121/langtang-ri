import { useEditorState, type Editor } from "@tiptap/react";
import { Bold, Eraser, Italic, List, ListOrdered, Redo2, Underline, Undo2 } from "lucide-react";
import { LinkMenu } from "./menus/LinkMenu";
import { ToolbarButton, ToolbarSeparator } from "./toolbar-ui";

const NOTHING = { canUndo: false, canRedo: false, bold: false, italic: false, underline: false, bulletList: false, orderedList: false, link: false };

/** For short texts, whose size, colours and headings come from the website's design. */
export function SimpleToolbar({ editor, disabled, isList }: { editor: Editor; disabled?: boolean; isList?: boolean }) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      !editor || editor.isDestroyed
        ? NOTHING
        : {
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            link: editor.isActive("link"),
          },
  });
  const icon = "h-4 w-4";

  return (
    // Stays under the navbar while the text scrolls. An open menu goes over the save button.
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 has-aria-expanded:z-20 flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-gray-200 bg-gray-50 px-1.5 py-1">
      <ToolbarButton label="Bold" active={state.bold} disabled={disabled} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className={icon} /></ToolbarButton>
      <ToolbarButton label="Italic" active={state.italic} disabled={disabled} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className={icon} /></ToolbarButton>
      <ToolbarButton label="Underline" active={state.underline} disabled={disabled} onClick={() => editor.chain().focus().toggleUnderline().run()}><Underline className={icon} /></ToolbarButton>
      <ToolbarSeparator />
      {!isList && (
        <>
          <ToolbarButton label="Bullet list" active={state.bulletList} disabled={disabled} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className={icon} /></ToolbarButton>
          <ToolbarButton label="Numbered list" active={state.orderedList} disabled={disabled} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className={icon} /></ToolbarButton>
        </>
      )}
      <LinkMenu editor={editor} disabled={disabled} />
      <ToolbarSeparator />
      <ToolbarButton label="Clear formatting" disabled={disabled} onClick={() => (isList ? editor.chain().focus() : editor.chain().focus().clearNodes()).unsetAllMarks().run()}><Eraser className={icon} /></ToolbarButton>
      <div className="ml-auto flex gap-0.5">
        <ToolbarButton label="Undo" disabled={disabled || !state.canUndo} onClick={() => editor.chain().focus().undo().run()}><Undo2 className={icon} /></ToolbarButton>
        <ToolbarButton label="Redo" disabled={disabled || !state.canRedo} onClick={() => editor.chain().focus().redo().run()}><Redo2 className={icon} /></ToolbarButton>
      </div>
    </div>
  );
}
