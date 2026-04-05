'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './page.module.css';

/* ─── SVG Icons ─── */
const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/>
  </svg>
);

const UniverserIcon = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse className={styles.orbit1} cx="12" cy="12" rx="10" ry="3" transform="rotate(30 12 12)" />
    <ellipse className={styles.orbit2} cx="12" cy="12" rx="10" ry="3" transform="rotate(90 12 12)" />
    <ellipse className={styles.orbit3} cx="12" cy="12" rx="10" ry="3" transform="rotate(150 12 12)" />
    <circle className={styles.core} cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
  </svg>
);

const SparkleIcon = () => <UniverserIcon size={36} />;

const BotIcon = () => <UniverserIcon size={18} />;

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/>
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6m5 0V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2"/>
  </svg>
);

const StopIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2"/>
  </svg>
);

/* ─── Suggestion chips ─── */
const SUGGESTIONS = [
  'What is artificial intelligence?',
  'Explain quantum computing simply',
  'Write a short poem about the moon',
  'What are the benefits of meditation?',
  'How does the internet work?',
];

/* ─── Parse markdown-like text into React nodes ─── */
function MarkdownText({ text }) {
  if (!text) return null;

  // Split into lines and process
  const lines = text.split('\n');

  return (
    <>
      {lines.map((line, lineIdx) => {
        // Heading
        if (line.startsWith('### ')) {
          return <h3 key={lineIdx} className={styles.mdH3}>{parseLine(line.slice(4))}</h3>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={lineIdx} className={styles.mdH2}>{parseLine(line.slice(3))}</h2>;
        }
        if (line.startsWith('# ')) {
          return <h2 key={lineIdx} className={styles.mdH2}>{parseLine(line.slice(2))}</h2>;
        }
        // Bullet list
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return <li key={lineIdx} className={styles.mdLi}>{parseLine(line.slice(2))}</li>;
        }
        // Numbered list
        if (/^\d+\.\s/.test(line)) {
          return <li key={lineIdx} className={styles.mdLi}>{parseLine(line.replace(/^\d+\.\s/, ''))}</li>;
        }
        // Empty line
        if (line.trim() === '') {
          return <br key={lineIdx} />;
        }
        // Normal paragraph
        return <p key={lineIdx} className={styles.mdP}>{parseLine(line)}</p>;
      })}
    </>
  );
}

function parseLine(text) {
  // Process inline: **bold**, *italic*, `code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className={styles.mdBold}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i} className={styles.mdEm}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className={styles.mdCode}>{part.slice(1, -1)}</code>;
    }
    return <span key={i}>{part}</span>;
  });
}

