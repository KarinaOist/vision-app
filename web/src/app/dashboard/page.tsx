"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Loading...");
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.error("getUser error:", error);
        setStatus("Error reading user (see console)");
        return;
      }

      if (!data.user) {
        router.push("/login");
        return;
      }

      setEmail(data.user.email ?? "");
      setStatus("Authenticated ✅");
    })();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-50">Dashboard</h1>
        <p className="text-zinc-400">{status}</p>
        <p className="text-zinc-400">
          Signed in as: <span className="text-zinc-50">{email || "…"}</span>
        </p>
        <button
          className="mt-2 rounded border border-zinc-600 bg-transparent px-4 py-2 text-sm font-medium text-zinc-50 hover:bg-zinc-800"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
