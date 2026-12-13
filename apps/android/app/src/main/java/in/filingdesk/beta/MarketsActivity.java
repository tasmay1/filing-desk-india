package in.filingdesk.beta;

import android.os.Bundle;
import android.webkit.WebView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.view.View;

public final class MarketsActivity extends ReaderUI {
  private WebView markets;

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    if (!MarketWidgets.testBuild(this)) { finish(); return; }
    palette();
    LinearLayout root = column();
    root.setBackgroundColor(bg);
    root.setOnApplyWindowInsetsListener((v, insets) -> {
      v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
          insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
      return insets;
    });
    LinearLayout bar = row();
    bar.setBackgroundColor(NAVY);
    bar.addView(icon("Back", 7, WHITE, false, this::finish), dp(48), dp(48));
    TextView title = heading("Markets dashboard", 18, WHITE);
    flex(bar, title);
    bar.addView(icon("Refresh", 5, WHITE, false, () -> {
      if (markets != null) markets.loadUrl(MarketWidgets.url("markets"));
    }), dp(48), dp(48));
    root.addView(bar);
    markets = MarketWidgets.create(this, "markets");
    root.addView(markets, new LinearLayout.LayoutParams(-1, 0, 1));
    setContentView(root);
    root.requestApplyInsets();
  }

  @Override
  protected void onPause() {
    if (markets != null) markets.onPause();
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (markets != null) markets.onResume();
  }

  @Override
  protected void onDestroy() {
    if (markets != null) { MarketWidgets.dispose(markets); markets = null; }
    super.onDestroy();
  }
}
