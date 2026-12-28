"use client";

import { useActionState } from "react";
import { TextField } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { FIT_LABELS, type Preferences } from "@/lib/preferences";
import { savePreferences } from "@/server/settings/actions";

export function PreferencesForm({ preferences }: { preferences: Preferences }) {
  const [state, action, pending] = useActionState(savePreferences, { status: "idle" });
  const values = state.values ?? preferences;
  return (
    <form action={action} noValidate className="max-w-xl space-y-6">
      <fieldset>
        <legend className="font-medium">באילו גזרות לחפש?</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {Object.entries(FIT_LABELS).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control border border-ink/25 px-4 hover:border-ink has-checked:border-ink has-checked:bg-mirror has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
            >
              <input
                type="radio"
                name="fit"
                value={value}
                defaultChecked={values.fit === value}
                className="size-4 accent-ink outline-none"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <TextField
        name="favoriteColors"
        dir="rtl"
        label="צבעים שאתם אוהבים"
        placeholder="למשל: כחול כהה, ירוק זית"
        maxLength={200}
        defaultValue={values.favoriteColors}
        error={state.errors?.favoriteColors}
      />
      <TextField
        name="avoid"
        dir="rtl"
        label="ממה להימנע"
        placeholder="למשל: עקבים, צמר, צהוב"
        maxLength={300}
        defaultValue={values.avoid}
        error={state.errors?.avoid}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button disabled={pending}>{pending ? "שומרים..." : "שמירת ההעדפות"}</Button>
        <p role="status">{state.status === "saved" && !pending && "ההעדפות נשמרו"}</p>
      </div>
    </form>
  );
}
