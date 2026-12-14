import { useEffect, useState } from 'react';

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
}

export function InstallButton() {
  const [event, setEvent] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallPrompt);
    };
    window.addEventListener('beforeinstallprompt', keep);
    return () => window.removeEventListener('beforeinstallprompt', keep);
  }, []);

  if (!event) return null;

  return (
    <button
      type="button"
      className="r-install"
      onClick={() => {
        void event.prompt();
        setEvent(null);
      }}
    >
      Instalar app
    </button>
  );
}
