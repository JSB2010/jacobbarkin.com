"use client";

import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import * as Menu from "@radix-ui/react-dropdown-menu";
import styles from "./navigation.module.css";

const choices = [
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
  ["system", "System", Laptop],
] as const;

// next-themes can read a saved setting only on the client. Hydrate with the
// system default, then display the preference itself, even as the OS changes.
const subscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const preference = useSyncExternalStore(subscribe, () => theme, () => "system");
  const [value, name, Current] = choices.find(([key]) => key === preference) ?? choices[2];
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className={`${styles.theme} pressable`} aria-label="Change theme" title={`Current theme — ${name}`} aria-description={`Current theme is ${name}`}>
        <Current size={21} aria-hidden />
      </Menu.Trigger>
      <Menu.Content align="end" sideOffset={6} collisionPadding={8} className={styles.options} aria-label="Color theme">
        <Menu.RadioGroup value={value} onValueChange={setTheme}>
          {choices.map(([value, name, Icon]) => (
            <Menu.RadioItem key={value} value={value} className={styles.option}>
              <Icon size={17} aria-hidden /> {name}
              <Menu.ItemIndicator className="ml-auto"><Check size={18} aria-hidden /></Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}
