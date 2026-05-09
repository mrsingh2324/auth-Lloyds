"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import type { BusinessHours, ServiceItem } from "@/types";

interface SettingsData {
  name: string;
  tone: string;
  offHoursMessage: string;
  escalationKeywords: string[];
  notifyEmails: string[];
  notifyWhatsapp: string | null;
  hours: BusinessHours;
  services: ServiceItem[];
  sheetId: string | null;
}

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const TONES = ["friendly", "professional", "casual", "formal"];

export function SettingsForm({ initialData }: { initialData: SettingsData | null }) {
  const [data, setData] = useState<SettingsData>(
    initialData ?? {
      name: "",
      tone: "friendly",
      offHoursMessage: "We are currently closed. We will reply soon!",
      escalationKeywords: ["speak to someone", "human", "agent"],
      notifyEmails: [],
      notifyWhatsapp: null,
      hours: { mon: "9-18", tue: "9-18", wed: "9-18", thu: "9-18", fri: "9-18", sat: "10-16", sun: "closed" },
      services: [],
      sheetId: null
    }
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newService, setNewService] = useState({ name: "", price: "" });

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/business", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  };

  const addEmail = () => {
    if (!newEmail || !newEmail.includes("@")) return;
    setData({ ...data, notifyEmails: [...data.notifyEmails, newEmail] });
    setNewEmail("");
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    setData({ ...data, escalationKeywords: [...data.escalationKeywords, newKeyword.trim()] });
    setNewKeyword("");
  };

  const addService = () => {
    if (!newService.name || !newService.price) return;
    setData({ ...data, services: [...data.services, newService] });
    setNewService({ name: "", price: "" });
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <section className="space-y-4">
        <h2 className="font-semibold text-lg border-b pb-2">Business Profile</h2>
        <div className="space-y-2">
          <Label>Business Name</Label>
          <Input
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            placeholder="e.g. Priya's Boutique"
          />
        </div>
        <div className="space-y-2">
          <Label>AI Tone</Label>
          <Select value={data.tone} onValueChange={(v) => setData({ ...data, tone: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TONES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Off-Hours Message</Label>
          <Textarea
            value={data.offHoursMessage}
            onChange={(e) => setData({ ...data, offHoursMessage: e.target.value })}
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <Label>Google Sheet ID (optional)</Label>
          <Input
            value={data.sheetId ?? ""}
            onChange={(e) => setData({ ...data, sheetId: e.target.value || null })}
            placeholder="Sheet ID from the URL"
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-lg border-b pb-2">Business Hours</h2>
        <div className="grid grid-cols-2 gap-3">
          {DAYS.map((day) => (
            <div key={day} className="flex items-center gap-2">
              <span className="w-10 text-sm font-medium capitalize">{day}</span>
              <Input
                value={(data.hours as any)[day] ?? ""}
                onChange={(e) =>
                  setData({ ...data, hours: { ...data.hours, [day]: e.target.value } })
                }
                placeholder="9-18 or closed"
                className="h-8 text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-lg border-b pb-2">Services & Pricing</h2>
        <div className="space-y-2">
          {data.services.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <Badge variant="secondary">{s.name} — {s.price}</Badge>
              <button
                onClick={() =>
                  setData({ ...data, services: data.services.filter((_, j) => j !== i) })
                }
                className="text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              value={newService.name}
              onChange={(e) => setNewService({ ...newService, name: e.target.value })}
              placeholder="Service name"
              className="h-8"
            />
            <Input
              value={newService.price}
              onChange={(e) => setNewService({ ...newService, price: e.target.value })}
              placeholder="Price (e.g. ₹500)"
              className="h-8 w-32"
            />
            <Button size="sm" variant="outline" onClick={addService}>
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-lg border-b pb-2">Notifications</h2>
        <div className="space-y-2">
          <Label>Staff Emails</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {data.notifyEmails.map((e) => (
              <Badge key={e} variant="secondary" className="gap-1">
                {e}
                <button
                  onClick={() =>
                    setData({ ...data, notifyEmails: data.notifyEmails.filter((x) => x !== e) })
                  }
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="staff@business.com"
              className="h-8"
              onKeyDown={(e) => e.key === "Enter" && addEmail()}
            />
            <Button size="sm" variant="outline" onClick={addEmail}>
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <Label>WhatsApp Number (for alerts)</Label>
          <Input
            value={data.notifyWhatsapp ?? ""}
            onChange={(e) =>
              setData({ ...data, notifyWhatsapp: e.target.value || null })
            }
            placeholder="+91XXXXXXXXXX"
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-lg border-b pb-2">Escalation Keywords</h2>
        <div className="flex flex-wrap gap-2 mb-2">
          {data.escalationKeywords.map((k) => (
            <Badge key={k} variant="outline" className="gap-1">
              {k}
              <button
                onClick={() =>
                  setData({
                    ...data,
                    escalationKeywords: data.escalationKeywords.filter((x) => x !== k)
                  })
                }
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="e.g. speak to someone"
            className="h-8"
            onKeyDown={(e) => e.key === "Enter" && addKeyword()}
          />
          <Button size="sm" variant="outline" onClick={addKeyword}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </section>

      <div className="flex items-center gap-4 pt-2">
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save Settings"}
        </Button>
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </div>
  );
}
