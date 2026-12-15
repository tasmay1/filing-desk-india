package in.filingdesk.beta;

import java.io.*;
import java.math.BigDecimal;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.text.*;
import java.util.*;
import org.json.*;

/** Anonymous, read-only transport and presentation rules shared by the reader and alerts. */
final class Desk {
  static final String SITE = "https://filingdeskindia.net";
  static final int HOME = 0, NEWS = 1, IPO = 2, FILING = 3, EVENT = 4;
  static final String[] LABELS = {"Home", "News", "IPOs", "Filings", "Calendar"};
  static final String[] KEYS = {"", "news", "ipos", "filings", "events"};
  static final String[] ROUTES = {"/", "/news", "/ipos", "/filings", "/calendar"};
  static final String[] DATES = {"", "published_at", "close_date", "announced_at", "starts_at"};
  static final String[] MILESTONES = {"open_date", "close_date", "allotment_date", "listing_date"};
  static final String[] STAGES = {"Opens", "Closes", "Allotment", "Listing"};
  static final TimeZone IST = TimeZone.getTimeZone("Asia/Kolkata");
  final JSONObject body;
  final long asOf;

  private Desk(JSONObject body) {
    this.body = body;
    asOf = System.currentTimeMillis();
  }

  // The API specifies no-store. Hold only a short-lived in-process snapshot for rotation/retry.
  private static volatile Desk active;

  static Desk last() {
    Desk d = active;
    return d != null && d.age() >= 0 && d.age() < 3600000L ? d : null;
  }

  long age() {
    return System.currentTimeMillis() - asOf;
  }

  static synchronized Desk fetch(boolean force) throws IOException {
    Desk saved = last();
    if (saved != null && saved.age() < (force ? 10000 : 180000)) return saved;
    HttpURLConnection conn = (HttpURLConnection) new URL(SITE + "/api/v1/desk").openConnection();
    try {
      conn.setConnectTimeout(10000);
      conn.setReadTimeout(15000);
      conn.setInstanceFollowRedirects(false);
      conn.setRequestProperty("Accept", "application/json");
      conn.setUseCaches(false);
      if (conn.getResponseCode() != 200) throw new IOException("Public desk unavailable");
      try (InputStream input = conn.getInputStream();
          ByteArrayOutputStream out = new ByteArrayOutputStream()) {
        byte[] buf = new byte[8192];
        int n;
        while ((n = input.read(buf)) != -1) {
          if (out.size() + n > 12000000 || Thread.currentThread().isInterrupted())
            throw new IOException("Response limit");
          out.write(buf, 0, n);
        }
        Desk fresh = parse(new String(out.toByteArray(), StandardCharsets.UTF_8));
        active = fresh;
        return fresh;
      }
    } finally {
      conn.disconnect();
    }
  }

  static Desk parse(String raw) throws IOException {
    try {
      JSONObject data = new JSONObject(raw);
      if (!"available".equals(val(data, "state"))) throw new IOException("Unavailable");
      for (int k = NEWS; k <= EVENT; k++) {
        JSONArray rows = data.getJSONArray(KEYS[k]), safe = new JSONArray();
        for (int n = 0; n < rows.length(); n++) {
          JSONObject o = rows.optJSONObject(n);
          if (o == null
              || val(o, "id").isEmpty()
              || title(k, o).isEmpty()
              || instant(val(o, "verified_at")) < 0) continue;
          if (val(o, "verified_at").isEmpty() || val(o.optJSONObject("source"), "name").isEmpty())
            continue;
          if (k == NEWS
              && (!"published".equals(val(o, "status"))
                  || o.optBoolean("is_sponsored")
                  || instant(val(o, "published_at")) < 0)) continue;
          safe.put(o);
        }
        data.put(KEYS[k], safe);
      }
      return new Desk(data);
    } catch (JSONException e) {
      throw new IOException("Incomplete desk", e);
    }
  }

  List<JSONObject> list(int k) {
    List<JSONObject> rows = new ArrayList<>();
    JSONArray a = body.optJSONArray(KEYS[k]);
    if (a != null) for (int i = 0; i < a.length(); i++) rows.add(a.optJSONObject(i));
    return rows;
  }

  JSONObject find(int k, String id) {
    for (JSONObject o : list(k)) if (val(o, "id").equals(id)) return o;
    return null;
  }

