import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState("");
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const openChat = useCallback((draft = "") => {
    setChatDraft(draft);
    setChatOpen(true);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = null;
    setToast(null);
  }, []);

  const showToast = useCallback((message, options = {}) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const id = Date.now();
    const { title = "Notification", type = "success", duration = 6500 } = options;
    setToast({ id, title, message, type });
    toastTimer.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
      toastTimer.current = null;
    }, duration);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const value = useMemo(
    () => ({
      chatOpen,
      setChatOpen,
      chatDraft,
      setChatDraft,
      openChat,
      showToast,
      dismissToast,
      workspaceOpen,
      openWorkspace: () => setWorkspaceOpen(true),
      closeWorkspace: () => setWorkspaceOpen(false),
    }),
    [chatOpen, chatDraft, openChat, showToast, dismissToast, workspaceOpen],
  );

  const ToastIcon = toast?.type === "error" ? CircleAlert : toast?.type === "info" ? Info : CircleCheck;
  const accent = toast?.type === "error" ? "bg-red-500" : toast?.type === "info" ? "bg-sky-500" : "bg-emerald";

  return (
    <UIContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live={toast.type === "error" ? "assertive" : "polite"}
          className="pop-in fixed right-4 top-4 z-[110] flex w-[calc(100%-2rem)] max-w-sm gap-3 overflow-hidden rounded-2xl border border-ink/10 bg-white p-4 pr-3 text-ink shadow-[0_20px_60px_-20px_rgba(7,17,14,0.35)]"
        >
          <span className={`w-1 shrink-0 self-stretch rounded-full ${accent}`} aria-hidden="true" />
          <ToastIcon className={`mt-0.5 size-5 shrink-0 ${toast.type === "error" ? "text-red-600" : toast.type === "info" ? "text-sky-600" : "text-emerald"}`} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{toast.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink/65">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}
