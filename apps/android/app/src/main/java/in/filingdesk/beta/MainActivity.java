package in.filingdesk.beta;

import static in.filingdesk.beta.Desk.*;

import android.content.*;
import android.os.*;
import android.text.InputType;
import android.text.TextUtils;
import android.view.*;
import android.view.inputmethod.*;
import android.widget.*;
import android.webkit.WebView;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

public final class MainActivity extends ReaderUI {
  private final ExecutorService network = Executors.newSingleThreadExecutor();
  private LinearLayout tabs, filters, header;
  private HorizontalScrollView filterStrip;
  private TextView status;
  private EditText search;
  private ScrollView scroll;
  private Desk desk;
  private final ArrayList<WebView> marketViews = new ArrayList<>();
  private boolean loading, failed, changing;
  private int selected, limit = 20, previousY;
  private String filter = "All", segment = "All", detail = "", panel = "";
  private int kind;
  private String lotEntry;
  private final ArrayList<String> compare = new ArrayList<>();
  private final Handler handler = new Handler(Looper.getMainLooper());
  private final Runnable refresh = () -> load(false);

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    palette();
    desk = last();
    if (state != null) {
      selected = state.getInt("tab");
      panel = state.getString("panel", "");
      detail = state.getString("detail", "");
      kind = state.getInt("kind");
      lotEntry = state.getString("lots");
      filter = state.getString("filter", "All");
      segment = state.getString("segment", "All");
      limit = state.getInt("limit", 20);
      previousY = state.getInt("previousY");
      ArrayList<String> items = state.getStringArrayList("compare");
      if (items != null) compare.addAll(items);
    } else if ("alerts".equals(getIntent().getAction())) selected = EVENT;
    else if ("news".equals(getIntent().getAction())) selected = NEWS;
    LinearLayout root = column();
    root.setBackgroundColor(bg);
    root.setOnApplyWindowInsetsListener(
        (v, i) -> {
          v.setPadding(
              i.getSystemWindowInsetLeft(),
              i.getSystemWindowInsetTop(),
              i.getSystemWindowInsetRight(),
              i.getSystemWindowInsetBottom());
          return i;
        });
    header = row();
    header.setPadding(dp(8), dp(5), dp(6), dp(5));
    header.setBackgroundColor(NAVY);
    root.addView(header);
    status = text("", 12, muted, false);
    status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
    status.setPadding(dp(16), dp(7), dp(16), dp(7));
    status.setFontFeatureSettings("tnum");
    root.addView(status);
    search = field("Search this section");
    search.setImeOptions(EditorInfo.IME_ACTION_SEARCH);
    if (state != null) search.setText(state.getString("q", ""));
    LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(-1, -2);
    sp.setMargins(dp(14), dp(3), dp(14), dp(4));
    root.addView(search, sp);
    watch(
        search,
        () -> {
          if (!changing) {
            limit = 20;
            render();
            scroll.scrollTo(0, 0);
          }
        });
    filterStrip = new HorizontalScrollView(this);
    filterStrip.setHorizontalScrollBarEnabled(false);
    filters = row();
    filters.setPadding(dp(12), 0, dp(12), 0);
    filterStrip.addView(filters);
    root.addView(filterStrip);
    scroll = new ScrollView(this);
    content = column();
    content.setPadding(dp(15), dp(4), dp(15), dp(24));
    scroll.addView(content);
    root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
    tabs = row();
    tabs.setBackgroundColor(surface);
    tabs.setPadding(dp(3), dp(3), dp(3), dp(3));
    root.addView(tabs);
    if (Build.VERSION.SDK_INT >= 33)
      getOnBackInvokedDispatcher()
          .registerOnBackInvokedCallback(
              android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
    setContentView(root);
    root.requestApplyInsets();
    drawTabs();
    render();
    if (state != null) scroll.post(() -> scroll.scrollTo(0, state.getInt("y")));
  }

  @Override
  protected void onStart() {
    super.onStart();
    load(false);
  }

