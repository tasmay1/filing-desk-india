"use client";
import { useState } from "react";
export function Feedback({
  email,
  correction,
}: {
  email: string;
  correction: boolean;
}) {
  const [ready, setReady] = useState("");
  if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email))
    return <p>The editorial contact is currently unavailable.</p>;
  return (
    <form
      className="feedback panel pad"
      onChange={() => setReady("")}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const params = new URLSearchParams({
          subject: "Filing Desk India · " + data.get("topic"),
          body:
            String(data.get("message")).trim() +
            "\n\nPage or source: " +
            data.get("page"),
        });
        setReady(
          "mailto:" + email + "?" + params.toString().replaceAll("+", "%20"),
        );
      }}
    >
      <h2>Write to the editorial desk</h2>
      <label>
        Topic
        <select
          name="topic"
          defaultValue={correction ? "Correction" : "Feedback"}
        >
          <option>Feedback</option>
          <option>Correction</option>
          <option>Accessibility</option>
        </select>
      </label>
      <label>
        Page or supporting source
        <input
          name="page"
          type="url"
          placeholder="https://"
          maxLength={350}
          required={correction}
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={950}
          placeholder="Describe the issue and include any supporting details."
        />
      </label>
      <small>
        Leave out passwords, account numbers and financial identifiers. Review
        your draft and send it from your own email app. This form sends nothing
        automatically.
      </small>
      <button className="button primary" type="submit">
        Prepare email
      </button>
      {ready && (
        <a className="link" href={ready}>
          Open draft in your email app ↗
        </a>
      )}
      <small>
        Or email{" "}
        <a className="link" href={"mailto:" + email}>
          {email}
        </a>{" "}
        directly.
      </small>
    </form>
  );
}
