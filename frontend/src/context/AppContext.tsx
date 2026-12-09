import { createContext, type ReactNode, useContext, useState } from "react";

type Section = { id: number; name: string; length: number; depth: number };
type AppContextValue = {
  newJob: {
    customerName: string;
    material: string;
    counterShape: string;
    touched: { customer: boolean; material: boolean; shape: boolean };
  };
  setNewJob: (value: Partial<AppContextValue["newJob"]>) => void;
  resetNewJob: () => void;
  jobsList: {
    page: number;
    search: string;
    materialFilter: string;
    sort: string;
  };
  setJobsList: (value: Partial<AppContextValue["jobsList"]>) => void;
  editor: {
    shape: string;
    sections: Section[];
    status: string;
    material: string;
  };
  setEditor: (value: Partial<AppContextValue["editor"]>) => void;
  setEditorSections: (sections: Section[]) => void;
};
const initialNewJob = {
  customerName: "",
  material: "",
  counterShape: "",
  touched: { customer: false, material: false, shape: false },
};
const initialJobsList = {
  page: 1,
  search: "",
  materialFilter: "All materials",
  sort: "oldest",
};
const initialEditor = {
  shape: "Rectangle",
  sections: [] as Section[],
  status: "New",
  material: "Granite",
};
const AppContext = createContext<AppContextValue | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const [newJob, setNewJobState] = useState(initialNewJob);
  const [jobsList, setJobsListState] = useState(initialJobsList);
  const [editor, setEditorState] = useState(initialEditor);
  return (
    <AppContext.Provider
      value={{
        newJob,
        setNewJob: (value) =>
          setNewJobState((current) => ({ ...current, ...value })),
        resetNewJob: () => setNewJobState(initialNewJob),
        jobsList,
        setJobsList: (value) =>
          setJobsListState((current) => ({ ...current, ...value })),
        editor,
        setEditor: (value) =>
          setEditorState((current) => ({ ...current, ...value })),
        setEditorSections: (sections) =>
          setEditorState((current) => ({ ...current, sections })),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context)
    throw new Error("useAppContext must be used within AppProvider");
  return context;
}
