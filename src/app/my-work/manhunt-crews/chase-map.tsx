"use client";

import { useState } from "react";
import styles from "./chase.module.css";

// Illustrative streets and routes, with the app’s default one visible pin
// and ten minutes between pings. One position per minute, then the catch.
const seeker = [
  [288, 289], [288, 250], [288, 211], [288, 186], [241, 186],
  [192, 186], [144, 186], [96, 186], [72, 163], [72, 124],
  [72, 62], [125, 62], [175, 62], [216, 62], [266, 62],
  [314, 62], [360, 62], [360, 106], [405, 124], [432, 124],
];

const moments = [
  [0, "Start"],
  [9, "At the park"],
  [10, "New ping"],
  [19, "Recap"],
] as const;

function clue(minute: number) {
  if (minute === 0) return "The first ping puts your friends across the river at the park. Move the clock forward to follow the pin.";
  if (minute < 9) return "You’re getting closer. The pin still marks the park, but your friends have had time to move.";
  if (minute === 9) return "You reach the exact spot. Nobody’s there. Would you keep looking around the park or head east?";
  if (minute === 10) return "The next ping replaces the first. They’re at the track, five blocks east of the park.";
  if (minute < 19) return "You head for the track. Every minute you spend getting there gives them another minute to get away.";
  return "Caught! Now you can replay both routes. The dashed line shows how your friends slipped around the north side of the park.";
}

export function ChaseMap() {
  const [minute, setMinute] = useState(0);
  const recap = minute === 19;
  const [x, y] = seeker[minute];
  const clock = recap ? "8:28:42" : `8:${10 + minute}`;
  const age = minute % 10;
  const status = recap ? "Catch confirmed" : age === 0 ? "New ping" : `Ping is ${age} min old`;

  return (
    <figure className={styles.chase}>
      <figcaption className={styles.time}>
        <strong>{clock} <span>p.m.</span></strong>
        <span>{status}</span>
      </figcaption>
      <svg viewBox="0 0 540 310" aria-hidden="true" className={styles.map}>
        <defs>
          <pattern id="crews-blocks" width="72" height="62" patternUnits="userSpaceOnUse">
            <rect x="4" y="4" width="64" height="54" rx="5" fill="#d8e2de" />
            <path d="M10 31H62M36 9V53" stroke="#e8eeea" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="540" height="310" fill="url(#crews-blocks)" />
        <path d="M-20 312Q72 248 168 260T377 214T570 158" fill="none" stroke="#f7fcfc" strokeWidth="32" />
        <path d="M-20 312Q72 248 168 260T377 214T570 158" fill="none" stroke="#9cd2e7" strokeWidth="20" />
        <path d="M277 215h22v48h-22z" fill="#fff" stroke="#b3c9c4" strokeWidth="2" />
        <rect x="76" y="66" width="136" height="116" rx="9" fill="#aad9b1" />
        <path d="M78 104Q145 55 194 108T163 170T78 132M120 159L91 181" fill="none" stroke="#e6f4d7" strokeWidth="4" />
        <rect x="364" y="66" width="136" height="54" rx="6" fill="#a5d6ae" />
        <rect x="391" y="75" width="82" height="36" rx="18" stroke="#e5f7df" strokeWidth="5" fill="none" />
        <g fill="#254035" fontSize="22" fontWeight="650" textAnchor="middle">
          <text x="144" y="131">Park</text>
          <text x="432" y="36">Track</text>
        </g>

        <g fill="none" strokeWidth="6" strokeLinejoin="round">
          <polyline stroke="var(--crew-b)" points={seeker.slice(0, minute + 1).join(" ")} />
          {recap && <path stroke="var(--crew-a)" strokeDasharray="9 5" d="M72 124V62H216V124H288V62H432H504V124H432" />}
        </g>
        <g stroke="white" strokeWidth="3" fill="var(--crew-a)">
          <circle fill="var(--crew-b)" cx={x} cy={y} r={minute === 9 ? 25 : 14} />
          {(minute < 10 || recap) && <path d="M72 109l15 15-15 15-15-15Z" />}
          {minute >= 10 && <path d="M432 47l15 15-15 15-15-15Z" />}
        </g>
      </svg>
      <div className={styles.key} aria-hidden="true">
        <span>Your crew</span>
        <span>Hiders’ ping</span>
      </div>
      <div className={styles.controls}>
        <label htmlFor="chase-time" className="sr-only">Move through the chase</label>
        <input id="chase-time" type="range" min={0} max={19} value={minute}
          aria-valuetext={`${clock} p.m. ${status}`}
          onChange={event => setMinute(Number(event.currentTarget.value))} />
        <div className={styles.jumps}>
          {moments.map(([time, label]) => (
            <button type="button" key={time} onClick={() => setMinute(time)}
              aria-pressed={minute === time}>{label}</button>
          ))}
        </div>
      </div>
      <output className={styles.commentary} htmlFor="chase-time" aria-live="polite">
        {clue(minute)}
      </output>
      <noscript>By the time you get there at 8:19, your friends have left. Their next ping puts them five blocks away at the track.</noscript>
    </figure>
  );
}
