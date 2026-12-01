"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { COUNTRIES } from "@/lib/countries";
import {
  DEFAULT_FORM_CONFIGS,
  type FormConfigData,
  type FormFieldConfig,
} from "@/lib/form-configs";
import { FORM_MESSAGES } from "@/lib/form-messages";

type Values = Record<string, string>;

const isConfigured = () =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const emptyValues = (fields: FormFieldConfig[], initial?: Values) =>
  Object.fromEntries(fields.map((f) => [f.name, initial?.[f.name] ?? ""]));

const sortFields = (fields: FormFieldConfig[]) =>
  [...fields].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

/**
 * Admin-configurable form (port of the live site's form renderer). Renders the
 * `form_configs` row for `formType` and inserts answers into `form_submissions`.
 */
export function ConfigForm({
  formType,
  fallbackTitle,
  fallbackDescription,
  fallbackSubmitLabel,
  fallbackFields,
  onSuccess,
  className,
  initialValues,
  fieldsOnly = false,
}: {
  formType: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
  fallbackSubmitLabel?: string;
  fallbackFields?: FormFieldConfig[];
  onSuccess?: () => void;
  className?: string;
  initialValues?: Values;
  fieldsOnly?: boolean;
}) {
  const defaultConfig = DEFAULT_FORM_CONFIGS[formType];
  const [config, setConfig] = useState<FormConfigData | null>(
    defaultConfig ? { ...defaultConfig, fields: sortFields(defaultConfig.fields) } : null,
  );
  const [values, setValues] = useState<Values>(() =>
    emptyValues(defaultConfig?.fields ?? fallbackFields ?? [], initialValues),
  );
  const [errors, setErrors] = useState<Values>({});
  const [submitting, setSubmitting] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const successMessage = FORM_MESSAGES[formType];

  useEffect(() => {
    if (!isConfigured()) return;
    createClient()
      .from("form_configs")
      .select("*")
      .eq("form_type", formType)
      .single()
      .then(({ data }) => {
        if (!data) return;
        const fields = sortFields(Array.isArray(data.fields) ? data.fields : []);
        setConfig({
          form_type: data.form_type,
          form_title: data.form_title,
          form_description: data.form_description,
          submit_label: data.submit_label,
          fields,
        });
        setValues(emptyValues(fields, initialValues));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch only when the form changes
  }, [formType]);

  useEffect(() => {
    // Prefill answers when a parent passes new initial values (e.g. a selected option).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initialValues) setValues((v) => ({ ...v, ...initialValues }));
  }, [initialValues]);

  const fields = config?.fields ?? fallbackFields ?? [];
  const title = config?.form_title ?? fallbackTitle;
  const description = config?.form_description ?? fallbackDescription;
  const submitLabel = config?.submit_label ?? fallbackSubmitLabel ?? "Submit";

  const validate = () => {
    const errs: Values = {};
    fields.forEach((f) => {
      const v = (values[f.name] ?? "").trim();
      if (f.required && !v) errs[f.name] = `${f.label} is required`;
      if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        errs[f.name] = "Invalid email address";
    });
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    const ok = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ form_type: formType, data: values }),
    })
      .then((res) => res.ok)
      .catch(() => false);
    if (!ok) {
      toast.error("Something went wrong. Please try again.");
      setSubmitting(false);
      return;
    }
    if (successMessage) setSuccessOpen(true);
    else toast.success("Submitted successfully!");
    setValues(emptyValues(fields));
    setErrors({});
    setSubmitting(false);
    onSuccess?.();
  };

  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));

  return (
    <div className={className}>
      {!fieldsOnly && (title || description) && (
        <div className="text-center space-y-2 mb-6">
          {title && <h2 className="text-2xl font-display font-bold text-foreground">{title}</h2>}
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1.5">
            {f.type === "select" || f.type === "country" ? (
              <Select value={values[f.name] || ""} onValueChange={(v) => set(f.name, v)}>
                <SelectTrigger>
                  <SelectValue placeholder={f.placeholder} />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {(f.type === "country" ? COUNTRIES : (f.options ?? [])).map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : f.type === "textarea" ? (
              <Textarea
                placeholder={f.placeholder}
                value={values[f.name] || ""}
                onChange={(e) => set(f.name, e.target.value)}
              />
            ) : (
              <Input
                type={f.type === "email" ? "email" : "text"}
                placeholder={f.placeholder}
                value={values[f.name] || ""}
                onChange={(e) => set(f.name, e.target.value)}
                maxLength={f.type === "email" ? 255 : 500}
              />
            )}
            {errors[f.name] && <p className="text-xs text-destructive">{errors[f.name]}</p>}
          </div>
        ))}
        <Button type="submit" className="w-full rounded-full" size="lg" disabled={submitting}>
          {submitting ? "Submitting..." : submitLabel}
        </Button>
      </form>

      {successMessage && (
        <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
          <DialogContent className="max-w-md rounded-2xl text-center">
            <DialogHeader className="items-center text-center sm:text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-primary" />
              <DialogTitle className="font-display text-2xl">{successMessage.popupTitle}</DialogTitle>
              <DialogDescription className="text-base leading-relaxed">
                {successMessage.popupMessage}
              </DialogDescription>
            </DialogHeader>
            <Button className="rounded-full mt-2" onClick={() => setSuccessOpen(false)}>
              Got it
            </Button>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