  JSONObject subscription(String issueId) {
    if (issueId.isEmpty()) return null;
    JSONArray rows = body.optJSONArray("ipo_subscriptions");
    if (rows == null) return null;
    for (int i = 0; i < rows.length(); i++) {
      JSONObject row = rows.optJSONObject(i);
      if (!issueId.equals(val(row, "ipo_id"))) continue;
      long observed = instant(val(row, "observed_at"));
      long verified = instant(val(row, "verified_at"));
      if (observed < 0 || verified < observed || verified > System.currentTimeMillis()) continue;
      if (!val(row, "source_url").startsWith("https://ipos.markets/ipo/")) continue;
      if (!Arrays.asList("exact", "lower_bound", "bids_only").contains(val(row, "subscription_basis")))
        continue;
      return row;
    }
    return null;
  }

  static String subscriptionMultiple(JSONObject row, String key) {
    String raw = val(row, key);
    if (!raw.matches("[0-9]{1,10}(?:\\.[0-9]{1,4})?")) return "";
    return new BigDecimal(raw).stripTrailingZeros().toPlainString() + "×";
  }

  static String subscriptionTotal(JSONObject row) {
    String basis = val(row, "subscription_basis");
    if (basis.equals("exact")) return subscriptionMultiple(row, "total_multiple");
    String lowerBound = subscriptionMultiple(row, "lower_bound_multiple");
    return basis.equals("lower_bound") && !lowerBound.isEmpty() ? "≥ " + lowerBound : "";
  }

  static String subscriptionTime(JSONObject row) {
    String observedAt = val(row, "observed_at");
    String when = date(observedAt);
    if (when.isEmpty()) return "";
    if (row.optBoolean("is_final")) return when + " · Final";
    return when + (System.currentTimeMillis() - instant(observedAt) > 300000 ? " · Delayed" : "");
  }

  static String val(JSONObject o, String k) {
    if (o == null || o.isNull(k)) return "";
    String s = o.optString(k, "").trim();
    return "null".equals(s) ? "" : s;
  }

  static String first(String... a) {
    for (String s : a) if (s != null && !s.isEmpty()) return s;
    return "";
  }

  static String pretty(String s) {
    if (s.isEmpty()) return "";
    if (s.equals("sme") || s.equals("rbi") || s.equals("fomc") || s.startsWith("us_"))
      return s.replace('_', ' ').toUpperCase(Locale.ENGLISH);
    String p = s.replace('_', ' ');
    return p.substring(0, 1).toUpperCase(Locale.ENGLISH) + p.substring(1);
  }

  static String title(int k, JSONObject o) {
    return k == IPO ? val(o, "company_name") : first(val(o, "title"), val(o, "headline"));
  }

  static String source(JSONObject o) {
    return val(o.optJSONObject("source"), "name");
  }

  static final String AI_NOTE =
      "AI-drafted summary of the linked official source, published automatically without editor"
          + " review. Check the source before relying on it. Not investment advice.";

  /** Articles the scheduled agent published without editor review carry a visible label. */
  static boolean aiDrafted(JSONObject o) {
    return o != null && o.optBoolean("published_by_agent", false);
  }

  static boolean safeHttps(String url) {
    try {
      URI u = new URI(url);
      return "https".equalsIgnoreCase(u.getScheme())
          && u.getHost() != null
          && u.getRawUserInfo() == null
          && (u.getPort() == -1 || u.getPort() == 443);
    } catch (Exception e) {
      return false;
    }
  }

  static String path(int k, JSONObject o) {
    String key = val(o, k == NEWS || k == IPO ? "slug" : "id");
    return SITE
        + ROUTES[k]
        + (key.matches("[a-zA-Z0-9_-]+") ? (k == EVENT ? "?event=" : "/") + key : "");
  }

  static long instant(String raw) {
    if (raw.isEmpty()) return -1;
    String s =
        raw.replaceFirst("\\.\\d+(?=Z|[+-]\\d{2}:?\\d{2}$)", "")
            .replaceFirst("Z$", "+0000")
            .replaceFirst("([+-]\\d{2}):(\\d{2})$", "$1$2");
    SimpleDateFormat parser =
        new SimpleDateFormat(s.length() == 10 ? "yyyy-MM-dd" : "yyyy-MM-dd'T'HH:mm:ssZ", Locale.US);
    parser.setTimeZone(IST);
    parser.setLenient(false);
    ParsePosition pos = new ParsePosition(0);
    Date d = parser.parse(s, pos);
    return d != null && pos.getIndex() == s.length() ? d.getTime() : -1;
  }

