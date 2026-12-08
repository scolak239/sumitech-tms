"use client";

import { type SubmitEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox, FieldError, Input, Label, Radio, RadioGroup, Select, Switch, Textarea } from "@/components/ui/fields";
import { Separator } from "@/components/ui/feedback";
import { Card, CardContent } from "@/components/ui/surface";

export function FormExample() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [reference, setReference] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted && reference.trim().length === 0;

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!reference.trim()) {
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }

    toast.success("Sample form validated");
  }

  return (
    <section id="forms" aria-labelledby="forms-heading" className="scroll-mt-5">
      <h2 id="forms-heading" className="mb-3 text-section font-semibold">Forms</h2>
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} noValidate>
            <div className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-8">
              <div className="grid content-start gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid content-start gap-1.5">
                    <Label htmlFor="sample-reference">Order reference</Label>
                    <Input
                      ref={inputRef}
                      id="sample-reference"
                      name="reference"
                      placeholder="TMS-1047"
                      required
                      value={reference}
                      onChange={(event) => setReference(event.target.value)}
                      aria-invalid={invalid || undefined}
                      aria-describedby={invalid ? "reference-error" : undefined}
                    />
                    {invalid && <FieldError id="reference-error" role="alert">Enter a sample order reference.</FieldError>}
                  </div>
                  <div className="grid content-start gap-1.5">
                    <Label htmlFor="sample-equipment">Equipment</Label>
                    <Select id="sample-equipment" name="equipment" defaultValue="curtainsider">
                      <option value="curtainsider">Curtainsider</option>
                      <option value="container">Container</option>
                      <option value="refrigerated">Refrigerated</option>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="sample-note">Dispatch note</Label>
                  <Textarea id="sample-note" name="note" placeholder="Use loading bay 2" rows={3} />
                </div>
              </div>
              <div className="grid content-start gap-3">
                <RadioGroup legend="Service level">
                  <div className="mt-1 flex flex-wrap gap-x-4">
                    <Label className="flex min-h-control items-center gap-2 font-normal">
                      <Radio name="service-level" value="standard" defaultChecked />
                      Standard
                    </Label>
                    <Label className="flex min-h-control items-center gap-2 font-normal">
                      <Radio name="service-level" value="priority" />
                      Priority
                    </Label>
                  </div>
                </RadioGroup>
                <Separator />
                <Label className="flex min-h-control items-center gap-2 font-normal">
                  <Checkbox name="handover" defaultChecked />
                  Include handover note
                </Label>
                <Switch name="notify" label="Notify dispatch" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button type="submit">Validate sample</Button>
              <span className="text-meta text-muted-foreground">Enter a synthetic reference to validate.</span>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
