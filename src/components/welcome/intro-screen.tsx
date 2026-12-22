"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarDays,
  Camera,
  ClipboardList,
  Utensils,
} from "lucide-react";
import { enterOpenDemo } from "@/app/actions/enter-demo";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/ui/star-rating";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "day", label: "The day", icon: CalendarDays },
  { id: "taste", label: "Tastings", icon: Utensils },
  { id: "service", label: "Service", icon: ClipboardList },
  { id: "close", label: "The close", icon: Camera },
  { id: "ask", label: "Ask", icon: Bot },
] as const;

const MEALS = ["Breakfast", "Lunch", "Dinner"] as const;

const PACKET_STAGES = [
  {
    name: "Draft",
    detail:
      "The packet is still being built: entrees, sides, pastry, and backups. Nothing has gone to the locations yet.",
  },
  {
    name: "Published",
    detail:
      "Locations can open the packet and review it. It is the menu they are expected to run, not a suggestion in a chat.",
  },
  {
    name: "Signed",
    detail:
      "Someone at the location has signed that they saw it. Ops can see who signed and who has not.",
  },
  {
    name: "In service",
    detail:
      "The line works from the packet. If a dish changes, the kitchen requests an amendment instead of editing the signed copy in place.",
  },
] as const;

const STATIONS = [
  {
    name: "Line",
    finding:
      "A sheet pan is still sitting on the pass in this sample. It is flagged for a person to check, not marked as a violation.",
  },
  {
    name: "Walk-in",
    finding:
      "A hotel pan in the sample looks uncovered. Gemini stores that as a possible issue and waits for a manager.",
  },
  {
    name: "Dish area",
    finding:
      "This sample looks clear. A clear photo is still kept with the audit so the close has a record either way.",
  },
  {
    name: "Storage",
    finding:
      "A box in the sample is on the floor. The finding stays open until someone reviews it.",
  },
] as const;

const QUESTIONS = [
  {
    prompt: "How did lunch taste?",
    answer:
      "Urban lunch is averaging 3.8 from the sessions already submitted. One Urban tasting is still in draft, so it is not in the average yet.",
  },
  {
    prompt: "What did the close flag?",
    answer:
      "One walk-in photo was saved as a possible uncovered pan. It is waiting for a manager. The assistant does not call the kitchen compliant or non-compliant.",
  },
  {
    prompt: "Which packets are unsigned?",
    answer: "Urban breakfast is still a draft. Urban lunch is signed and already in service.",
  },
] as const;

function tastingReadout(stars: number, tempOk: boolean | null, photoOn: boolean) {
  if (stars === 0) return "Score the plate to see how a tasting note comes together.";
  const taste =
    stars >= 4
      ? "This plate would go out."
      : stars === 3
        ? "Acceptable, with a note on what to watch."
        : "This needs a change before service.";
  const temp =
    tempOk === null
      ? "Temperature is still unchecked."
      : tempOk
        ? "Temperature is inside the holding range."
        : "Temperature is out of range, so the item would be flagged.";
  const photo = photoOn ? "A photo is attached to the item." : "No photo attached yet.";
  return `${taste} ${temp} ${photo}`;
}

