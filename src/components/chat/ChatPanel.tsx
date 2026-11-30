"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUp, GraduationCap, Megaphone, ReceiptIndianRupee, Rocket, RotateCcw, X } from 'lucide-react';
import { answer, STARTERS, type Action, type Reply } from '@/lib/assistant';
import { WHATSAPP_URL } from '@/lib/site';
import WhatsAppIcon from '@/components/ui/WhatsAppIcon';
import BotIcon from './BotIcon';

export interface ChatPanelProps {
  open: boolean;
  onClose: (restoreFocus: boolean) => void;
}

type Message = { id: number } & ({ from: 'user'; text: string } | { from: 'bot'; reply: Reply });

const EASE = [0.23, 1, 0.32, 1] as const;
const MAX_LENGTH = 300;

const START_CARDS = [
  { icon: Rocket, label: 'Build a product', prompt: STARTERS.build },
  { icon: Megaphone, label: 'Google Ads & marketing', prompt: STARTERS.grow },
  { icon: GraduationCap, label: 'Student training', prompt: STARTERS.learn },
  { icon: ReceiptIndianRupee, label: 'Project pricing', prompt: STARTERS.price },
];

function Avatar() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-krudex-accent text-krudex-accent-fg">
      <BotIcon className="h-[18px] w-[18px]" />
    </span>
  );
}

