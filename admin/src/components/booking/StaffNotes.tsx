import { useState } from "react";
import { PageCard } from "@/components/layout/PageCard";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

interface StaffNotesProps {
  saved: string;
  onSave: (notes: string) => void;
  isSaving: boolean;
  canEdit: boolean;
}

export function StaffNotes({ saved, onSave, isSaving, canEdit }: StaffNotesProps) {
  const [notes, setNotes] = useState(saved);
  const isDirty = notes.trim() !== saved;
  useUnsavedChangesGuard(isDirty && !isSaving);

  return (
    <PageCard>
      <h2 className="mb-3 text-base font-semibold text-gray-900">Staff notes</h2>
      <Textarea aria-label="Staff notes" hint="The traveller never sees these." rows={5} maxLength={5000} value={notes} disabled={!canEdit} onChange={(event) => setNotes(event.target.value)} />
      {canEdit && (
        <Button className="mt-3" variant="outline" disabled={!isDirty} isLoading={isSaving} onClick={() => onSave(notes.trim())}>Save notes</Button>
      )}
    </PageCard>
  );
}
