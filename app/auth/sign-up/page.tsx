import Link from "next/link";
import { AuthForm } from "../AuthForm";

export default function SignUpPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <header className="flex flex-col gap-2">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
        <h1 className="text-2xl font-semibold">Create your account</h1>
      </header>
      <AuthForm mode="sign-up" />
    </main>
  );
}
