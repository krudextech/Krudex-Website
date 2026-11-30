"use client";

import { useCallback, useRef, useState, type ComponentType } from 'react';
import { useRouter } from 'next/navigation';
import { WHATSAPP_URL } from '@/lib/site';
import WhatsAppIcon from '@/components/ui/WhatsAppIcon';
import BotIcon from './BotIcon';
import type { ChatPanelProps } from './ChatPanel';

const loadPanel = () => import('./ChatPanel').then((m) => m.default);

/** Both buttons share one shape, so neither outranks the other. */
const BUTTON =
  'group relative flex h-14 w-14 items-center justify-center rounded-full border border-white/25 text-white shadow-[0_14px_34px_-8px_rgba(0,0,0,0.9)] transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-white/60 active:translate-y-0 active:scale-[0.97]';

/** Speech bubble above a button on hover or keyboard focus. The button's
    aria-label already names it, so this is visual only. */
function Hint({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full right-0 mb-3 origin-bottom-right translate-y-1 scale-95 whitespace-nowrap rounded-xl bg-white px-3.5 py-2 text-[13px] font-semibold text-krudex-black opacity-0 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.8)] transition-[opacity,transform] duration-150 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100"
    >
      {children}
      <span className="absolute -bottom-1 right-[1.375rem] h-2.5 w-2.5 rotate-45 rounded-[2px] bg-white" />
    </span>
  );
}

/**
 * Bottom-right dock: WhatsApp and the chat assistant side by side, at equal
 * weight, icons only. The panel's code loads only when someone reaches for
 * it, and the conversation survives closing the panel and moving between pages.
 */
export default function ChatDock() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [Panel, setPanel] = useState<ComponentType<ChatPanelProps> | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  const openChat = async () => {
    try {
      const Loaded = await loadPanel();
      setPanel(() => Loaded);
      setOpen(true);
    } catch {
      // Offline or a stale deploy: the contact page is the next best thing.
      router.push('/contact');
    }
  };

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    // After the dock is shown again.
    if (restoreFocus) requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }, []);

  const preload = () => void loadPanel().catch(() => {});

  return (
    <>
      <div
        inert={open}
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex items-center gap-3 transition-[opacity,transform] duration-200 ease-out md:bottom-6 md:right-6 ${
          open ? 'pointer-events-none translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Krudex on WhatsApp"
          className={`${BUTTON} bg-whatsapp hover:bg-whatsapp-hover`}
        >
          <Hint>Chat with us on WhatsApp</Hint>
          <WhatsAppIcon className="h-7 w-7 shrink-0" />
        </a>
        <button
          ref={launcher}
          type="button"
          onClick={openChat}
          onPointerEnter={preload}
          onFocus={preload}
          aria-label="Ask Krudex: open the chat assistant"
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`${BUTTON} bg-krudex-accent hover:bg-krudex-accent-hover`}
        >
          <Hint>Ask me anything!</Hint>
          <BotIcon className="h-8 w-8 shrink-0" eyes="fill-krudex-accent group-hover:fill-krudex-accent-hover" />
        </button>
      </div>

      {Panel && <Panel open={open} onClose={close} />}
    </>
  );
}
