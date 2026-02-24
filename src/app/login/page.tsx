"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";
import styles from "./page.module.css";

type FormState = {
  email: string;
  password: string;
};

const initialState: FormState = {
  email: "",
  password: "",
};

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.email || !form.password) {
      return "Email and password are required.";
    }
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      const { error: signInError } =
        await supabaseClient.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const nextPath = new URLSearchParams(window.location.search).get("next");
      const destination =
        nextPath && nextPath.startsWith("/") ? nextPath : "/";

      setSuccess("Welcome back. Redirecting to dashboard...");
      setForm(initialState);
      setTimeout(() => router.push(destination), 900);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Login failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <div className={styles.iconBox} aria-hidden="true">
            <svg viewBox="0 0 24 24" role="img" aria-label="">
              <path
                d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M14 3v5h5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8 13h8M8 17h6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className={styles.heading}>
          <h1>Wellignton School Management</h1>
          <p>Enter your email and password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </label>

          {error ? <div className={styles.error}>{error}</div> : null}
          {success ? <div className={styles.success}>{success}</div> : null}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Continue"}
          </button>

          <div className={styles.footnote}>
            New here? <Link href="/signup">Create an account</Link>
          </div>
        </form>
      </div>

      <footer className={styles.footer}>
        <div>(c) 2026 Wellignton School Management. All rights reserved.</div>
        <div className={styles.footerLinks}>
          <span>Privacy Policy</span>
          <span className={styles.dot} />
          <span>Terms &amp; Conditions</span>
        </div>
      </footer>
    </div>
  );
}
