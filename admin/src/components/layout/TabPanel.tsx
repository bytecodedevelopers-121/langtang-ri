import { useCallback, type ReactNode } from "react";
import { UnsavedChangesContext } from "@/hooks/useUnsavedChangesGuard";

interface TabPanelProps {
  name: string;
  isOpen: boolean;
  /** Told when the form inside gets unsaved changes, and when they are gone. Must stay the same function between renders. */
  onUnsavedChange: (name: string, isUnsaved: boolean) => void;
  children: ReactNode;
}

/** One tab's form. It stays on the page while closed, so switching tabs keeps what hasn't been saved yet. */
export function TabPanel({ name, isOpen, onUnsavedChange, children }: TabPanelProps) {
  const report = useCallback((isUnsaved: boolean) => onUnsavedChange(name, isUnsaved), [name, onUnsavedChange]);
  return (
    <UnsavedChangesContext.Provider value={report}>
      <div hidden={!isOpen} className="section-in">{children}</div>
    </UnsavedChangesContext.Provider>
  );
}
