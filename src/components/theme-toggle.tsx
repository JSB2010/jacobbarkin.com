"use client";

import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import styles from "./navigation.module.css";

const choices = [
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
  ["system", "System", Laptop],
] as const;

// Header mounts this only after hydration, when next-themes can read the saved preference.
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [value, name, Current] = choices.find(([key]) => key === theme) ?? choices[2];
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;

  useEffect(() => {
    if (active !== null) menu.current?.querySelectorAll("button")[active]?.focus();
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !trigger.current?.parentElement?.contains(event.target)) setActive(null);
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss, true);
    };
  }, [open]);

  function close() {
    setActive(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.chooser}>
      <button ref={trigger} type="button" className={`${styles.theme} pressable`} aria-label="Change theme"
        title={`Current theme — ${name}`} aria-description={`Current theme is ${name}`}
        aria-haspopup="menu" aria-controls="theme-menu" aria-expanded={open}
        onClick={() => setActive(open ? null : 0)}
        onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActive(event.key === "ArrowDown" ? 0 : choices.length - 1);
          }
        }}>
        <Current size={21} aria-hidden />
      </button>
      <div id="theme-menu" ref={menu} role="menu" hidden={!open} className={styles.options} aria-label="Color theme"
        onKeyDown={event => {
          if (active === null || event.altKey || event.ctrlKey || event.metaKey) return;
          const count = choices.length;
          switch (event.key) {
            case "Tab": return close(); // Let Tab continue from the trigger.
            case "Escape": close(); break;
            case "ArrowDown": setActive((active + 1) % count); break;
            case "ArrowUp": setActive((active + count - 1) % count); break;
            case "Home": case "PageUp": setActive(0); break;
            case "End": case "PageDown": setActive(count - 1); break;
            default: {
              const match = choices.findIndex(([key]) => key[0] === event.key.toLowerCase());
              if (match < 0) return;
              setActive(match);
            }
          }
          event.preventDefault();
        }}>
        {choices.map(([key, label, Icon], index) => (
          <button type="button" key={key} tabIndex={-1} role="menuitemradio" aria-checked={key === value}
            className={styles.option} onPointerMove={event => {
              if (event.pointerType === "mouse") setActive(index);
            }}
            onClick={() => { setTheme(key); close(); }}>
            <Icon size={17} aria-hidden /> {label}
            {key === value && <Check className="ml-auto" size={18} aria-hidden />}
          </button>
        ))}
      </div>
    </div>
  );
}
