"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, BarChart2 } from "lucide-react";
import type { FAQ } from "@prisma/client";

export function FAQEditor({ initialFaqs }: { initialFaqs: FAQ[] }) {
  const [faqs, setFaqs] = useState(initialFaqs);
  const [draft, setDraft] = useState({ question: "", answer: "", keywords: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const create = async () => {
    setError("");
    const keywords = draft.keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    if (!draft.question || !draft.answer || keywords.length === 0) {
      setError("Fill in all fields. Keywords must be comma-separated.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: draft.question, answer: draft.answer, keywords })
      });
      if (!res.ok) throw new Error("Failed");
      const created = await res.json();
      setFaqs([created, ...faqs]);
      setDraft({ question: "", answer: "", keywords: "" });
    } catch {
      setError("Failed to create FAQ. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/faqs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive })
    });
    if (res.ok) {
      setFaqs(faqs.map((f) => (f.id === id ? { ...f, isActive: !isActive } : f)));
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this FAQ?")) return;
    const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
    if (res.ok) setFaqs(faqs.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <h3 className="font-medium flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add New FAQ
        </h3>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Input
          placeholder="Question label (e.g. What are your hours?)"
          value={draft.question}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
        />
        <Input
          placeholder="Keywords (comma-separated, e.g. hours,timing,open)"
          value={draft.keywords}
          onChange={(e) => setDraft({ ...draft, keywords: e.target.value })}
        />
        <Textarea
          placeholder="Answer"
          rows={3}
          value={draft.answer}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
        />
        <Button onClick={create} disabled={saving}>
          {saving ? "Saving…" : "Add FAQ"}
        </Button>
      </div>

      <div className="space-y-3">
        {faqs.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No FAQs yet. Add your first one above.
          </p>
        )}
        {faqs.map((f) => (
          <div
            key={f.id}
            className={`rounded-lg border p-4 space-y-2 transition-opacity ${
              f.isActive ? "" : "opacity-60"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className="font-medium">{f.question}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {f.keywords.map((kw) => (
                    <Badge key={kw} variant="secondary" className="text-xs">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <BarChart2 className="h-3 w-3" />
                  {f.matchCount}
                </div>
                <div className="flex items-center gap-1">
                  <Switch
                    checked={f.isActive}
                    onCheckedChange={() => toggle(f.id, f.isActive)}
                  />
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-destructive"
                  onClick={() => remove(f.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{f.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
