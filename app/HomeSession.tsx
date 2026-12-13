import Link from "next/link";
import { auth } from "@/lib/auth/server";
import { SignOutButton } from "./SignOutButton";

const buttonClass =
  "rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryClass =
  "rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

// Reads the session cookie, so it renders at request time behind the
// Suspense boundary in app/page.tsx.
export async function HomeSession() {
  const { data: session } = await auth.getSession();
  const user = session?.user;

  if (user) {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Welcome back, {user.name}</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/job" className={buttonClass}>
            Tailor for a job
          </Link>
          <Link href="/library" className={secondaryClass}>
            Manage your library
          </Link>
          <SignOutButton />
        </div>
      </section>
    );
  }

  return (
    <div className="flex gap-2">
      <Link href="/auth/sign-in" className={buttonClass}>
        Sign in
      </Link>
      <Link href="/auth/sign-up" className={secondaryClass}>
        Create an account
      </Link>
    </div>
  );
}
