import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, CircleAlert, GripVertical, Lock, Search } from "lucide-react";
import { Switch } from "@/components/ui/Switch";
import { moveItem } from "@/lib/moveItem";
import { SEO, seoForm, type PageForm } from "@/pages/website/pageForms";
import type { PageSection } from "@/types/sitePage";
import { cn } from "@/utils";

interface SectionListProps {
  form: PageForm;
  sections: PageSection[];
  onChange: (sections: PageSection[]) => void;
  onOpen: (type: string) => void;
  /** Sections that can't be published yet. */
  problems: Set<string>;
  canEdit: boolean;
}

const arrow = "rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:pointer-events-none disabled:opacity-30";

/** The page from top to bottom. Click to edit, drag or use the arrows to move, switch off to hide. */
export function SectionList({ form, sections, onChange, onOpen, problems, canEdit }: SectionListProps) {
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const isFixed = (index: number) => form.fixed.includes(sections[index]?.type ?? "");
  const canMoveTo = (index: number) => index >= 0 && index < sections.length && !isFixed(index);
  const endDrag = () => {
    setDragged(null);
    setOver(null);
  };
  const problemIcon = <CircleAlert aria-label="Needs your attention" className="h-4 w-4 shrink-0 text-red-500" />;

  return (
    <>
      <ol aria-label="Sections" className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
        {sections.map(({ type, visible }, index) => {
          const label = form.sections[type]?.label ?? type;
          const locked = isFixed(index);
          return (
            <li
              key={type}
              draggable={canEdit && !locked}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                setDragged(index);
              }}
              onDragOver={(event) => {
                if (dragged === null || locked) return;
                event.preventDefault();
                setOver(index);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged !== null && dragged !== index) onChange(moveItem(sections, dragged, index));
                endDrag();
              }}
              onDragEnd={endDrag}
              className={cn("flex items-center gap-1 px-2", dragged === index && "opacity-40", over === index && dragged !== index && "bg-indigo-50")}
            >
              {locked ? <Lock aria-label="Always in this place" className="h-4 w-4 shrink-0 p-px text-gray-300" /> : <GripVertical className={cn("h-4 w-4 shrink-0 text-gray-400", canEdit && "cursor-grab")} />}
              <button type="button" onClick={() => onOpen(type)} className={cn("flex min-w-0 flex-1 items-center gap-2 px-1 py-2.5 text-left text-sm hover:text-indigo-600", visible ? "text-gray-900" : "text-gray-400")}>
                <span className="truncate">{label}</span>
                {problems.has(type) && problemIcon}
              </button>
              {!locked && canEdit && (
                <>
                  <button type="button" aria-label={`Move up: ${label}`} disabled={!canMoveTo(index - 1)} onClick={() => onChange(moveItem(sections, index, index - 1))} className={arrow}>
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Move down: ${label}`} disabled={!canMoveTo(index + 1)} onClick={() => onChange(moveItem(sections, index, index + 1))} className={arrow}>
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <Switch checked={visible} label={`Show on the page: ${label}`} onChange={(checked) => onChange(sections.map((section, i) => (i === index ? { ...section, visible: checked } : section)))} />
                </>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => onOpen(SEO)} className="mt-3 flex w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-left text-sm text-gray-900 hover:text-indigo-600">
        <Search className="h-4 w-4 text-gray-400" />
        <span className="flex-1">{seoForm.label}</span>
        {problems.has(SEO) && problemIcon}
        <ChevronRight className="h-4 w-4 text-gray-400" />
      </button>
    </>
  );
}
