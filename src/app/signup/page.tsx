"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./page.module.css";

type Role = "Admin" | "Staff";

type FormState = {
  fullName: string;
  email: string;
  password: string;
  schoolName: string;
  role: Role;
};

const initialState: FormState = {
  fullName: "",
  email: "",
  password: "",
  schoolName: "",
  role: "Admin",
};

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (
      !form.fullName ||
      !form.email ||
      !form.password ||
      !form.schoolName ||
      !form.role
    ) {
      return "Please fill in all required fields.";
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
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          schoolName: form.schoolName,
          role: form.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to complete signup.");
        return;
      }

      setSuccess("Signup complete. Redirecting to dashboard...");
      setForm(initialState);
      setTimeout(() => router.push("/"), 1200);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Signup failed.";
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
          <h1>Create your account</h1>
          <p>Enroll your school leadership team in minutes.</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            Full name
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Ava Patel"
              required
            />
          </label>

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
              placeholder="Minimum 8 characters"
              required
            />
          </label>

          <label>
            School name
            <input
              name="schoolName"
              value={form.schoolName}
              onChange={handleChange}
              placeholder="Northwood Academy"
              required
            />
          </label>

          <label>
            Role
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="Admin">Admin</option>
              <option value="Staff">Staff</option>
            </select>
          </label>

          {error ? <div className={styles.error}>{error}</div> : null}
          {success ? <div className={styles.success}>{success}</div> : null}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Continue"}
          </button>

          <div className={styles.footnote}>
            Already have access? <Link href="/login">Sign in</Link>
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