export function IntroScreen() {
  const [step, setStep] = useState(0);
  const [meal, setMeal] = useState<(typeof MEALS)[number]>("Lunch");
  const [stars, setStars] = useState(0);
  const [tempOk, setTempOk] = useState<boolean | null>(null);
  const [photoOn, setPhotoOn] = useState(false);
  const [stage, setStage] = useState(0);
  const [station, setStation] = useState<(typeof STATIONS)[number]["name"] | null>(null);
  const [question, setQuestion] = useState<(typeof QUESTIONS)[number]["prompt"] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const last = step === STEPS.length - 1;
  const activeStation = STATIONS.find((item) => item.name === station);
  const activeQuestion = QUESTIONS.find((item) => item.prompt === question);

  async function enter() {
    setError("");
    setPending(true);
    const result = await enterOpenDemo();
    if (result?.ok === false) {
      setError(result.error);
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
            CP
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">ChefPro</p>
            <p className="text-xs text-muted-foreground">Food-service operations</p>
          </div>
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          {step + 1} of {STEPS.length}
        </p>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-8 px-5 py-6 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center">
        <nav
          aria-label="Onboarding steps"
          className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            const current = index === step;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={current ? "step" : undefined}
                onClick={() => setStep(index)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  current
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div key={STEPS[step].id} className="intro-step min-w-0">
          {step === 0 && (
            <section>
              <p className="text-sm font-medium text-primary">What ChefPro AI does</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl sm:leading-tight">
                A service day, written down as it happens.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                ChefPro keeps the tasting, the menu packet, the count sheet, and the close on one
                record. Each location and meal period has its own window. The notes stay with the
                food instead of disappearing into a group chat.
              </p>
              <p className="mt-6 text-sm font-medium">Pick a meal period</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {MEALS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMeal(item)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm",
                      meal === item
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-secondary"
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-border bg-card p-4">
                <p className="text-sm font-semibold">Urban · {meal}</p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  <li>
                    Tasting opens before the line, and it closes on a deadline for this period.
                  </li>
                  <li>The menu packet has to be published and signed before service starts.</li>
                  <li>
                    The count sheet belongs to this location and this meal, not a shared
                    spreadsheet.
                  </li>
                  <li>
                    After the last plate, closing photos and temperature logs are filed on the same
                    day.
                  </li>
                </ul>
              </div>
            </section>
          )}

          {step === 1 && (
            <section>
              <p className="text-sm font-medium text-primary">Before service</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Score every dish before the window closes.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Chefs work dish by dish. Each item gets a 1 to 5 rating, a temperature check, a
                photo, and a note when something has to change. Ops later reviews what was
                submitted, what was late, and what was sent back.
              </p>
              <div className="mt-6 max-w-xl rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Sample item · Urban · Lunch
                </p>
                <h2 className="mt-1 text-lg font-semibold">Ginger chicken</h2>
                <div className="mt-4">
                  <StarRating value={stars} onChange={setStars} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTempOk(true)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm",
                      tempOk === true
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    165°F, in range
                  </button>
                  <button
                    type="button"
                    onClick={() => setTempOk(false)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm",
                      tempOk === false
                        ? "border-destructive bg-destructive text-destructive-foreground"
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    120°F, too cool
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoOn((on) => !on)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm",
                      photoOn
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    {photoOn ? "Photo attached" : "Attach a photo"}
                  </button>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {tastingReadout(stars, tempOk, photoOn)}
                </p>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <p className="text-sm font-medium text-primary">During service</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                The packet and the count move with the line.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                A menu packet is the board the location actually runs. It can be amended after it is
                signed. Count sheets use the same location and meal period, with sections the
                kitchen fills in and can correct later.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {PACKET_STAGES.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setStage(index)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm",
                      stage === index
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-secondary"
                    )}
                  >
                    {index + 1}. {item.name}
                  </button>
                ))}
              </div>
              <div className="mt-4 max-w-xl rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Urban · Lunch packet
                </p>
                <h2 className="mt-1 text-lg font-semibold">{PACKET_STAGES[stage].name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {PACKET_STAGES[stage].detail}
                </p>
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <p className="text-sm font-medium text-primary">At close</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                A photo of the close, then a person decides.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Staff upload photos of the line, walk-in, dish area, and storage, plus temperature
                logs as a picture or PDF. Gemini reads them and files possible issues. A manager
                still reviews every one. The model does not make the compliance call.
              </p>
              <p className="mt-6 text-sm font-medium">Open a sample station</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {STATIONS.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setStation(item.name)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm",
                      station === item.name
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-secondary"
                    )}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <div className="mt-4 max-w-xl rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Sample finding, not a live scan
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {activeStation
                    ? activeStation.finding
                    : "Choose a station. Each photo is kept with the audit, whether or not anything looks off."}
                </p>
              </div>
            </section>
          )}

          {step === 4 && (
            <section>
              <p className="text-sm font-medium text-primary">After close</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Ask from the records, not from a generic kitchen FAQ.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                The assistant answers from tastings, menu packets, compliance audits, and locations.
                Try a question. These replies are examples of the kind of answer you get once the
                day is in the system.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                {QUESTIONS.map((item) => (
                  <button
                    key={item.prompt}
                    type="button"
                    onClick={() => setQuestion(item.prompt)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left text-sm",
                      question === item.prompt
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-card hover:bg-secondary"
                    )}
                  >
                    {item.prompt}
                  </button>
                ))}
              </div>
              <div className="mt-4 max-w-xl rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Sample answer
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {activeQuestion
                    ? activeQuestion.answer
                    : "Pick a question to see how an answer stays tied to a location, a meal, and a status."}
                </p>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="text-sm text-muted-foreground">
            {last
              ? "No account needed. This opens the demo with every workflow available."
              : "Click through the day, or jump ahead from the steps."}
          </p>
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <div className="flex gap-2">
              {step > 0 && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setStep((current) => current - 1)}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
              )}
              {last ? (
                <Button size="lg" onClick={enter} disabled={pending}>
                  {pending ? "Opening the kitchen…" : "Enter ChefPro"}
                  {!pending && <ArrowRight className="size-4" />}
                </Button>
              ) : (
                <Button size="lg" onClick={() => setStep((current) => current + 1)}>
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
