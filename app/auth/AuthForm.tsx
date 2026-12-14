"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { isAuthError } from "@neon/auth/next";
import { authClient } from "@/lib/auth/client";

const inputClass =
  "rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900";
const buttonClass =
  "rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const { error } =
        mode === "sign-up"
          ? await authClient.signUp.email({
              name: name.trim(),
              email,
              password,
            })
          : await authClient.signIn.email({ email, password });
      if (error) {
        setError(error.message ?? "Something went wrong. Please try again.");
        return;
      }
      router.push("/library");
      router.refresh();
    } catch (thrown) {
      // The client throws, rather than returning { error }, for some
      // rejections such as a wrong password.
      setError(
        isAuthError(thrown) && thrown.message
          ? thrown.message
          : "Couldn't reach the sign-in service. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {mode === "sign-up" && (
        <>
          <label htmlFor="auth-name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="auth-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
        </>
      )}
      <label htmlFor="auth-email" className="text-sm font-medium">
        Email
      </label>
      <input
        id="auth-email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className={inputClass}
      />
      <label htmlFor="auth-password" className="text-sm font-medium">
        Password
      </label>
      <input
        id="auth-password"
        type="password"
        required
        minLength={8}
        autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className={inputClass}
      />
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} className={buttonClass}>
          {mode === "sign-up" ? "Create account" : "Sign in"}
        </button>
      </div>
      <p className="text-sm text-zinc-500">
        {mode === "sign-up" ? (
          <>
            Already have an account?{" "}
            <Link href="/auth/sign-in" className="font-medium underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to TailorFit?{" "}
            <Link href="/auth/sign-up" className="font-medium underline">
              Create an account
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
