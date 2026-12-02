"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, apiFetch } from "@/lib/api";
import type { CalendarEvent } from "@/types/workspace";

function sortEvents(events: CalendarEvent[]) {
  return [...events].sort(
    (first, second) =>
      new Date(first.starts_at).getTime() -
      new Date(second.starts_at).getTime()
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<CalendarEvent[]>("/api/events")
      .then((data) => {
        setEvents(sortEvents(data));
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof ApiError && err.status === 401
            ? "Please sign in at /auth to manage your events."
            : "Could not load events from backend."
        );
      });
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!title.trim() || !startsAt) {
      return;
    }

    setSubmitting(true);

    try {
      const created = await apiFetch<CalendarEvent>("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          starts_at: new Date(startsAt).toISOString(),
          location: location.trim() || null,
        }),
      });

      setEvents((currentEvents) =>
        sortEvents([...currentEvents, created])
      );
      setTitle("");
      setStartsAt("");
      setLocation("");
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create the event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteEvent(id: string) {
    try {
      await apiFetch<void>(`/api/events/${id}`, {
        method: "DELETE",
      });

      setEvents((currentEvents) =>
        currentEvents.filter((event) => event.id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the event."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Calendar</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track upcoming deadlines, sessions, and important events.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add an Event</CardTitle>
        </CardHeader>

        <CardContent>
          <form
            className="grid gap-3 md:grid-cols-4"
            onSubmit={handleSubmit}
          >
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="md:col-span-2"
              placeholder="Event title"
              required
            />

            <Input
              value={startsAt}
              onChange={(event) => setStartsAt(event.target.value)}
              type="datetime-local"
              required
            />

            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Location (optional)"
            />

            <Button
              className="md:col-span-4 md:justify-self-start"
              disabled={submitting}
              type="submit"
            >
              <Plus className="mr-1 h-4 w-4" />
              {submitting ? "Saving..." : "Add Event"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {events.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-slate-500">
            No upcoming events scheduled.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <Card key={event.id}>
              <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="font-medium">{event.title}</p>

                  <p className="flex items-center gap-1 text-sm text-slate-600">
                    <CalendarDays className="h-4 w-4" />
                    {new Date(event.starts_at).toLocaleString()}
                  </p>

                  {event.location && (
                    <p className="flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="h-4 w-4" />
                      {event.location}
                    </p>
                  )}
                </div>

                <Button
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => deleteEvent(event.id)}
                >
                  <Trash2 className="mr-1 h-4 w-4 text-red-500" />
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}