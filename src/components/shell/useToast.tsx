"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Tiny glass toast: `const [toast, show] = useToast(); show("Saved")`, render `{toast}`. */
export function useToast(duration = 2600) {
  const [msg, setMsg] = useState<React.ReactNode>(null);
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(
    (m: React.ReactNode) => {
      setMsg(m);
      setOn(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOn(false), duration);
    },
    [duration],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  const node = (
    <div className="cf-toast" data-on={on} role="status" aria-live="polite">
      {msg}
    </div>
  );
  return [node, show] as const;
}
