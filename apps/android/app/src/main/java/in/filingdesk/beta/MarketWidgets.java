package in.filingdesk.beta;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.net.Uri;
import android.view.ViewGroup;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** Read-only, website-hosted widgets for a controlled debug evaluation. */
final class MarketWidgets {
  private static final String PATH = "/app-markets";
  private MarketWidgets() {}

  static boolean testBuild(Activity activity) {
    return (activity.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
  }

  static String url(String view) {
    if (!"ticker".equals(view) && !"chart".equals(view) && !"heatmap".equals(view)
        && !"markets".equals(view)) throw new IllegalArgumentException("Unknown widget");
    return Desk.SITE + PATH + "?view=" + view;
  }

  static boolean allowed(Uri target, String exact) {
    return target != null && exact.equals(target.toString());
  }

  @SuppressLint("SetJavaScriptEnabled")
  static WebView create(Activity activity, String mode) {
    final String target = url(mode);
    WebView web = new WebView(activity);
    web.setContentDescription("TradingView " + mode);
    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    settings.setJavaScriptCanOpenWindowsAutomatically(false);
    settings.setSupportMultipleWindows(false);
    settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri next = request.getUrl();
        if (!request.isForMainFrame()) {
          String scheme = next.getScheme();
          return !"https".equalsIgnoreCase(scheme) && !"about".equalsIgnoreCase(scheme);
        }
        if (allowed(next, target)) return false;
        // Provider attribution links may open the browser, but never navigate the embedded page.
        String host = next.getHost();
        if (request.hasGesture() && "https".equalsIgnoreCase(next.getScheme())
            && host != null && (host.equals("tradingview.com") || host.endsWith(".tradingview.com"))) {
          try { activity.startActivity(new Intent(Intent.ACTION_VIEW, next)); }
          catch (Exception ignored) { Toast.makeText(activity, "No browser installed", Toast.LENGTH_SHORT).show(); }
        }
        return true;
      }

      private void unavailable(WebView view) {
        view.loadDataWithBaseURL(null, "<html><body><p>Market widgets unavailable. Refresh the desk to retry.</p></body></html>", "text/html", "UTF-8", null);
      }

      @Override
      public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
        if (request.isForMainFrame()) unavailable(view);
      }

      @Override
      public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
        if (request.isForMainFrame()) unavailable(view);
      }
    });
    web.loadUrl(target);
    return web;
  }

  static void dispose(WebView web) {
    web.stopLoading();
    if (web.getParent() instanceof ViewGroup) ((ViewGroup) web.getParent()).removeView(web);
    web.destroy();
  }
}
