"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signUpMessage, setSignUpMessage] = useState<string | null>(null);

  async function signUp() {
    console.log("Sign up clicked");
    setSignUpMessage(null);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    console.log("Response:", data, error);

    if (error) {
      alert(error.message);
      return;
    }

    setSignUpMessage("Please check your email and confirm your account before signing in.");
  }

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return alert(error.message);
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-50">Login</h1>
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-50 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-50 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
          placeholder="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {signUpMessage && (
          <p className="rounded bg-amber-500/20 px-3 py-2 text-sm text-amber-200">
            {signUpMessage}
          </p>
        )}
        <div className="flex gap-3 pt-2">
          <button
            className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-200"
            onClick={signUp}
          >
            Sign up
          </button>
          <button
            className="rounded border border-zinc-600 bg-transparent px-4 py-2 text-sm font-medium text-zinc-50 hover:bg-zinc-800"
            onClick={signIn}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
