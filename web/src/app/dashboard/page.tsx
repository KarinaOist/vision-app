"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Goal = {
  id: string;
  title: string;
  raw_text: string;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserAndGoals();
  }, []);

  async function loadUserAndGoals() {
    setLoading(true);

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      router.push("/login");
      return;
    }

    setEmail(data.user.email ?? "");
    setUserId(data.user.id);

    const { data: goalsData, error: goalsError } = await supabase
      .from("goals")
      .select("*")
      .order("created_at", { ascending: false });

    if (goalsError) {
      console.error("Error loading goals:", goalsError.message);
    } else {
      setGoals(goalsData ?? []);
    }

    setLoading(false);
  }

  async function createGoal() {
    if (!title.trim() || !rawText.trim()) {
      alert("Please fill in both title and description");
      return;
    }

    const { error } = await supabase.from("goals").insert({
      user_id: userId,
      title,
      raw_text: rawText,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setTitle("");
    setRawText("");
    loadUserAndGoals();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div style={{ padding: 40, maxWidth: 800 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Dashboard</h1>
        <button onClick={logout}>Logout</button>
      </div>

      <p>Signed in as: {email}</p>

      <hr style={{ margin: "24px 0" }} />

      <h2>Create Goal</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
        <input
          placeholder="Goal title (example: Buy my dream car)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: 10 }}
        />

        <textarea
          placeholder="Describe your goal in your own words"
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          rows={5}
          style={{ padding: 10 }}
        />

        <button onClick={createGoal} style={{ width: 160 }}>
          Save Goal
        </button>
      </div>

      <hr style={{ margin: "24px 0" }} />

      <h2>My Goals</h2>

      {loading ? (
        <p>Loading...</p>
      ) : goals.length === 0 ? (
        <p>No goals yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
          {goals.map((goal) => (
            <Link
              key={goal.id}
              href={`/goals/${goal.id}`}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 16,
                display: "block",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <h3 style={{ margin: 0 }}>{goal.title}</h3>
              <p style={{ marginTop: 8 }}>{goal.raw_text}</p>
              <small>{new Date(goal.created_at).toLocaleString()}</small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
