"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  TaskPriority,
  WorkspacePreferences,
} from "@/types/workspace";

const defaultPreferences: WorkspacePreferences = {
  theme: "system",
  compact_mode: false,
  default_task_priority: "medium",
  daily_digest_enabled: true,
};

export default function SettingsPage() {
  const [preferences, setPreferences] =
    useState<WorkspacePreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<WorkspacePreferences>("/api/preferences")
      .then((data) => {
        setPreferences(data);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof ApiError && err.status === 401
            ? "Please sign in at /auth to manage preferences."
            : "Could not load preferences from backend."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    setSaving(true);
    setSuccess(null);

    try {
      const updated = await apiFetch<WorkspacePreferences>(
        "/api/preferences",
        {
          method: "PATCH",
          body: JSON.stringify(preferences),
        }
      );

      setPreferences(updated);
      setError(null);
      setSuccess("Preferences saved.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Settings2 className="h-6 w-6 text-blue-600" />
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Manage your personal workspace preferences.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Workspace Preferences</CardTitle>
        </CardHeader>

        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <label className="block space-y-2">
              <span className="text-sm font-medium">Theme</span>

              <select
                value={preferences.theme}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    theme: event.target.value as WorkspacePreferences["theme"],
                  }))
                }
                className="h-9 w-full rounded-md border bg-white px-3 text-sm sm:max-w-xs"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System default</option>
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Default task priority
              </span>

              <select
                value={preferences.default_task_priority}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    default_task_priority: event.target
                      .value as TaskPriority,
                  }))
                }
                className="h-9 w-full rounded-md border bg-white px-3 text-sm sm:max-w-xs"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={preferences.compact_mode}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    compact_mode: event.target.checked,
                  }))
                }
                className="h-4 w-4"
              />

              <span>
                <span className="block text-sm font-medium">
                  Compact mode
                </span>
                <span className="block text-sm text-slate-500">
                  Reduce spacing in workspace views.
                </span>
              </span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={preferences.daily_digest_enabled}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    daily_digest_enabled: event.target.checked,
                  }))
                }
                className="h-4 w-4"
              />

              <span>
                <span className="block text-sm font-medium">
                  Daily digest
                </span>
                <span className="block text-sm text-slate-500">
                  Receive a daily summary of your workspace activity.
                </span>
              </span>
            </label>

            <Button disabled={loading || saving} type="submit">
              <Save className="mr-1 h-4 w-4" />
              {saving ? "Saving..." : "Save Preferences"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}