"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Goal = {
  id: string;
  title: string;
  raw_text: string;
};

type GoalProfile = {
  id?: string;
  goal_id?: string;
  user_id?: string;
  moment_type: string;
  location_type: string;
  lighting_type: string;
  emotion_type: string;
  self_in_image: string;
};

export default function GoalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const goalId = params.id as string;

  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState<GoalProfile>({
    moment_type: "",
    location_type: "",
    lighting_type: "",
    emotion_type: "",
    self_in_image: "",
  });

  useEffect(() => {
    loadPage();
  }, [goalId]);

  async function loadPage() {
    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
      router.push("/login");
      return;
    }

    setEmail(authData.user.email ?? "");
    setUserId(authData.user.id);

    const { data: goalData, error: goalError } = await supabase
      .from("goals")
      .select("id, title, raw_text")
      .eq("id", goalId)
      .single();

    if (goalError) {
      alert("Could not load goal");
      console.error(goalError);
      router.push("/dashboard");
      return;
    }

    setGoal(goalData);

    const { data: profileData, error: profileError } = await supabase
      .from("goal_profiles")
      .select("*")
      .eq("goal_id", goalId)
      .maybeSingle();

    if (profileError) {
      console.error("Error loading goal profile:", profileError.message);
    }

    if (profileData) {
      setProfile({
        moment_type: profileData.moment_type ?? "",
        location_type: profileData.location_type ?? "",
        lighting_type: profileData.lighting_type ?? "",
        emotion_type: profileData.emotion_type ?? "",
        self_in_image: profileData.self_in_image ?? "",
      });
    }

    setLoading(false);
  }

  function updateField(field: keyof GoalProfile, value: string) {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveProfile() {
    if (!goal) return;

    const payload = {
      goal_id: goal.id,
      user_id: userId,
      moment_type: profile.moment_type,
      location_type: profile.location_type,
      lighting_type: profile.lighting_type,
      emotion_type: profile.emotion_type,
      self_in_image: profile.self_in_image,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("goal_profiles")
      .upsert(payload, { onConflict: "goal_id" });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Answers saved");
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return <div style={{ padding: 40 }}>Loading...</div>;
  }

  if (!goal) {
    return <div style={{ padding: 40 }}>Goal not found.</div>;
  }

  return (
    <div style={{ padding: 40, maxWidth: 800 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>{goal.title}</h1>
        <button onClick={logout}>Logout</button>
      </div>

      <p style={{ color: "#666" }}>Signed in as: {email}</p>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 16,
          marginTop: 24,
        }}
      >
        <h2>Original Goal</h2>
        <p>{goal.raw_text}</p>
      </div>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 16,
          marginTop: 24,
        }}
      >
        <h2>Clarify Your Vision</h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
          <div>
            <label>1. What does success look like?</label>
            <select
              value={profile.moment_type}
              onChange={(e) => updateField("moment_type", e.target.value)}
              style={{ display: "block", marginTop: 8, padding: 8, width: "100%" }}
            >
              <option value="">Select...</option>
              <option value="moment">A moment</option>
              <option value="daily_routine">A daily routine</option>
              <option value="milestone">A milestone</option>
            </select>
          </div>

          <div>
            <label>2. Where is it happening?</label>
            <select
              value={profile.location_type}
              onChange={(e) => updateField("location_type", e.target.value)}
              style={{ display: "block", marginTop: 8, padding: 8, width: "100%" }}
            >
              <option value="">Select...</option>
              <option value="home">Home</option>
              <option value="city">City</option>
              <option value="nature">Nature / road trip</option>
              <option value="work">Work</option>
            </select>
          </div>

          <div>
            <label>3. What time and lighting feels right?</label>
            <select
              value={profile.lighting_type}
              onChange={(e) => updateField("lighting_type", e.target.value)}
              style={{ display: "block", marginTop: 8, padding: 8, width: "100%" }}
            >
              <option value="">Select...</option>
              <option value="morning">Morning light</option>
              <option value="golden_hour">Golden hour</option>
              <option value="night">Night city lights</option>
              <option value="daylight">Neutral daylight</option>
            </select>
          </div>

          <div>
            <label>4. How should it feel?</label>
            <select
              value={profile.emotion_type}
              onChange={(e) => updateField("emotion_type", e.target.value)}
              style={{ display: "block", marginTop: 8, padding: 8, width: "100%" }}
            >
              <option value="">Select...</option>
              <option value="calm">Calm</option>
              <option value="confident">Confident</option>
              <option value="free">Free</option>
              <option value="proud">Proud</option>
              <option value="excited">Excited</option>
            </select>
          </div>

          <div>
            <label>5. Do you want yourself in the image?</label>
            <select
              value={profile.self_in_image}
              onChange={(e) => updateField("self_in_image", e.target.value)}
              style={{ display: "block", marginTop: 8, padding: 8, width: "100%" }}
            >
              <option value="">Select...</option>
              <option value="no">No</option>
              <option value="hands_only">Yes, but no face</option>
            </select>
          </div>

          <button onClick={saveProfile} style={{ width: 180 }}>
            Save Answers
          </button>
        </div>
      </div>
    </div>
  );
}
