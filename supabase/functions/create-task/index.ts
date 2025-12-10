/**
 * Supabase Edge Function: create-task
 * Deno runtime
 *
 * Expects POST { application_id, task_type, due_at, title? }
 * Validates input, inserts into tasks using service role, broadcasts task.created
 */

import { serve } from "https://deno.land/std@0.201.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
    }

    const body = await req.json();
    const { application_id, task_type, due_at, title } = body ?? {};

    const validTypes = ["call", "email", "review"];
    if (!validTypes.includes(task_type)) {
      return new Response(JSON.stringify({ error: "Invalid task_type" }), { status: 400 });
    }

    const dueDate = new Date(due_at);
    if (isNaN(dueDate.valueOf()) || dueDate <= new Date()) {
      return new Response(JSON.stringify({ error: "due_at must be a valid future timestamp" }), { status: 400 });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: "Server misconfigured" }), { status: 500 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false }
    });

    const insertPayload = {
      tenant_id: null,
      related_id: application_id,
      type: task_type,
      title: title ?? null,
      due_at
    };

    const { data, error } = await supabase.from("tasks").insert(insertPayload).select("id").single();
    if (error) {
      console.error("Insert error:", error);
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    // Broadcast via Realtime (uses realtime on the project)
    try {
      const channel = supabase.channel("public:tasks");
      await channel.send({
        type: "broadcast",
        event: "task.created",
        payload: { task_id: data.id }
      });
    } catch (bErr) {
      // non-fatal: log and continue
      console.warn("Broadcast error:", bErr);
    }

    return new Response(JSON.stringify({ success: true, task_id: data.id }), { status: 200 });

  } catch (err) {
    console.error("Function error:", err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
