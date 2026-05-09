"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Check } from "lucide-react";
import type { OnboardingData } from "@/types";

const STEPS = ["Instagram", "Hours", "Services", "FAQs", "Staff"];

const DEFAULT_HOURS = {
  mon: "9-18", tue: "9-18", wed: "9-18",
  thu: "9-18", fri: "9-18", sat: "10-16", sun: "closed"
};

function ConnectIG({ data, onChange }: { data: OnboardingData; onChange: (d: OnboardingData) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Connect Instagram</h2>
        <p className="text-sm text-muted-foreground mt-1">
          You'll need a Meta Business App with Instagram product enabled.
        </p>
      </div>
      <div className="space-y-3">
        <div className="space-y-2">
          <Label>Business Name</Label>
          <Input
            value={data.name ?? ""}
            onChange={(e) => onChange({ ...data, name: e.target.value })}
            placeholder="e.g. Priya's Boutique"
          />
        </div>
        <div className="space-y-2">
          <Label>Instagram Page ID</Label>
          <Input
            value={data.instagramPageId ?? ""}
            onChange={(e) => onChange({ ...data, instagramPageId: e.target.value })}
            placeholder="Your Facebook Page ID"
          />
        </div>
        <div className="space-y-2">
          <Label>Page Access Token</Label>
          <Input
            type="password"
            value={data.accessToken ?? ""}
            onChange={(e) => onChange({ ...data, accessToken: e.target.value })}
            placeholder="From Meta Developer Console"
          />
        </div>
      </div>
      <div className="rounded-md bg-muted p-3 text-xs space-y-1">
        <p className="font-medium">How to get these:</p>
        <p>1. developers.facebook.com → Create Business App</p>
        <p>2. Add Instagram product → Connect your IG Business Account</p>
        <p>3. Generate Page Access Token from the dashboard</p>
      </div>
    </div>
  );
}

