"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
type InstallEvent = Event & { prompt(): Promise<void> };
export function Install() {
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [help, setHelp] = useState(false);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (
      !("serviceWorker" in navigator) ||
      !window.isSecureContext ||
      matchMedia("(display-mode: standalone)").matches
    )
      return;
    let active = true;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallEvent);
    };
    const installed = () => setAvailable(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", installed);
    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        if (active) setAvailable(true);
      })
      .catch(() => {});
    return () => {
      active = false;
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  if (!available) return null;
  return (
    <>
      <button
        className="install-desk"
        onClick={async () => {
          if (!prompt) return setHelp(!help);
          try {
            await prompt.prompt();
          } catch {
            setHelp(true);
          }
          setPrompt(undefined);
        }}
      >
        <Download size={14} /> Install app
      </button>
      {help && (
        <p role="status">
          Choose Install app or Add to Home Screen from the browser menu, if
          available. On iOS, open Share in Safari.
        </p>
      )}
    </>
  );
}
