package in.filingdesk.beta;

import static in.filingdesk.beta.Desk.*;

import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.Build;
import android.text.*;
import android.view.*;
import android.widget.*;

abstract class ReaderUI extends Activity {
  int bg, surface, ink, muted, accent, wash, border;
  static final int NAVY = 0xFF101820, MINT = 0xFF00E676, WHITE = Color.WHITE;
  SharedPreferences prefs;
  boolean dark;
  LinearLayout content;

  void palette() {
    prefs = getSharedPreferences("device", MODE_PRIVATE);
    String mode = prefs.getString("theme", "System");
    dark =
        mode.equals("Dark")
            || (mode.equals("System")
                && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES);
    bg = dark ? 0xff080D12 : 0xffF3F6F8;
    surface = dark ? 0xff141E27 : WHITE;
    ink = dark ? 0xffF5F7FA : 0xff101820;
    muted = dark ? 0xffAABAC9 : 0xff46586A;
    accent = dark ? MINT : 0xff007247;
    wash = dark ? 0xff12362E : 0xffE6F4EE;
    border = dark ? 0xff26343F : 0xffDCE4EA;
  }

  int dp(float n) {
    return Math.round(n * getResources().getDisplayMetrics().density);
  }

  LinearLayout column() {
    LinearLayout v = new LinearLayout(this);
    v.setOrientation(LinearLayout.VERTICAL);
    return v;
  }

  LinearLayout row() {
    LinearLayout v = new LinearLayout(this);
    v.setGravity(Gravity.CENTER_VERTICAL);
    return v;
  }

  void flex(LinearLayout parent, View v) {
    parent.addView(v, new LinearLayout.LayoutParams(0, -2, 1));
  }

  TextView text(String s, int size, int color, boolean bold) {
    TextView v = new TextView(this);
    v.setText(s);
    v.setTextSize(size);
    v.setTextColor(color);
    v.setTypeface(Typeface.create(bold ? "sans-serif-medium" : "sans-serif", Typeface.NORMAL));
    v.setLineSpacing(dp(2), 1f);
    return v;
  }

  TextView heading(String s, int size, int color) {
    TextView t = text(s, size, color, true);
    t.setLetterSpacing(-0.018f);
    if (Build.VERSION.SDK_INT >= 28) t.setAccessibilityHeading(true);
    return t;
  }

  TextView headline(String title, int size, int color) {
    TextView t = heading(title, size, color);
    t.setTypeface(Typeface.SERIF, Typeface.BOLD);
    t.setLineSpacing(dp(3), 1f);
    return t;
  }

  GradientDrawable box(int fill, int radius, int stroke) {
    GradientDrawable shape = new GradientDrawable();
    shape.setColor(fill);
    shape.setCornerRadius(dp(radius));
    if (stroke != 0) shape.setStroke(dp(1), stroke);
    return shape;
  }

  void click(View view, Runnable task) {
    view.setFocusable(true);
    view.setOnClickListener(v -> task.run());
    view.setForeground(
        new RippleDrawable(
            android.content.res.ColorStateList.valueOf(0x3342AD9A), null, box(WHITE, 12, 0)));
  }

  TextView action(String label, Runnable task) {
    Button b = new Button(this);
    b.setText(label);
    b.setTextSize(14);
    b.setTextColor(accent);
    b.setAllCaps(false);
    b.setStateListAnimator(null);
    b.setMinWidth(dp(48));
    b.setMinimumWidth(dp(48));
    b.setMinHeight(dp(48));
    b.setMinimumHeight(dp(48));
    b.setBackground(box(0, 12, 0));
    b.setPadding(dp(12), dp(6), dp(12), dp(6));
    click(b, task);
    return b;
  }

  TextView pill(String s, boolean active, Runnable task) {
    TextView v = action(s, task);
    v.setSelected(active);
    v.setTextColor(active ? accent : muted);
    v.setBackground(
        new InsetDrawable(
            box(active ? wash : surface, 12, active ? 0 : border), dp(3), dp(5), dp(3), dp(5)));
    v.setPadding(dp(16), dp(6), dp(16), dp(6));
    return v;
  }