  @Override
  protected void onStop() {
    handler.removeCallbacks(refresh);
    super.onStop();
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    out.putString("lots", lotEntry);
    out.putInt("tab", selected);
    out.putString("panel", panel);
    out.putString("detail", detail);
    out.putInt("kind", kind);
    out.putString("q", search.getText().toString());
    out.putString("filter", filter);
    out.putString("segment", segment);
    out.putInt("limit", limit);
    out.putInt("previousY", previousY);
    out.putInt("y", scroll.getScrollY());
    out.putStringArrayList("compare", compare);
  }

  @Override
  protected void onDestroy() {
    clearMarketViews();
    network.shutdownNow();
    handler.removeCallbacksAndMessages(null);
    super.onDestroy();
  }

  @Override
  public void onBackPressed() {
    goBack();
  }

  private void goBack() {
    if (!detail.isEmpty()) {
      detail = "";
      show(previousY);
    } else if (!panel.isEmpty()) {
      panel = "";
      show(0);
    } else if (selected != HOME) navigate(HOME);
    else finish();
  }

  private void show(int top) {
    ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
        .hideSoftInputFromWindow(search.getWindowToken(), 0);
    search.clearFocus();
    drawTabs();
    render();
    scroll.post(() -> scroll.scrollTo(0, top));
  }

  private void navigate(int i) {
    changing = true;
    selected = i;
    detail = panel = "";
    search.setText("");
    filter = segment = "All";
    limit = 20;
    changing = false;
    filterStrip.scrollTo(0, 0);
    show(0);
  }

  private void open(int k, JSONObject o) {
    kind = k;
    lotEntry = null;
    detail = val(o, "id");
    previousY = scroll.getScrollY();
    show(0);
  }

  private void personal() {
    panel = "Library";
    detail = "";
    show(0);
  }

  private void drawTabs() {
    boolean main = panel.isEmpty() && detail.isEmpty();
    header.removeAllViews();
    tabs.removeAllViews();
    filters.removeAllViews();
    if (main) {
      ImageView logo = new ImageView(this);
      logo.setImageResource(R.drawable.desk);
      header.addView(logo, dp(36), dp(36));
    } else header.addView(icon("Back", 7, WHITE, false, this::goBack), dp(48), dp(48));
    TextView brand =
        heading(
            main
                ? "Filing Desk India"
                : !detail.isEmpty()
                    ? new String[] {"", "Article", "IPO research", "Filing", "Event"}[kind]
                    : panel,
            18,
            WHITE);
    brand.setPadding(dp(5), 0, 0, 0);
    flex(header, brand);
    header.addView(icon("Refresh", 5, WHITE, false, () -> load(true)), dp(48), dp(48));
    header.addView(icon("Library and account", 6, MINT, false, this::personal), dp(48), dp(48));
    for (int i = 0; i < LABELS.length; i++) {
      final int index = i;
      boolean active = i == selected && panel.isEmpty();
      TextView b = icon(LABELS[i], i, active ? accent : muted, true, () -> navigate(index));
      b.setSelected(active);
      if (active) b.setBackground(box(wash, 9, 0));
      flex(tabs, b);
    }
    search.setVisibility(main && selected != HOME ? View.VISIBLE : View.GONE);
    search.setHint(
        selected == IPO
            ? "Search IPOs or companies"
            : "Search " + LABELS[selected].toLowerCase(Locale.ROOT));
    filterStrip.setVisibility(search.getVisibility());
    if (!main || selected == HOME) return;
    if (selected == IPO) {
      filters.addView(
          pill(
              segment.equals("All") ? "All boards" : pretty(segment),
              !segment.equals("All"),
              () -> chooseBoard()));
      filters.addView(
          pill(
              "Compare (" + compare.size() + ")",
              !compare.isEmpty(),
              () -> {
                if (compare.size() < 2) toast("Select two or three IPOs first");
                else {
                  panel = "Compare IPOs";
                  show(0);
                }
              }));
    }
    LinkedHashSet<String> values = new LinkedHashSet<>();
    values.add("All");
    if (selected == IPO)
      Collections.addAll(
          values,
          "open",
          "upcoming",
          "closed",
          "allotment_awaited",
          "allotted",
          "listing_upcoming",
          "listed",
          "Tracked");
    if (selected == EVENT)
      Collections.addAll(values, "Upcoming", "India", "International", "Reminders", "Past");
    if (selected == FILING)
      Collections.addAll(
          values, "Watching", "orders", "results", "dividends", "acquisitions", "fundraising");
    if (selected == NEWS) Collections.addAll(values, "Saved", "Breaking");
    if (desk != null && selected != IPO)
      for (JSONObject item : desk.list(selected)) values.add(val(item, "category"));
    for (String key : values)
      if (!key.isEmpty())
        filters.addView(
            pill(
                pretty(key),
                key.equals(filter),
                () -> {
                  filter = key;
                  limit = 20;
                  drawTabs();
                  render();
                  scroll.scrollTo(0, 0);
                }));
  }

