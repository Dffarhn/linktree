"use client";

import { useActionState } from "react";
import { useLanguage } from "@/lib/use-language";
import { T } from "@/components/T";
import { login, type ActionState } from "../actions";
import styles from "../admin.module.css";

const initial: ActionState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);
  const { t } = useLanguage();
  return (
    <form action={action} className={styles.loginForm}>
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {t(state.error)}
        </p>
      )}
      <button className={styles.primary} type="submit" disabled={pending}>
        {pending ? <T>Memproses…</T> : <T>Masuk</T>}
      </button>
    </form>
  );
}
