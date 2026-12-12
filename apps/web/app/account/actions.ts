"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { account } from "@/lib/auth";
import type { FormState } from "@/app/profile/actions";
export async function personalAction(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const a = await account();
  if (a.state !== "authenticated")
    return { ok: false, message: "Sign in to update your account." };
  const action = String(form.get("action")),
    id = String(form.get("id") ?? "");
  let error;
  if (
    ["save_article", "track_ipo", "remove_article", "remove_ipo"].includes(
      action,
    )
  ) {
    if (!/^[0-9a-f-]{36}$/i.test(id))
      return { ok: false, message: "This item cannot be saved." };
    const isArticle = action.includes("article"),
      table = isArticle ? "saved_articles" : "tracked_ipos",
      column = isArticle ? "article_id" : "ipo_id";
    const result = action.startsWith("remove")
      ? await a.client
          .from(table)
          .delete()
          .eq("user_id", a.user.id)
          .eq(column, id)
      : await a.client
          .from(table)
          .upsert(
            { user_id: a.user.id, [column]: id },
            { onConflict: "user_id," + column, ignoreDuplicates: true },
          );
    error = result.error;
  } else if (action === "add_company" || action === "remove_company") {
    const symbol = String(form.get("symbol")).trim().toUpperCase(),
      exchange = String(form.get("exchange"));
    if (
      !/^[A-Z0-9][A-Z0-9&._-]{0,39}$/.test(symbol) ||
      !["NSE", "BSE"].includes(exchange)
    )
      return { ok: false, message: "Enter a valid exchange symbol." };
    const result =
      action === "add_company"
        ? await a.client
            .from("watchlist_items")
            .upsert(
              { user_id: a.user.id, symbol, exchange },
              { onConflict: "user_id,exchange,symbol", ignoreDuplicates: true },
            )
        : await a.client
            .from("watchlist_items")
            .delete()
            .eq("user_id", a.user.id)
            .eq("symbol", symbol)
            .eq("exchange", exchange);
    error = result.error;
  } else if (action === "preferences") {
    const categories = form
      .getAll("categories")
      .map(String)
      .filter((v) => /^[a-z_-]{2,40}$/.test(v))
      .slice(0, 20);
    const result = await a.client
      .from("profiles")
      .update({
        display_name: String(form.get("name") ?? "")
          .trim()
          .slice(0, 100),
        preferences: {
          categories,
          breaking: form.get("breaking") === "on",
          ipos: form.get("ipos") === "on",
          disclosures: form.get("disclosures") === "on",
          briefing: form.get("briefing") === "on",
          newsletter: form.get("newsletter") === "on",
        },
      })
      .eq("id", a.user.id);
    error = result.error;
  } else if (action === "delete_account") {
    if (form.get("confirmation") !== "DELETE")
      return {
        ok: false,
        message:
          "Type DELETE to confirm permanent account and personal data deletion.",
      };
    const result = await a.client.rpc("delete_my_account");
    if (result.error)
      return { ok: false, message: "Account deletion could not be completed." };
    await a.client.auth.signOut({ scope: "local" });
    redirect("/profile");
  } else return { ok: false, message: "Invalid request." };
  revalidatePath("/watchlist");
  revalidatePath("/account");
  return {
    ok: !error,
    message: error
      ? "The change could not be saved. Try again."
      : "Your changes have been saved.",
  };
}