function HoursStep({ data, onChange }: { data: OnboardingData; onChange: (d: OnboardingData) => void }) {
  const hours = data.hours ?? DEFAULT_HOURS;
  const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Business Hours</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Use format like "9-18" or "closed". The AI will use these to reply correctly.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {days.map((day) => (
          <div key={day} className="flex items-center gap-2">
            <span className="w-10 text-sm font-medium capitalize">{day}</span>
            <Input
              value={(hours as any)[day] ?? ""}
              onChange={(e) => onChange({ ...data, hours: { ...hours, [day]: e.target.value } })}
              placeholder="9-18 or closed"
              className="h-8 text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ServicesStep({ data, onChange }: { data: OnboardingData; onChange: (d: OnboardingData) => void }) {
  const [newSvc, setNewSvc] = useState({ name: "", price: "" });
  const services = data.services ?? [];
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Services & Pricing</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Add what you offer so the AI can answer pricing questions accurately.
        </p>
      </div>
      <div className="space-y-2">
        {services.map((s, i) => (
          <div key={i} className="flex items-center justify-between rounded-md border p-3">
            <span className="text-sm">{s.name} — {s.price}</span>
            <button onClick={() => onChange({ ...data, services: services.filter((_, j) => j !== i) })}>
              <X className="h-4 w-4 text-destructive" />
            </button>
          </div>
        ))}
        <div className="flex gap-2 mt-2">
          <Input
            value={newSvc.name}
            onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })}
            placeholder="Service name"
            className="h-9"
          />
          <Input
            value={newSvc.price}
            onChange={(e) => setNewSvc({ ...newSvc, price: e.target.value })}
            placeholder="e.g. ₹500"
            className="h-9 w-28"
          />
          <Button
            size="sm"
            onClick={() => {
              if (!newSvc.name || !newSvc.price) return;
              onChange({ ...data, services: [...services, newSvc] });
              setNewSvc({ name: "", price: "" });
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function FAQsStep({ data, onChange }: { data: OnboardingData; onChange: (d: OnboardingData) => void }) {
  const [draft, setDraft] = useState({ question: "", answer: "", keywords: "" });
  const faqs = data.faqs ?? [];
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Starter FAQs</h2>
        <p className="text-sm text-muted-foreground mt-1">
          These are matched first — zero AI cost. You can add more later.
        </p>
      </div>
      <div className="space-y-3 rounded-md border p-3">
        <Input
          value={draft.question}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          placeholder="Question"
          className="h-8 text-sm"
        />
        <Input
          value={draft.keywords}
          onChange={(e) => setDraft({ ...draft, keywords: e.target.value })}
          placeholder="Keywords (comma-separated)"
          className="h-8 text-sm"
        />
        <Textarea
          value={draft.answer}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
          placeholder="Answer"
          rows={2}
          className="text-sm"
        />
        <Button
          size="sm"
          onClick={() => {
            const kws = draft.keywords.split(",").map((k) => k.trim()).filter(Boolean);
            if (!draft.question || !draft.answer || !kws.length) return;
            onChange({ ...data, faqs: [...faqs, { question: draft.question, answer: draft.answer, keywords: kws }] });
            setDraft({ question: "", answer: "", keywords: "" });
          }}
        >
          Add FAQ
        </Button>
      </div>
      <div className="space-y-2">
        {faqs.map((f, i) => (
          <div key={i} className="rounded-md border p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">{f.question}</span>
              <button onClick={() => onChange({ ...data, faqs: faqs.filter((_, j) => j !== i) })}>
                <X className="h-3 w-3 text-destructive" />
              </button>
            </div>
            <p className="text-muted-foreground text-xs">{f.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StaffStep({ data, onChange }: { data: OnboardingData; onChange: (d: OnboardingData) => void }) {
  const [newEmail, setNewEmail] = useState("");
  const emails = data.notifyEmails ?? [];
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Staff Notifications</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Who gets alerted when a lead goes HOT or a conversation needs a human?
        </p>
      </div>
      <div className="space-y-2">
        <Label>Notification Emails</Label>
        <div className="flex flex-wrap gap-2 mb-2">
          {emails.map((e) => (
            <Badge key={e} variant="secondary" className="gap-1">
              {e}
              <button onClick={() => onChange({ ...data, notifyEmails: emails.filter((x) => x !== e) })}>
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
            onKeyDown={(e) => {
              if (e.key === "Enter" && newEmail.includes("@")) {
                onChange({ ...data, notifyEmails: [...emails, newEmail] });
                setNewEmail("");
              }
            }}
          />
          <Button
            variant="outline"
            onClick={() => {
              if (!newEmail.includes("@")) return;
              onChange({ ...data, notifyEmails: [...emails, newEmail] });
              setNewEmail("");
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <Label>WhatsApp Alert Number (optional)</Label>
        <Input
          value={data.notifyWhatsapp ?? ""}
          onChange={(e) => onChange({ ...data, notifyWhatsapp: e.target.value || undefined })}
          placeholder="+91XXXXXXXXXX"
        />
      </div>
    </div>
  );
}

export function SetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({ hours: DEFAULT_HOURS });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/business/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(JSON.stringify(j.error));
      }
      router.push("/dashboard");
      router.refresh();
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
      setSubmitting(false);
    }
  };

  const steps = [
    <ConnectIG key={0} data={data} onChange={setData} />,
    <HoursStep key={1} data={data} onChange={setData} />,
    <ServicesStep key={2} data={data} onChange={setData} />,
    <FAQsStep key={3} data={data} onChange={setData} />,
    <StaffStep key={4} data={data} onChange={setData} />
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Step {step + 1} of {STEPS.length}</span>
          <span>{STEPS[step]}</span>
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} />
        <div className="flex gap-2">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex items-center gap-1 text-xs ${
                i < step ? "text-primary" : i === step ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="h-3 w-3" /> : <span>{i + 1}.</span>}
              {s}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="min-h-[280px]">{steps[step]}</div>

      <div className="flex justify-between pt-2 border-t">
        <Button variant="outline" onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => Math.min(s + 1, STEPS.length - 1))}>
            Next →
          </Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Setting up…" : "Finish Setup"}
          </Button>
        )}
      </div>
    </div>
  );
}
