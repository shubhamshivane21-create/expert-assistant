"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiFetch } from "@/lib/api";
import type { Note } from "@/types/workspace";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Note[]>("/api/notes")
      .then((data) => {
        setNotes(data);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof ApiError && err.status === 401
            ? "Please sign in at /auth to manage your notes."
            : "Could not load notes from backend."
        );
      });
  }, []);

  const visibleNotes = notes.filter((note) => {
    const searchableText = [
      note.title,
      note.content,
      note.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query.trim().toLowerCase());
  });

  function resetForm() {
    setTitle("");
    setContent("");
    setTagsInput("");
    setEditingId(null);
  }

  function startEditing(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTagsInput(note.tags.join(", "));
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      content: content.trim(),
      tags,
    };

    setSubmitting(true);

    try {
      if (editingId) {
        const updated = await apiFetch<Note>(`/api/notes/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setNotes((currentNotes) =>
          currentNotes.map((note) =>
            note.id === updated.id ? updated : note
          )
        );
      } else {
        const created = await apiFetch<Note>("/api/notes", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setNotes((currentNotes) => [created, ...currentNotes]);
      }

      resetForm();
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save the note."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteNote(id: string) {
    try {
      await apiFetch<void>(`/api/notes/${id}`, {
        method: "DELETE",
      });

      setNotes((currentNotes) =>
        currentNotes.filter((note) => note.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the note."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notes</h1>
        <p className="mt-1 text-sm text-slate-600">
          Capture ideas, workshop notes, and reference material.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Edit Note" : "Create a Note"}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Note title"
              required
            />

            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write markdown or plain-text notes here..."
              required
              rows={6}
            />

            <Input
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="Tags, separated by commas"
            />

            <div className="flex flex-wrap gap-2">
              <Button disabled={submitting} type="submit">
                <Plus className="mr-1 h-4 w-4" />
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Update Note"
                    : "Add Note"}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  <X className="mr-1 h-4 w-4" />
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
          placeholder="Search notes by title, content, or tag..."
        />
      </div>

      {visibleNotes.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-slate-500">
            No matching notes found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleNotes.map((note) => (
            <Card key={note.id}>
              <CardHeader>
                <CardTitle className="text-lg">{note.title}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap text-sm text-slate-600">
                  {note.content}
                </p>

                <div className="flex flex-wrap gap-2">
                  {note.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => startEditing(note)}
                  >
                    <Pencil className="mr-1 h-4 w-4" />
                    Edit
                  </Button>

                  <Button
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={() => deleteNote(note.id)}
                  >
                    <Trash2 className="mr-1 h-4 w-4 text-red-500" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}