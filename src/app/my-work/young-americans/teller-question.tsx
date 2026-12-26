"use client";

import { useState } from "react";
import styles from "./town.module.css";

// Prompts and answers from young-ameritown-tycoon, src/data/minigameContent/tellerRush.ts
// (y14, m4, h12, a10). Explanations are specific to this one-customer example.
const windows = [
  { id: "deposit", label: "Deposits" },
  { id: "withdraw", label: "Withdrawals" },
  { id: "balance", label: "Account Info" },
] as const;
type TellerWindow = (typeof windows)[number]["id"];

const requests = [
  {
    ages: "6–10", prompt: "I need cash for the field trip", answer: "withdraw",
    hint: "Think about which way the cash needs to go.",
    explanation: "The customer needs money out of their account to take along on the trip.",
  },
  {
    ages: "11–14", prompt: "Drop off my paycheck", answer: "deposit",
    hint: "The customer has a check in hand and wants to put it in their account.",
    explanation: "The customer is bringing a check to the bank to add money to their account.",
  },
  {
    ages: "15–18", prompt: "Did my paycheck post yet?", answer: "balance",
    hint: "The customer wants to know whether something has already happened.",
    explanation: "You can check the account history for the paycheck without moving any money.",
  },
  {
    ages: "19–21", prompt: "Roll a bonus check into savings", answer: "deposit",
    hint: "Will the balance in savings go up or down?",
    explanation: "Putting the bonus into savings adds money to the account.",
  },
] as const;

export function TellerQuestion() {
  const [request, setRequest] = useState<(typeof requests)[number]>(requests[2]);
  const [choice, setChoice] = useState<TellerWindow | null>(null);

  return (
    <div className={styles.example}>
      <fieldset className={styles.ages}>
        <legend>Player age</legend>
        {requests.map(item => (
          <label key={item.ages}>
            <input
              type="radio"
              name="player-age"
              checked={item === request}
              onChange={() => { setRequest(item); setChoice(null); }}
            />
            {item.ages}
          </label>
        ))}
      </fieldset>
      <p className={styles.prompt} aria-live="polite">“{request.prompt}”</p>
      <fieldset className={styles.choices}>
        <legend>Which window would you send this customer to?</legend>
        {windows.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={choice === id} onClick={() => setChoice(id)}>
            {label}
          </button>
        ))}
      </fieldset>
      <output aria-live="polite" aria-atomic="true">
        {choice && (choice === request.answer
          ? <><strong>That’s right.</strong> {request.explanation}</>
          : <><strong>Try again.</strong> {request.hint}</>)}
      </output>
    </div>
  );
}