  void command(String s, Runnable task) {
    TextView b = action(s, task);
    b.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
    b.setBackground(new InsetDrawable(box(surface, 12, border), 0, dp(2), 0, dp(2)));
    b.setPadding(dp(16), dp(10), dp(16), dp(10));
    content.addView(b);
  }

  LinearLayout card() {
    LinearLayout c = column();
    c.setPadding(dp(16), dp(13), dp(16), dp(12));
    c.setBackground(box(surface, 11, border));
    LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
    p.setMargins(0, 0, 0, dp(11));
    content.addView(c, p);
    return c;
  }

  void section(String s) {
    TextView t = heading(s, 19, ink);
    t.setPadding(0, dp(13), 0, dp(10));
    content.addView(t);
  }

  void note(String s) {
    TextView t = text(s, 14, muted, false);
    t.setPadding(0, dp(8), 0, dp(12));
    content.addView(t);
  }

  void body(LinearLayout c, String s) {
    if (s.isEmpty()) return;
    TextView t = text(s, 16, ink, false);
    t.setLineSpacing(dp(5), 1f);
    t.setPadding(0, dp(9), 0, dp(10));
    c.addView(t);
  }

  void line(LinearLayout c, String name, String value) {
    if (value.isEmpty()) return;
    LinearLayout r = row();
    r.setPadding(0, dp(6), 0, dp(6));
    flex(r, text(name, 14, muted, false));
    TextView t = text(value, 15, ink, true);
    t.setFontFeatureSettings("tnum");
    t.setGravity(Gravity.END);
    flex(r, t);
    c.addView(r);
  }

  EditText field(String hint) {
    EditText e = new EditText(this);
    e.setSingleLine(true);
    e.setTextSize(15);
    e.setTextColor(ink);
    e.setHintTextColor(muted);
    e.setHint(hint);
    e.setBackground(box(surface, 12, border));
    e.setMinHeight(dp(48));
    e.setPadding(dp(14), dp(7), dp(14), dp(7));
    return e;
  }

  void watch(EditText e, Runnable changed) {
    e.addTextChangedListener(
        new TextWatcher() {
          public void beforeTextChanged(CharSequence s, int st, int c, int a) {}

          public void onTextChanged(CharSequence s, int st, int b, int c) {}

          public void afterTextChanged(Editable s) {
            changed.run();
          }
        });
  }

  void toast(String s) {
    Toast.makeText(this, s, Toast.LENGTH_SHORT).show();
  }

  void browse(String url) {
    if (!safeHttps(url)) {
      toast("Link unavailable");
      return;
    }
    try {
      startActivity(
          new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE));
    } catch (ActivityNotFoundException e) {
      toast("No browser installed");
    }
  }

  void link(LinearLayout c, String name, String url) {
    if (safeHttps(url)) {
      TextView t = action(name + "  ↗", () -> browse(url));
      t.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
      c.addView(t);
    }
  }

  void share(String title, String url) {
    Intent share =
        new Intent(Intent.ACTION_SEND)
            .setType("text/plain")
            .putExtra(Intent.EXTRA_TEXT, title + "\n" + url);
    startActivity(Intent.createChooser(share, "Share from Filing Desk India"));
  }

  TextView icon(String label, int index, int color, boolean tab, Runnable task) {
    TextView b = action(tab ? label : "", task);
    b.setContentDescription(label);
    b.setPadding(0, dp(7), 0, dp(6));
    b.setTextSize(11);
    b.setTextColor(color);
    b.setCompoundDrawablePadding(dp(3));
    Drawable d =
        getDrawable(
                new int[] {
                      R.drawable.home,
                      R.drawable.news,
                      R.drawable.ipo,
                      R.drawable.filing,
                      R.drawable.event,
                      R.drawable.refresh,
                      R.drawable.profile,
                      R.drawable.back
                    }
                    [index])
            .mutate();
    d.setTint(color);
    d.setBounds(0, 0, dp(22), dp(22));
    b.setCompoundDrawables(null, d, null, null);
    return b;
  }
}
