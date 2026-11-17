import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FIRST_ANSWER, FOLLOW_UPS, SEED_PROMPTS, titleFromPrompt } from "@/lib/demo/flow";

export type ChatMessage = {
  id: string;
  role: "user" | "ai";
  text: string;
  /** The first AI answer carries reasoning, a tool call, sources and the pinmap artifact. */
  rich?: boolean;
  /** false until the streaming animation has played once. */
  revealed: boolean;
};

export type Session = {
  id: string;
  title: string;
  group: "Today" | "Yesterday" | "Earlier";
  createdAt: number;
  messages: ChatMessage[];
  replies: number;
};

interface SessionState {
  sessions: Session[];
  createSession: (prompt: string) => string;
  getSession: (id: string) => Session | undefined;
  sendMessage: (sessionId: string, text: string) => void;
  markRevealed: (sessionId: string, messageId: string) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function firstTurn(prompt: string, revealed: boolean): ChatMessage[] {
  return [
    { id: uid(), role: "user", text: prompt, revealed: true },
    { id: uid(), role: "ai", text: FIRST_ANSWER, rich: true, revealed },
  ];
}

const seeds: Session[] = SEED_PROMPTS.map((p, i) => ({
  id: p.id,
  title: p.title,
  group: p.group,
  createdAt: 0 - i,
  messages: firstTurn(p.prompt, false),
  replies: 0,
}));

/** Flow chat sessions. Home creates one per prompt; Flow streams the canned answer once. */
export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: seeds,
      createSession: (prompt) => {
        const id = `s-${uid()}`;
        const session: Session = {
          id,
          title: titleFromPrompt(prompt),
          group: "Today",
          createdAt: Date.now(),
          messages: firstTurn(prompt.trim(), false),
          replies: 0,
        };
        set((s) => ({ sessions: [session, ...s.sessions] }));
        return id;
      },
      getSession: (id) => get().sessions.find((s) => s.id === id),
      sendMessage: (sessionId, text) =>
        set((s) => ({
          sessions: s.sessions.map((x) =>
            x.id !== sessionId
              ? x
              : {
                  ...x,
                  replies: x.replies + 1,
                  messages: [
                    ...x.messages,
                    { id: uid(), role: "user", text, revealed: true },
                    { id: uid(), role: "ai", text: FOLLOW_UPS[x.replies % FOLLOW_UPS.length], revealed: false },
                  ],
                },
          ),
        })),
      markRevealed: (sessionId, messageId) =>
        set((s) => ({
          sessions: s.sessions.map((x) =>
            x.id !== sessionId
              ? x
              : { ...x, messages: x.messages.map((m) => (m.id === messageId ? { ...m, revealed: true } : m)) },
          ),
        })),
    }),
    { name: "chipflow-sessions", version: 1 },
  ),
);
