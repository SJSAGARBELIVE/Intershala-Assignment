"use client";
import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function TodayTasks() {
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["tasks-today"],
    queryFn: async () => {
      const start = new Date();
      start.setHours(0,0,0,0);
      const end = new Date();
      end.setHours(23,59,59,999);
      const { data, error } = await supabase
        .from("tasks")
        .select("id,title,related_id,due_at,status")
        .gte("due_at", start.toISOString())
        .lte("due_at", end.toISOString())
        .order("due_at", { ascending: true });
      if (error) throw error;
      return data;
    }
  });

  const markComplete = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from("tasks").update({ status: "completed" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries(["tasks-today"])
  });

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading tasks: {String(error)}</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Tasks Due Today</h1>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Title</th>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Application</th>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Due</th>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Status</th>
            <th style={{ borderBottom: "1px solid #ddd" }}></th>
          </tr>
        </thead>
        <tbody>
          {data?.map((t) => (
            <tr key={t.id}>
              <td style={{ padding: 8 }}>{t.title || "-"}</td>
              <td style={{ padding: 8 }}>{t.related_id}</td>
              <td style={{ padding: 8 }}>{new Date(t.due_at).toLocaleString()}</td>
              <td style={{ padding: 8 }}>{t.status}</td>
              <td style={{ padding: 8 }}>
                {t.status !== "completed" && (
                  <button onClick={() => markComplete.mutate(t.id)}>Mark Complete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