/* ─── Individual chat message bubble ─── */
function ChatBubble({ message, isStreaming, isLoadingMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`${styles.messageRow} ${isUser ? styles.userRow : styles.botRow}`}>
      <div className={`${styles.avatar} ${isUser ? styles.userAvatar : styles.botAvatar}`}>
        {isUser ? <UserIcon /> : <BotIcon />}
      </div>
      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.botBubble}`}>
        {isUser ? (
          <p className={styles.userText}>{message.content}</p>
        ) : (
          <div className={styles.botText}>
            {message.content ? (
              <MarkdownText text={message.content} />
            ) : isStreaming ? null : isLoadingMessage ? (
              <span className={styles.thinkingText}>Thinking...</span>
            ) : (
              <span className={styles.errorText}>No response received.</span>
            )}
            {isStreaming && (
              <span className={styles.cursor} aria-hidden="true">▍</span>
            )}
          </div>
        )}
        <div className={styles.bubbleMeta}>
          {isUser ? 'You' : 'Universer'}
          {' · '}
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

/* ─── Typing indicator ─── */
function TypingIndicator() {
  return (
    <div className={`${styles.messageRow} ${styles.botRow}`}>
      <div className={`${styles.avatar} ${styles.botAvatar}`}><BotIcon /></div>
      <div className={`${styles.bubble} ${styles.botBubble}`}>
        <div className={styles.loadingDots}>
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function HomePage() {
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError]         = useState(null);
  const abortRef                  = useRef(null);
  const chatEndRef                = useRef(null);
  const inputRef                  = useRef(null);
  const chatBoxRef                = useRef(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = useCallback(async (text) => {
    const userText = (text || input).trim();
    if (!userText || isLoading) return;

    setError(null);
    setInput('');

    const userMessage = { role: 'user', content: userText, timestamp: Date.now() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    // Prepare history for the API (only role + content)
    const apiMessages = updatedMessages.map(({ role, content }) => ({ role, content }));

    // Placeholder bot message that will be streamed into
    const botMessage = { role: 'assistant', content: '', timestamp: Date.now() };
    setMessages(prev => [...prev, botMessage]);

    try {
      // Create an AbortController so we can cancel
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || `Server error ${res.status}`);
      }

      setIsLoading(false);
      setIsStreaming(true);

      // Read SSE stream
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(l => l.trim());

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              // Update the last message (bot) with streamed content
              setMessages(prev => {
                const next = [...prev];
                next[next.length - 1] = { ...next[next.length - 1], content: fullContent };
                return next;
              });
            }
          } catch {
            // skip
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        // User cancelled — keep what was streamed so far
      } else {
        setError(err.message);
        // Remove the empty bot message placeholder on error
        setMessages(prev => {
          const next = [...prev];
          if (next[next.length - 1]?.role === 'assistant' && !next[next.length - 1]?.content) {
            next.pop();
          }
          return next;
        });
      }
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }, [input, messages, isLoading]);

  function handleSubmit(e) {
    e?.preventDefault();
    sendMessage();
  }

  function handleSuggestion(s) {
    sendMessage(s);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  function handleClear() {
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  const showSuggestions = messages.length === 0 && !isLoading;
  const isBusy = isLoading || isStreaming;

  return (
    <div className={styles.appShell}>
      {/* ── Sidebar / header ── */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}></div>

        {/* Center of header intentionally left blank */ }

        <div className={styles.topBarRight}>
          {messages.length > 0 && (
            <button
              className={styles.clearBtn}
              onClick={handleClear}
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <TrashIcon />
              <span>Clear</span>
            </button>
          )}
          {isBusy && (
            <div className={`${styles.statusPill} ${styles.statusActive}`}>
              <span className={styles.statusDot} />
              <span>Thinking…</span>
            </div>
          )}
        </div>
      </header>

      {/* ── Chat area ── */}
      <main className={styles.chatArea} ref={chatBoxRef} aria-live="polite" aria-label="Chat messages">

        {/* Empty state */}
        {showSuggestions && (
          <div className={styles.emptyState}>
            <div className={styles.heroCenter}>
              <div className={styles.heroLogoMark}>
                <SparkleIcon />
              </div>
              <h1 className={styles.heroTitle}>Universer</h1>
            </div>
            
            <h2 className={`${styles.emptyTitle} gradient-text`}>
              Ask Anything.<br />Get Answers.
            </h2>
            <p className={styles.emptySubtitle}>
              Start a conversation. I can help with research, writing, coding, and more.
            </p>

            <div className={styles.suggestionsGrid}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  className={styles.suggestionCard}
                  onClick={() => handleSuggestion(s)}
                  aria-label={`Ask: ${s}`}
                >
                  <SparkleIcon />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <ChatBubble
            key={i}
            message={msg}
            isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
            isLoadingMessage={isLoading && !isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}

        {/* Typing indicator (initial load before streaming starts) */}
        {isLoading && !isStreaming && <TypingIndicator />}

        {/* Error banner */}
        {error && (
          <div className={styles.errorBanner} role="alert">
            <span>⚠ {error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss error">✕</button>
          </div>
        )}

        <div ref={chatEndRef} />
      </main>

      {/* ── Input bar ── */}
      <footer className={styles.inputBar}>
        <form className={styles.inputForm} onSubmit={handleSubmit}>
          <div className={styles.inputWrapper}>
            <textarea
              id="chat-input"
              ref={inputRef}
              className={styles.chatInput}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything…"
              aria-label="Type your message"
              rows={1}
              disabled={isBusy}
              autoComplete="off"
              spellCheck="false"
            />

            {isBusy ? (
              <button
                type="button"
                className={`${styles.sendBtn} ${styles.stopBtn}`}
                onClick={handleStop}
                aria-label="Stop generating"
              >
                <StopIcon />
              </button>
            ) : (
              <button
                id="send-btn"
                type="submit"
                className={styles.sendBtn}
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <SendIcon />
              </button>
            )}
          </div>
          <p className={styles.inputHint}>Press Enter to send · Shift+Enter for new line</p>
          <p className={styles.creatorTag}>✦ Crafted by <span>Vaishnavi</span></p>
        </form>
      </footer>
    </div>
  );
}