function ActionLink({ action, primary, onNavigate }: { action: Action; primary: boolean; onNavigate: () => void }) {
  const external = action.href.startsWith('http');
  const tone = external
    ? 'bg-whatsapp text-white hover:bg-whatsapp-hover'
    : primary
      ? 'bg-krudex-accent text-krudex-accent-fg hover:bg-krudex-accent-hover'
      : 'border border-white/20 text-white hover:border-white/40 hover:bg-white/5';
  const cls = `group inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${tone}`;
  const arrow = <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />;

  if (action.href.startsWith('/')) {
    return (
      <Link href={action.href} onClick={onNavigate} className={cls}>
        {action.label}
        {arrow}
      </Link>
    );
  }
  return (
    <a href={action.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={cls}>
      {action.label}
      {external ? <WhatsAppIcon className="h-3.5 w-3.5" /> : arrow}
    </a>
  );
}

export default function ChatPanel({ open, onClose }: ChatPanelProps) {
  const reduce = useReducedMotion();
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState(false);
  const [draft, setDraft] = useState('');

  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nextId = useRef(0);
  const topic = useRef<string>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Focus, Escape, and on phones (where the panel is a modal sheet) a focus
  // trap and page scroll lock.
  useEffect(() => {
    if (!open) return;
    const sheet = window.matchMedia('(max-width: 639px)').matches;
    // On touch, focusing the input would throw the keyboard over the panel.
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
    else panel.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose(true);
      if (e.key !== 'Tab' || !sheet || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input')];
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const root = document.documentElement;
    if (sheet) root.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      if (sheet) root.style.overflow = '';
    };
  }, [open, onClose]);

  // iOS draws the keyboard over fixed elements; keep the sheet above it.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const sync = () => {
      const el = panel.current;
      if (!el) return;
      el.style.setProperty('--chat-vh', `${vv.height}px`);
      el.style.setProperty('--chat-kb', `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, [open]);

  // Follow the conversation, but never push the visitor's question out of
  // view: a long answer is read from its start.
  useEffect(() => {
    const el = list.current;
    if (!open || !el || !messages.length) return;
    const asked = el.querySelectorAll<HTMLElement>('[data-from="user"]');
    const lastAsked = asked[asked.length - 1];
    const bottom = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: Math.min(bottom, lastAsked ? lastAsked.offsetTop - 16 : bottom), behavior: reduce ? 'auto' : 'smooth' });
  }, [messages, thinking, open, reduce]);

  const ask = (text: string) => {
    const question = text.trim().slice(0, MAX_LENGTH);
    if (!question || thinking) return;
    setDraft('');
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', text: question }]);
    setThinking(true);
    // The tapped chip is about to disappear; don't drop focus to the page.
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
    else if (document.activeElement !== input.current) panel.current?.focus({ preventScroll: true });
    timer.current = setTimeout(() => {
      const reply = answer(question, topic.current);
      topic.current = reply.topic;
      setMessages((m) => [...m, { id: nextId.current++, from: 'bot', reply }]);
      setThinking(false);
    }, reduce ? 150 : 550);
  };

  const reset = () => {
    clearTimeout(timer.current);
    topic.current = undefined;
    setThinking(false);
    setMessages([]);
    input.current?.focus({ preventScroll: true });
  };

  const navigate = () => onClose(false);
  const last = messages[messages.length - 1];
  const chips = !thinking && last?.from === 'bot' ? last.reply.chips : undefined;
  const iconButton =
    'flex h-10 w-10 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/10 hover:text-white';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="scrim"
          aria-hidden="true"
          onClick={() => onClose(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="fixed inset-0 z-[70] bg-black/70 sm:hidden"
        />
      )}
      {open && (
        <motion.div
          key="panel"
          ref={panel}
          id="chat-panel"
          role="dialog"
          aria-label="Krudex assistant"
          tabIndex={-1}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8, transition: { duration: 0.14 } }}
          transition={{ duration: 0.26, ease: EASE }}
          style={{ transformOrigin: 'bottom right', outline: 'none' }}
          className="fixed inset-x-0 bottom-[var(--chat-kb,0px)] z-[70] flex h-[min(44rem,calc(var(--chat-vh,100dvh)-1rem))] flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-krudex-card shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] sm:inset-x-auto sm:bottom-4 sm:right-4 sm:h-[min(40rem,calc(100dvh-2rem))] sm:w-[25rem] sm:rounded-3xl md:bottom-6 md:right-6 md:h-[min(40rem,calc(100dvh-8rem))]"
        >
          <header className="flex items-center gap-3 border-b border-krudex-border py-3 pl-5 pr-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-krudex-accent text-krudex-accent-fg">
              <BotIcon className="h-[22px] w-[22px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold leading-tight text-white">Krudex assistant</p>
              <p className="mt-0.5 text-xs text-krudex-muted">Automated answers about Krudex</p>
            </div>
            {messages.length > 0 && (
              <button type="button" onClick={reset} aria-label="Start a new chat" title="New chat" className={iconButton}>
                <RotateCcw aria-hidden="true" className="h-[18px] w-[18px]" />
              </button>
            )}
            <button type="button" onClick={() => onClose(true)} aria-label="Close chat" className={iconButton}>
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </header>

          {/* data-lenis-prevent: the wheel scrolls the chat, not the page behind it. */}
          <div ref={list} data-lenis-prevent className="relative flex-1 overflow-y-auto overscroll-contain px-4 py-5">
            {messages.length === 0 && !thinking && (
              <div className="flex min-h-full flex-col justify-end">
                <p className="font-display text-2xl font-semibold leading-snug text-white">
                  Hi there.
                  <br />
                  How can we help?
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  Ask about our services, pricing, process or training, or describe what you want to build.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  {START_CARDS.map(({ icon: Icon, label, prompt }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => ask(prompt)}
                      className="flex min-h-24 flex-col items-start justify-between gap-3 rounded-2xl border border-krudex-border bg-krudex-surface p-4 text-left text-[13px] font-medium leading-snug text-white transition-[border-color,background-color,transform] duration-150 hover:border-krudex-accent hover:bg-krudex-accent/10 active:scale-[0.98]"
                    >
                      <Icon aria-hidden="true" className="h-5 w-5 text-krudex-accent" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div role="log" aria-label="Conversation" className="space-y-5">
              {messages.map((m) =>
                m.from === 'user' ? (
                  <div key={m.id} data-from="user" className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-krudex-accent px-4 py-2.5 text-sm leading-relaxed text-krudex-accent-fg">
                      <span className="sr-only">You: </span>
                      {m.text}
                    </p>
                  </div>
                ) : (
                  <motion.div
                    key={m.id}
                    data-from="bot"
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="flex items-start gap-2.5"
                  >
                    <Avatar />
                    <div className="min-w-0 flex-1">
                      <div className="rounded-2xl rounded-tl-md bg-white/[0.07] px-4 py-3 text-sm leading-relaxed text-white/90">
                        <p>{m.reply.text}</p>
                        {m.reply.bullets && (
                          <ul className="mt-2 list-disc space-y-1.5 pl-4 marker:text-krudex-accent">
                            {m.reply.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      {m.reply.actions && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {m.reply.actions.map((a, i) => (
                            <ActionLink key={a.label} action={a} primary={i === 0} onNavigate={navigate} />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              )}
            </div>

            {thinking && (
              <div className="mt-5 flex items-center gap-2.5">
                <Avatar />
                <span className="flex gap-1.5 rounded-2xl rounded-tl-md bg-white/[0.07] px-4 py-4">
                  <span className="sr-only">Typing</span>
                  {[0, 1, 2].map((i) => (
                    <span key={i} aria-hidden="true" className="kx-typing h-1.5 w-1.5 rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}

            {chips && (
              <div className="mt-4 flex flex-wrap gap-2 pl-[2.625rem]" aria-label="Suggested questions" role="group">
                {chips.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => ask(c)}
                    className="min-h-9 rounded-full border border-krudex-accent/50 px-3.5 py-1.5 text-left text-[13px] leading-snug text-white/85 transition-[background-color,border-color,color] duration-150 hover:border-krudex-accent hover:bg-krudex-accent/15 hover:text-white"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-krudex-border px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] py-1 pl-4 pr-1 transition-colors focus-within:border-krudex-accent"
            >
              <label htmlFor="chat-input" className="sr-only">
                Your question
              </label>
              <input
                id="chat-input"
                ref={input}
                value={draft}
                maxLength={MAX_LENGTH}
                autoComplete="off"
                enterKeyHint="send"
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a question"
                className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/50"
              />
              <button
                type="submit"
                disabled={!draft.trim() || thinking}
                aria-label="Send"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-krudex-accent text-krudex-accent-fg transition-[background-color,color,transform] duration-150 hover:bg-krudex-accent-hover active:scale-[0.94] disabled:bg-white/10 disabled:text-white/40"
              >
                <ArrowUp aria-hidden="true" className="h-5 w-5" />
              </button>
            </form>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-whatsapp px-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-whatsapp-hover active:scale-[0.97]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                WhatsApp
              </a>
              <Link
                href="/contact"
                onClick={navigate}
                className="flex min-h-11 grow items-center justify-center whitespace-nowrap rounded-full border border-white/25 px-4 text-sm font-semibold text-white transition-[background-color,border-color,transform] duration-150 hover:border-white/50 hover:bg-white/5 active:scale-[0.97]"
              >
                Contact us
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
