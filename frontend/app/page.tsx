"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  CheckCircle2,
  CalendarClock,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { CalendarEvent, Note, Task } from "@/types/workspace";

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch<Task[]>("/api/tasks"),
      apiFetch<Note[]>("/api/notes"),
      apiFetch<CalendarEvent[]>("/api/events"),
    ]).then(([tRes, nRes, eRes]) => {
      if (tRes.status === "fulfilled") {
        setTasks(tRes.value);
      }

      if (nRes.status === "fulfilled") {
        setNotes(nRes.value);
      }

      if (eRes.status === "fulfilled") {
        const now = Date.now();

        const upcoming = eRes.value
          .filter(
            (event) => new Date(event.starts_at).getTime() >= now
          )
          .sort(
            (a, b) =>
              new Date(a.starts_at).getTime() -
              new Date(b.starts_at).getTime()
          );

        setEvents(upcoming);
      }

      setLoading(false);
    });
  }, []);

  const pendingTasks = tasks.filter((task) => task.status !== "done");

  const recentNotes = [...notes]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() -
        new Date(a.updated_at).getTime()
    )
    .slice(0, 3);

  const upcomingEvents = events.slice(0, 3);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome to Expert Assistant
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Today&apos;s overview: {pendingTasks.length} open tasks ·{" "}
            {events.length} upcoming events · {notes.length} notes
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/tasks"
            className={buttonVariants({ size: "sm" })}
          >
            <Plus className="mr-1 h-4 w-4" />
            New Task
          </Link>

          <Link
            href="/chat"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
            })}
          >
            <Sparkles className="mr-1 h-4 w-4" />
            Ask AI
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Open Tasks
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : pendingTasks.length}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Synced from FastAPI + MongoDB
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Events
            </CardTitle>
            <CalendarClock className="h-4 w-4 text-emerald-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : events.length}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Deadlines &amp; sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Notes
            </CardTitle>
            <FileText className="h-4 w-4 text-amber-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : notes.length}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Ready for Day 2 RAG indexing
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Notes</CardTitle>
            <FileText className="h-4 w-4 text-amber-600" />
          </CardHeader>

          <CardContent>
            {loading ? (
              <p className="text-sm text-slate-500">Loading notes...</p>
            ) : recentNotes.length === 0 ? (
              <p className="text-sm text-slate-500">
                No notes yet. Create your first note when the Notes page is
                ready.
              </p>
            ) : (
              <ul className="space-y-3">
                {recentNotes.map((note) => (
                  <li
                    key={note.id}
                    className="border-b pb-3 last:border-0"
                  >
                    <p className="font-medium">{note.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {note.content}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Updated{" "}
                      {new Date(note.updated_at).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Next Upcoming Events</CardTitle>
            <CalendarClock className="h-4 w-4 text-emerald-600" />
          </CardHeader>

          <CardContent>
            {loading ? (
              <p className="text-sm text-slate-500">Loading events...</p>
            ) : upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-500">
                No upcoming events scheduled.
              </p>
            ) : (
              <ul className="space-y-3">
                {upcomingEvents.map((event) => (
                  <li
                    key={event.id}
                    className="border-b pb-3 last:border-0"
                  >
                    <p className="font-medium">{event.title}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {new Date(event.starts_at).toLocaleString()}
                    </p>
                    {event.location && (
                      <p className="mt-1 text-xs text-slate-500">
                        {event.location}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}