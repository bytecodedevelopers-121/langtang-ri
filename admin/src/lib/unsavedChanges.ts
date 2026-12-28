/** The forms on screen with changes that aren't saved yet. */
const dirtyForms = new Set<string>();

export const setFormDirty = (id: string, isDirty: boolean) => void (isDirty ? dirtyForms.add(id) : dirtyForms.delete(id));
export const hasUnsavedChanges = () => dirtyForms.size > 0;