  static String format(long ms, String pattern) {
    if (ms < 0) return "";
    SimpleDateFormat f = new SimpleDateFormat(pattern, Locale.ENGLISH);
    f.setTimeZone(IST);
    return f.format(new Date(ms));
  }

  static String date(String raw) {
    return format(instant(raw), raw.length() == 10 ? "dd MMM yyyy" : "dd MMM yyyy · HH:mm 'IST'");
  }

  static String issueDate(JSONObject o, String field) {
    String d = date(val(o, field));
    if (d.isEmpty()) return "";
    String state = val(o, "status");
    boolean tentative = o.optBoolean("schedule_tentative");
    if (field.equals("listing_date")) tentative = !state.equals("listed");
    if (field.equals("allotment_date"))
      tentative =
          !(state.equals("allotted") || state.equals("listing_upcoming") || state.equals("listed"));
    return d + (tentative ? " · Unconfirmed" : "");
  }

  static String when(int kind, JSONObject o) {
    String raw = val(o, DATES[kind]);
    if (kind == EVENT && o.optBoolean("all_day"))
      return format(instant(raw), "dd MMM yyyy") + " · All day";
    if (kind != IPO) return date(raw);
    String state = val(o, "status");
    if (state.equals("upcoming"))
      return "Opening date · " + first(issueDate(o, "open_date"), "Not set");
    if (state.equals("listing_upcoming") || state.equals("listed"))
      return "Listing date · " + first(issueDate(o, "listing_date"), "Not set");
    return "Closing date · " + first(issueDate(o, "close_date"), "Not set");
  }

  static boolean future(JSONObject o, long now) {
    long at = instant(val(o, "starts_at")), end = instant(val(o, "ends_at"));
    return at > 0
        && Math.max(at, end >= 0 ? end : at + (o.optBoolean("all_day") ? 86399999L : 0)) >= now;
  }

  static String rupees(BigDecimal d) {
    if (d == null) return "";
    String[] p = d.stripTrailingZeros().toPlainString().split("\\.");
    String n = p[0];
    int i = n.length() - 3;
    while (i > 0) {
      n = n.substring(0, i) + "," + n.substring(i);
      i -= 2;
    }
    return "₹" + n + (p.length > 1 ? "." + p[1] : "");
  }

  static BigDecimal number(String value) {
    if (!value.matches("[0-9]{1,18}(\\.[0-9]{1,4})?")) return null;
    BigDecimal n = new BigDecimal(value);
    return n.signum() > 0 ? n : null;
  }

  static String amount(JSONObject o, String field) {
    return rupees(number(val(o, field)));
  }

  static String band(JSONObject o) {
    String lo = amount(o, "price_low"), hi = amount(o, "price_high");
    return lo.isEmpty() || hi.isEmpty() ? "" : lo.equals(hi) ? lo : lo + " – " + hi;
  }

  static String cost(JSONObject o, String lots) {
    String minimum = val(o, "minimum_lots"), size = val(o, "lot_size");
    BigDecimal cap = number(val(o, "price_high"));
    if (cap == null
        || !minimum.matches("[1-9][0-9]{0,7}")
        || !size.matches("[1-9][0-9]{0,7}")
        || !lots.matches("[1-9][0-9]{0,7}")
        || Integer.parseInt(lots) < Integer.parseInt(minimum)) return "";
    return rupees(cap.multiply(new BigDecimal(size)).multiply(new BigDecimal(lots)));
  }

  static String minimum(JSONObject o) {
    return cost(o, val(o, "minimum_lots"));
  }

  static boolean matches(int k, JSONObject o, String query) {
    return (title(k, o)
            + " "
            + val(o, "company_name")
            + " "
            + val(o, "category")
            + " "
            + val(o, "symbol")
            + " "
            + val(o, "summary")
            + " "
            + source(o)
            + " "
            + val(o, "companies")
            + " "
            + val(o, "region"))
        .toLowerCase(Locale.ROOT)
        .contains(query.trim().toLowerCase(Locale.ROOT));
  }
}