  private void chooseBoard() {
    String[] options = {"All", "mainboard", "sme"};
    new android.app.AlertDialog.Builder(this)
        .setTitle("IPO segment")
        .setItems(
            new String[] {"All boards", "Mainboard", "SME"},
            (d, i) -> {
              segment = options[i];
              limit = 20;
              show(0);
            })
        .show();
  }

  private void load(boolean force) {
    handler.removeCallbacks(refresh);
    handler.postDelayed(refresh, 180000);
    if (loading) return;
    if (!force && desk != null && desk.age() < 180000 && !failed) {
      renderStatus();
      return;
    }
    loading = true;
    failed = false;
    renderStatus();
    if (desk == null) render();
    network.submit(
        () -> {
          Desk result = null;
          try {
            result = fetch(force);
          } catch (Exception ignored) {
          }
          Desk received = result;
          runOnUiThread(
              () -> {
                if (isFinishing() || isDestroyed()) return;
                loading = false;
                failed = received == null;
                desk = failed ? last() : received;
                if (desk != null) compare.removeIf(id -> desk.find(IPO, id) == null);
                drawTabs();
                render();
              });
        });
  }

  private void renderStatus() {
    String stamp = desk == null ? "" : "Updated " + format(desk.asOf, "dd MMM · HH:mm 'IST'");
    status.setText(
        loading
            ? "Refreshing…"
            : failed
                ? (desk == null ? "Desk unavailable" : "Offline or refresh failed · " + stamp)
                : stamp);
  }

  private boolean marked(int k, JSONObject o) {
    return prefs.getBoolean(key(k, o), false);
  }

  static String key(int k, JSONObject o) {
    return "mark:" + k + ":" + (k == FILING ? val(o, "company_name") : val(o, "id"));
  }

  private void toggle(int k, JSONObject o) {
    boolean add = !marked(k, o);
    prefs.edit().putBoolean(key(k, o), add).apply();
    if (add && k == EVENT) alerts(true, "events");
    render();
  }

  private boolean visible(JSONObject o) {
    if (!matches(selected, o, search.getText().toString())) return false;
    if (selected == IPO && !segment.equals("All") && !segment.equals(val(o, "segment")))
      return false;
    switch (filter) {
      case "All":
        return true;
      case "Upcoming":
        return future(o, System.currentTimeMillis());
      case "Past":
        return !future(o, System.currentTimeMillis());
      case "India":
      case "International":
        return filter.equalsIgnoreCase(val(o, "region"));
      case "Breaking":
        return o.optBoolean("is_breaking");
      case "Watching":
      case "Reminders":
      case "Tracked":
      case "Saved":
        return marked(selected, o);
      default:
        return filter.equals(val(o, selected == IPO ? "status" : "category"));
    }
  }

