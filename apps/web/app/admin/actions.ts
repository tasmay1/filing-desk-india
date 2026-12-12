"use server";
import { revalidatePath } from "next/cache";
import { account } from "@/lib/auth";
import { parseRecord, resource } from "@/lib/editor";
import type { FormState } from "@/app/profile/actions";
export async function saveContent(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const a = await account();
  if (a.state !== "authenticated" || !a.admin)
    return { ok: false, message: "Administrator access required." };
  const type = String(form.get("type")),
    spec = resource(type);
  if (!spec) return { ok: false, message: "Unknown resource." };
  let record;
  try {
    record = parseRecord(type, form);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Invalid input.",
    };
  }
  const id = String(form.get("id") ?? ""),
    version = String(form.get("version") ?? "");
  if (id && !/^[0-9a-f-]{36}$/i.test(id))
    return { ok: false, message: "Invalid record ID." };
  const query = id
    ? a.client
        .from(spec.table)
        .update(record)
        .eq("id", id)
        .eq("updated_at", version)
    : a.client.from(spec.table).insert(record);
  const { data, error } = await query.select("id");
  if (error)
    return {
      ok: false,
      message:
        error.code === "23505"
          ? "A record with this identifier already exists."
          : error.code === "P0001"
            ? error.message
            : error.code === "23514"
              ? "Check dates, numbers and source permissions."
              : "The record could not be saved. Check required values and permissions.",
    };
  if (!data?.length)
    return {
      ok: false,
      message:
        "Another editor changed this record. Reload before editing again.",
    };
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: "Record saved. Reload the editor before making another change.",
  };
}
export async function saveSettings(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const a = await account();
  if (a.state !== "authenticated" || !a.admin)
    return { ok: false, message: "Administrator access required." };
  if (form.get("action") === "cost") {
    const amount = Number(form.get("amount")),
      category = String(form.get("category")),
      month = String(form.get("month"));
    if (
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > 1e8 ||
      !["hosting", "data", "ai", "notifications", "other"].includes(category) ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
    )
      return { ok: false, message: "Check month, category and amount." };
    const { error } = await a.client.from("cost_entries").insert({
      amount,
      category,
      month: month + "-01",
      note: String(form.get("note") ?? "").slice(0, 500),
    });
    revalidatePath("/admin/settings");
    return {
      ok: !error,
      message: error ? "Cost could not be recorded." : "Cost recorded.",
    };
  }
  const monthly = Number(form.get("monthly")),
    annual = Number(form.get("annual")),
    limit = Number(form.get("budget")),
    email = String(form.get("email") ?? "").trim();
  if (
    ![monthly, annual, limit].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 1e6,
    ) ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  )
    return { ok: false, message: "Check prices, budget and contact email." };
  const updates = await Promise.all([
    a.client
      .from("site_settings")
      .update({ value: { monthly, annual } })
      .eq("key", "plans")
      .select("key"),
    a.client
      .from("site_settings")
      .update({ value: { monthly_limit: limit, ai_limit: 0 } })
      .eq("key", "budget")
      .select("key"),
    a.client
      .from("site_settings")
      .update({
        value: {
          email,
          operator: String(form.get("operator") ?? "").slice(0, 200),
          address: String(form.get("address") ?? "").slice(0, 500),
        },
      })
      .eq("key", "contact")
      .select("key"),
  ]);
  revalidatePath("/admin/settings");
  revalidatePath("/premium");
  revalidatePath("/policies/contact");
  const failed = updates.some((r) => r.error || !r.data?.length);
  return {
    ok: !failed,
    message: failed
      ? "Some settings could not be saved. Refresh to verify."
      : "Settings saved.",
  };
}
