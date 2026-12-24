"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_LENGTH } from "@/lib/stylist/contract";

type Props = { label: string; placeholder: string; busy: boolean; onSend: (text: string) => void };

export function Composer({ label, placeholder, busy, onSend }: Props) {
  const [text, setText] = useState("");

  function send() {
    const message = text.trim();
    if (!message || busy) return;
    onSend(message);
    setText("");
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    send();
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 rounded-2xl border-2 border-ink bg-white p-2 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-tape-deep"
    >
      <label htmlFor="message" className="sr-only">
        {label}
      </label>
      <textarea
        id="message"
        rows={1}
        value={text}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        className="field-sizing-content max-h-36 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2 outline-none placeholder:text-ink-soft"
      />
      <Button type="submit" disabled={busy || !text.trim()}>
        שליחה
      </Button>
    </form>
  );
}
