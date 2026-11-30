import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [state, setState] = useState({ msg: "", isErr: false, show: false });
  const timer = useRef(null);

  const toast = useCallback((msg, isErr) => {
    setState({ msg, isErr: !!isErr, show: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState((s) => ({ ...s, show: false })), 2000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={`toast ${state.show ? "show" : ""} ${state.isErr ? "err" : ""}`}>{state.msg}</div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