  private void render() {
    if (content == null) return;
    clearMarketViews();
    content.removeAllViews();
    renderStatus();
    if (detail.isEmpty() && panel.equals("Library")) {
      library();
      return;
    }
    if (desk == null) {
      if (loading) {
        for (int i = 0; i < 3; i++) {
          LinearLayout c = card();
          for (int w : new int[] {105, 245, 180}) {
            View bar = new View(this);
            bar.setBackground(box(border, 6, 0));
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(w), dp(12));
            p.bottomMargin = dp(12);
            c.addView(bar, p);
          }
        }
      } else {
        section("Couldn’t load the desk");
        note("Check your connection. Saved items on this device are kept.");
        command("Try again", () -> load(true));
      }
      return;
    }
    if (!detail.isEmpty()) {
      JSONObject o = desk.find(kind, detail);
      if (o == null) note("This record is no longer available.");
      else read(o);
      return;
    }
    if (!panel.isEmpty()) {
      comparison();
      return;
    }
    if (selected == HOME) {
      home();
      return;
    }
    List<JSONObject> items = desk.list(selected);
    if (selected == EVENT && filter.equals("All")) {
      long now = System.currentTimeMillis();
      items.sort((a, b) -> Boolean.compare(future(b, now), future(a, now)));
    }
    int n = 0;
    for (JSONObject o : items) {
      if (!visible(o)) continue;
      if (++n > limit) {
        command(
            "Show more",
            () -> {
              limit += 20;
              render();
            });
        break;
      }
      addCard(selected, o, false);
      if (selected == NEWS && filter.equals("All") && search.length() == 0 && (n == 5 || n == 13))
        AdSlots.place(this, n == 13);
    }
    if (n == 0) {
      section("No matching " + LABELS[selected].toLowerCase(Locale.ROOT));
      note("Only published, verified records appear here.");
      command("Clear search and filters", () -> navigate(selected));
    }
  }

  private void clearMarketViews() {
    for (WebView view : marketViews) MarketWidgets.dispose(view);
    marketViews.clear();
  }

  private void marketWidget(String title, String mode, int height) {
    LinearLayout block = card();
    block.addView(heading(title, 17, ink));
    WebView view = MarketWidgets.create(this, mode);
    marketViews.add(view);
    block.addView(view, new LinearLayout.LayoutParams(-1, dp(height)));
  }

  private void home() {
    TextView t = headline("Today’s briefing", 25, ink);
    t.setPadding(0, dp(5), 0, dp(12));
    content.addView(t);
    if (MarketWidgets.testBuild(this)) {
      marketWidget("Market watch", "ticker", 235);
      command("Markets dashboard", () -> startActivity(new Intent(this, MarketsActivity.class)));
    }
    List<JSONObject> news = desk.list(NEWS);
    if (!news.isEmpty()) {
      JSONObject lead = news.get(0);
      for (JSONObject o : news)
        if (o.optBoolean("is_breaking")) {
          lead = o;
          break;
        }
      addCard(NEWS, lead, true);
      more("Latest news", NEWS);
      int n = 0;
      for (JSONObject o : news) if (o != lead && n++ < 3) addCard(NEWS, o, false);
    } else note("No published articles yet.");
    for (int k : new int[] {IPO, FILING, EVENT}) {
      more(
          k == IPO
              ? "Open & upcoming IPOs"
              : k == FILING ? "Corporate updates" : "Coming up in IST",
          k);
      int n = 0;
      List<JSONObject> items = desk.list(k);
      if (k == IPO) items.sort(Comparator.comparing(o -> val(o, "open_date")));
      for (JSONObject o : items) {
        if (k == IPO && !Arrays.asList("open", "upcoming").contains(val(o, "status"))) continue;
        if (k == EVENT && !future(o, System.currentTimeMillis())) continue;
        addCard(k, o, false);
        if (++n == 3) break;
      }
      if (n == 0) note("No verified updates available.");
    }
    command("IPO subscription tracker", () -> browse(SITE + "/ipo-subscriptions"));
    if (MarketWidgets.testBuild(this)) {
      section("Market charts and heatmap");
      note("TradingView · BSE end-of-day; other quotes may be delayed. Heatmap: S&P 500, not India.");
      marketWidget("Interactive market chart", "chart", 700);
      marketWidget("S&P 500 stock heatmap", "heatmap", 700);
      command("Open all market widgets", () -> startActivity(new Intent(this, MarketsActivity.class)));
    }
    note("For information only. Check original documents before making investment decisions.");
  }

  private void more(String title, int k) {
    LinearLayout r = row();
    flex(r, heading(title, 18, ink));
    r.addView(action("See all", () -> navigate(k)));
    content.addView(r);
  }

  private void addCard(int k, JSONObject o, boolean lead) {
    LinearLayout c = card();
    String id = val(o, "id");
    if (lead) c.setBackground(box(NAVY, 11, border));
    String tag =
        k == IPO
            ? pretty(val(o, "segment")) + "  ·  " + pretty(val(o, "status"))
            : pretty(val(o, "category"));
    if (k == NEWS && o.optBoolean("is_breaking")) tag = "Breaking  ·  " + tag;
    TextView label =
        text(
            (lead ? "TOP STORY   /   " : "")
                + tag.toUpperCase(Locale.ENGLISH)
                + (marked(k, o) ? "   •   SAVED" : ""),
            12,
            lead ? MINT : accent,
            true);
    label.setLetterSpacing(.06f);
    c.addView(label);
    TextView h = lead ? headline(title(k, o), 22, WHITE) : heading(title(k, o), 17, ink);
    h.setPadding(0, dp(6), 0, dp(7));
    c.addView(h);
    if (lead) {
      TextView summary = text(val(o, "summary"), 15, 0xffDFEBF2, false);
      summary.setMaxLines(4);
      summary.setEllipsize(TextUtils.TruncateAt.END);
      summary.setPadding(0, 0, 0, dp(10));
      c.addView(summary);
    }
    if (k == IPO) {
      line(c, "Price band", band(o));
      line(c, "Minimum at cap", minimum(o));
      JSONObject observation = desk.subscription(id);
      if (observation != null) {
        line(c, "Subscription", first(subscriptionTotal(observation), "Unavailable"));
        line(c, "Observed", subscriptionTime(observation));
      }
    }
    c.addView(
        text(
            when(k, o) + "   ·   " + source(o) + (Desk.aiDrafted(o) ? "   ·   AI-drafted" : ""),
            12,
            lead ? 0xffBDD2E0 : muted,
            false));
    if (lead) {
      TextView read = text("Read full story  →", 14, WHITE, true);
      read.setPadding(0, dp(14), 0, dp(2));
      c.addView(read);
    }
    if (k == IPO) {
      LinearLayout r = row();
      r.setPadding(0, dp(4), 0, 0);
      flex(r, pill(marked(k, o) ? "Untrack" : "Track", marked(k, o), () -> toggle(k, o)));
      flex(
          r,
          pill(
              compare.contains(id) ? "Remove" : "Compare",
              compare.contains(id),
              () -> {
                if (!compare.remove(id)) {
                  if (compare.size() == 3) {
                    toast("Compare up to three issues");
                    return;
                  }
                  compare.add(id);
                }
                drawTabs();
                render();
                if (selected == HOME) toast("Open IPOs to compare selections");
              }));
      c.addView(r);
    }
    click(c, () -> open(k, o));
  }

  private void read(JSONObject o) {
    LinearLayout c = card();
    c.addView(
        text(
            kind == IPO
                ? pretty(val(o, "segment")) + " · " + pretty(val(o, "status"))
                : pretty(val(o, "category")),
            13,
            accent,
            true));
    c.addView(kind == NEWS ? headline(title(kind, o), 24, ink) : heading(title(kind, o), 23, ink));
    if (kind != IPO) c.addView(text(when(kind, o), 13, muted, false));
    c.addView(text(source(o), 13, accent, true));
    String verifiedAt = val(o, "verified_at");
    if (!verifiedAt.isEmpty())
      c.addView(text("Verified " + Desk.date(verifiedAt), 12, muted, false));
    if (kind == NEWS && Desk.aiDrafted(o)) c.addView(text(Desk.AI_NOTE, 13, ink, false));
    String[][] labels = {
      {},
      {"Save", "Unsave"},
      {"Track", "Untrack"},
      {"Watch company", "Unwatch"},
      {"Remind me", "Remove reminder"}
    };
    LinearLayout tools = row();
    if (kind != EVENT || future(o, System.currentTimeMillis()) || marked(kind, o))
      flex(tools, action(labels[kind][marked(kind, o) ? 1 : 0], () -> toggle(kind, o)));
    flex(tools, action("Share", () -> share(title(kind, o), path(kind, o))));
    c.addView(tools);
    if (kind == IPO) {
      ipoDetail(o);
    } else {
      if (kind == FILING) line(c, "Company", val(o, "company_name"));
      body(c, first(val(o, "summary"), val(o, "description")));
      if (kind == NEWS) {
        block("What happened", o.opt("what_happened"));
        block("Why it matters", o.opt("why_it_matters"));
        block("Key figures", o.opt("important_numbers"));
        block("Companies", o.opt("companies"));
        block("Sectors", o.opt("sectors"));
        block("Correction", o.opt("correction_note"));
        if (o.optBoolean("ai_generated")) note("Prepared with AI assistance.");
      }
      if (kind == EVENT) {
        line(c, "Region", pretty(val(o, "region")));
        line(c, "Importance", pretty(val(o, "importance")));
        line(c, "Previous", val(o, "previous_value"));
        line(c, "Consensus", val(o, "consensus_value"));
        line(c, "Actual", val(o, "actual_value"));
        if (marked(kind, o))
          note(
              "Reminder requested. Alerts are approximate and require network access and"
                  + " notification permission.");
      }
    }
    section("Sources & verification");
    LinearLayout refs = card();
    link(
        refs,
        source(o),
        first(
            val(o, "source_url"),
            val(o, "document_url"),
            val(o.optJSONObject("source"), "homepage_url")));
    if (kind == IPO) {
      link(refs, "Red herring prospectus", val(o, "rhp_url"));
      link(refs, "Draft prospectus", val(o, "drhp_url"));
      link(refs, "Official allotment status", val(o, "official_allotment_url"));
    }
    JSONArray docs = o.optJSONArray("document_references");
    for (int i = 0; docs != null && i < docs.length(); i++) {
      JSONObject doc = docs.optJSONObject(i);
      if (doc == null) continue;
      String label = first(val(doc, "document"), "Source document") + " · p. " + val(doc, "page");
      refs.addView(text(label + " · " + pretty(val(doc, "topic")), 13, accent, true));
      body(refs, val(doc, "excerpt"));
      facts(refs, doc.optJSONObject("metric"), 0);
    }
    line(refs, "Source published", date(val(o, "source_published_at")));
    line(refs, "Verified", date(val(o, "verified_at")));
    link(refs, "Open on Filing Desk India", path(kind, o));
    note("For information only. No investment advice or assurance of returns.");
  }

  private void block(String name, Object value) {
    if (value == null
        || JSONObject.NULL.equals(value)
        || value.toString().trim().isEmpty()
        || "[]".equals(value.toString())
        || "{}".equals(value.toString())) return;
    section(name);
    facts(card(), value, 0);
  }

  private void facts(LinearLayout c, Object v, int depth) {
    if (depth > 5 || v == null || JSONObject.NULL.equals(v)) return;
    if (v instanceof JSONArray) {
      JSONArray a = (JSONArray) v;
      for (int i = 0; i < a.length(); i++) facts(c, a.opt(i), depth + 1);
    } else if (v instanceof JSONObject) {
      JSONObject o = (JSONObject) v;
      Iterator<String> keys = o.keys();
      while (keys.hasNext()) {
        String k = keys.next();
        Object item = o.opt(k);
        if (item instanceof JSONObject || item instanceof JSONArray) {
          c.addView(heading(pretty(k), 15, accent));
          facts(c, item, depth + 1);
        } else if (!o.isNull(k)) line(c, pretty(k), val(o, k));
      }
    } else body(c, String.valueOf(v));
  }

  private String[] metrics(JSONObject o) {
    return new String[] {
      pretty(val(o, "segment")),
      pretty(val(o, "status")),
      band(o),
      val(o, "lot_size"),
      val(o, "minimum_lots"),
      minimum(o),
      amount(o, "issue_size_rupees"),
      issueDate(o, "open_date"),
      issueDate(o, "close_date"),
      issueDate(o, "allotment_date"),
      issueDate(o, "listing_date")
    };
  }

  private static final String[] FIELDS = {
    "Board",
    "Status",
    "Price band",
    "Shares per lot",
    "Minimum lots",
    "Minimum at cap",
    "Issue size",
    "Opens",
    "Closes",
    "Allotment",
    "Listing"
  };

  private void subscriptionDetail(JSONObject issue) {
    section("IPO subscription");
    JSONObject observation = desk.subscription(val(issue, "id"));
    if (observation == null) {
      note("Verified subscription figures are unavailable.");
      command("Open subscription tracker", () -> browse(SITE + "/ipo-subscriptions"));
      return;
    }
    LinearLayout table = card();
    line(table, "Overall", first(subscriptionTotal(observation), "Unavailable"));
    String[][] categories = {
      {"QIB", "qib_multiple"}, {"NII / HNI", "nii_multiple"},
      {"Retail / individual", "retail_multiple"}, {"Small HNI", "small_hni_multiple"},
      {"Big HNI", "big_hni_multiple"}
    };
    for (String[] category : categories) {
      line(table, category[0], first(subscriptionMultiple(observation, category[1]), "—"));
    }
    body(table, subscriptionTime(observation));
    command("Source · ipos.markets", () -> browse(val(observation, "source_url")));
    command("View subscription history", () -> browse(path(IPO, issue) + "#subscription-history"));
  }

  private void ipoDetail(JSONObject o) {
    LinearLayout table = card();
    String[] m = metrics(o);
    for (int i = 0; i < m.length; i++) line(table, FIELDS[i], first(m[i], "—"));
    for (String f : new String[] {"exchange", "registrar"}) line(table, pretty(f), val(o, f));
    line(table, "Fresh issue", amount(o, "fresh_issue_rupees"));
    line(table, "Offer for sale", amount(o, "offer_for_sale_rupees"));
    subscriptionDetail(o);
    section("Lot calculator");
    if (!m[5].isEmpty()) {
      LinearLayout calc = card();
      EditText input = field("Number of lots");
      input.setInputType(InputType.TYPE_CLASS_NUMBER);
      input.setContentDescription("Number of lots");
      input.setFilters(
          new android.text.InputFilter[] {new android.text.InputFilter.LengthFilter(8)});
      input.setText(lotEntry == null ? m[4] : lotEntry);
      calc.addView(input);
      TextView total = heading("", 19, accent);
      total.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
      total.setPadding(0, dp(10), 0, 0);
      calc.addView(total);
      Runnable compute =
          () -> {
            lotEntry = input.getText().toString();
            String result = cost(o, lotEntry);
            total.setText(
                result.isEmpty()
                    ? "Enter whole lots, minimum " + m[4]
                    : "At cap price   " + result);
          };
      watch(input, compute);
      compute.run();
      body(
          calc,
          "Lots × shares per lot × upper price. Check eligibility, bid limits and market hours in"
              + " the offer document.");
    } else note("A verified upper price, lot size and minimum lot count are needed.");
    block("Overview", o.opt("description"));
    block("Use of proceeds", o.opt("purpose"));
    block("Financials", o.opt("financials"));
    block("Risk factors", o.opt("risks"));
    note(
        "Missing terms are left blank. Review the latest official documents. IPO tracking does not"
            + " place an order.");
  }

  private void comparison() {
    if (compare.size() < 2) {
      note("Select two or three available issues.");
      return;
    }
    HorizontalScrollView horizontal = new HorizontalScrollView(this);
    LinearLayout table = column();
    horizontal.addView(table);
    content.addView(horizontal);
    for (int row = -1; row < FIELDS.length; row++) {
      LinearLayout r = row();
      r.setBaselineAligned(false);
      r.setBackgroundColor(row < 0 ? NAVY : row % 2 == 0 ? surface : bg);
      table.addView(r);
      for (int col = -1; col < compare.size(); col++) {
        JSONObject item = col < 0 ? null : desk.find(IPO, compare.get(col));
        String s =
            col < 0
                ? (row < 0 ? "Issue" : FIELDS[row])
                : (row < 0 ? title(IPO, item) : first(metrics(item)[row], "—"));
        TextView t = text(s, 14, row < 0 ? WHITE : col < 0 ? muted : ink, row < 0 || col < 0);
        t.setPadding(dp(10), dp(12), dp(8), dp(12));
        r.addView(t, dp(col < 0 ? 116 : 148), -2);
      }
    }
    note(
        "Swipe across to compare. Minimum amounts use the upper price. Missing verified terms are"
            + " shown as —.");
    command(
        "Clear comparison",
        () -> {
          compare.clear();
          goBack();
        });
  }

  private void library() {
    section("On this device");
    String[] names = {"", "Saved news", "Tracked IPOs", "Company watchlist", "Event reminders"};
    for (int i = NEWS; i <= EVENT; i++) {
      final int k = i;
      int count = 0;
      for (String key : prefs.getAll().keySet())
        if (key.startsWith("mark:" + i + ":") && prefs.getBoolean(key, false)) count++;
      command(
          names[i] + "   ·   " + count,
          () -> {
            navigate(k);
            filter = new String[] {"", "Saved", "Tracked", "Watching", "Reminders"}[k];
            show(0);
          });
    }
    note("Selections stay on this device. Coverage depends on the latest verified desk.");
    section("Your account");
    note(
        "Continue in your browser for secure email login, Google where enabled, MFA and account"
            + " management. Your web watchlist is separate.");
    command("Sign in or manage profile  ↗", () -> browse(SITE + "/profile"));
    command("Account watchlist  ↗", () -> browse(SITE + "/watchlist"));
    command("Account settings and deletion  ↗", () -> browse(SITE + "/account"));
    section("Notifications");
    preference("Breaking news", "breaking");
    preference("Tracked IPO deadlines", "deadlines");
    preference("Calendar reminders", "events");
    note(
        "Optional background checks run about hourly when connected. Alerts can be delayed. Verify"
            + " IPO deadlines independently.");
    section("Appearance");
    LinearLayout r = row();
    content.addView(r);
    for (String t : new String[] {"System", "Light", "Dark"})
      flex(
          r,
          pill(
              t,
              prefs.getString("theme", "System").equals(t),
              () -> {
                prefs.edit().putString("theme", t).apply();
                recreate();
              }));
    section("Privacy & information");
    note(
        "The app requests the public desk over HTTPS. It keeps a temporary copy in memory and"
            + " stores local selections and notification preferences privately. No advertising or"
            + " analytics SDK is active.");
    command("Privacy policy  ↗", () -> browse(SITE + "/policies/privacy"));
    command("Financial disclaimer  ↗", () -> browse(SITE + "/policies/disclaimer"));
    command(
        "Clear device selections and alerts",
        () ->
            new android.app.AlertDialog.Builder(this)
                .setTitle("Clear device data?")
                .setMessage(
                    "Removes saved links, tracking and alert preferences on this phone. Your web"
                        + " account stays unchanged.")
                .setNegativeButton("Cancel", null)
                .setPositiveButton(
                    "Clear",
                    (d, w) -> {
                      prefs.edit().clear().apply();
                      compare.clear();
                      Alerts.schedule(this);
                      recreate();
                    })
                .show());
  }

  private void preference(String name, String key) {
    CheckBox box = new CheckBox(this);
    box.setText(name);
    box.setTextColor(ink);
    box.setTextSize(15);
    box.setMinHeight(dp(48));
    box.setChecked(prefs.getBoolean(key, false));
    box.setOnCheckedChangeListener((v, b) -> alerts(b, key));
    content.addView(box);
  }

  private void alerts(boolean enabled, String key) {
    SharedPreferences.Editor ed = prefs.edit().putBoolean(key, enabled);
    if (enabled && key.equals("breaking")) ed.putLong("since", System.currentTimeMillis());
    ed.apply();
    if (enabled
        && Build.VERSION.SDK_INT >= 33
        && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
            != android.content.pm.PackageManager.PERMISSION_GRANTED)
      requestPermissions(new String[] {android.Manifest.permission.POST_NOTIFICATIONS}, 42);
    else Alerts.schedule(this);
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
    super.onRequestPermissionsResult(code, permissions, results);
    if (code == 42) {
      if (results.length == 0
          || results[0] != android.content.pm.PackageManager.PERMISSION_GRANTED) {
        prefs
            .edit()
            .putBoolean("breaking", false)
            .putBoolean("events", false)
            .putBoolean("deadlines", false)
            .apply();
        toast("Notifications are off. Enable them in Android settings.");
        render();
      }
      Alerts.schedule(this);
    }
  }
}
