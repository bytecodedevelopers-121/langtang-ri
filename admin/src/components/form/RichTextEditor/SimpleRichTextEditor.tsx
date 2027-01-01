import { useEffect, useRef } from "react";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toHtml } from "@/lib/richText";
import { cn } from "@/utils";
import { cleanPastedList, ListDocument, ListPoint } from "./listDocument";
import { SimpleToolbar } from "./SimpleToolbar";
import { CLEAR_OF_BARS } from "./useEditorValue";
import "./content.css";

interface SimpleRichTextEditorProps {
  /** HTML, or plain text from before the field had an editor. */
  value: string;
  /** Gives "" once nothing is left, so that empty texts stay off the website. */
  onChange: (html: string) => void;
  onBlur?: () => void;
  labelledBy: string;
  describedBy?: string;
  disabled?: boolean;
  isInvalid?: boolean;
  placeholder?: string;
  minHeight?: number;
  /** Only a list of points. Can't change later. */
  isList?: boolean;
}

/** Paragraphs, lists, links and emphasis. Anything else that is pasted in, such as Word's fonts, is dropped. */
export function SimpleRichTextEditor({ value, onChange, onBlur, labelledBy, describedBy, disabled, isInvalid, placeholder, minHeight = 96, isList = false }: SimpleRichTextEditorProps) {
  /** What this editor last reported. Anything else in `value` came from outside. */
  const reported = useRef(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        // It would save an empty paragraph after a list, a gap on the website.
        trailingNode: false,
        ...(isList && { document: false, listItem: false, orderedList: false, listKeymap: false, hardBreak: false }),
        link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } },
      }),
      ...(isList ? [ListDocument, ListPoint] : []),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: toHtml(value),
    editable: !disabled,
    onUpdate: ({ editor }) => {
      const html = editor.getText().trim() ? editor.getHTML() : "";
      reported.current = html;
      onChange(html);
    },
    onBlur: () => onBlur?.(),
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed || value === reported.current) return;
    reported.current = value;
    editor.commands.setContent(toHtml(value), { emitUpdate: false });
  }, [value, editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.setOptions({
      editable: !disabled,
      editorProps: {
        scrollThreshold: CLEAR_OF_BARS,
        scrollMargin: CLEAR_OF_BARS,
        ...(isList && { transformPastedText: cleanPastedList }),
        attributes: {
          class: "rte-content outline-none px-3 py-2 text-sm text-gray-900",
          style: `min-height: ${minHeight}px`,
          role: "textbox",
          "aria-multiline": "true",
          "aria-labelledby": labelledBy,
          "aria-invalid": String(Boolean(isInvalid)),
          "aria-disabled": String(Boolean(disabled)),
          ...(describedBy && { "aria-describedby": describedBy }),
        },
      },
    });
  }, [editor, disabled, isInvalid, labelledBy, describedBy, minHeight, isList]);

  if (!editor) return null;
  return (
    <div
      className={cn(
        "rounded-lg border bg-white transition-colors focus-within:ring-2",
        isInvalid ? "border-red-400 focus-within:ring-red-400/30" : "border-gray-300 focus-within:border-indigo-500 focus-within:ring-indigo-500/30",
        disabled && "bg-gray-50",
      )}
    >
      <SimpleToolbar editor={editor} disabled={disabled} isList={isList} />
      <EditorContent editor={editor} />
    </div>
  );
}
