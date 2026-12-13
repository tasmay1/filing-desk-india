package in.filingdesk.beta;

import android.view.*;
import android.widget.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.nativead.*;

/** Debug-only sandbox. Only Google's published demo units. */
final class AdSlots {
  private static final String DEMO = "ca-app-pub-3940256099942544/";

  static void place(ReaderUI r, boolean banner) {
    LinearLayout box = r.card();
    box.addView(r.text("Advertisement · Test", 12, r.muted, true));
    if (banner) {
      AdView ad = new AdView(r);
      ad.setAdUnitId(DEMO + "6300978111");
      int width =
          Math.max(
              1,
              (int)
                      (r.getResources().getDisplayMetrics().widthPixels
                          / r.getResources().getDisplayMetrics().density)
                  - 64);
      ad.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(r, width));
      box.addView(ad);
      destroyOnDetach(box, ad::destroy);
      ad.loadAd(new AdRequest.Builder().build());
      return;
    }
    new AdLoader.Builder(r, DEMO + "2247696110")
        .forNativeAd(
            ad -> {
              if (!box.isAttachedToWindow() || r.isFinishing()) {
                ad.destroy();
                return;
              }
              NativeAdView view = new NativeAdView(r);
              LinearLayout body = r.column();
              view.addView(body);
              TextView title = r.text(ad.getHeadline(), 16, r.ink, true);
              title.setPadding(0, r.dp(24), 0, r.dp(6));
              body.addView(title);
              view.setHeadlineView(title);
              MediaView media = new MediaView(r);
              body.addView(media, -1, r.dp(160));
              view.setMediaView(media);
              if (ad.getBody() != null) {
                TextView t = r.text(ad.getBody(), 14, r.muted, false);
                body.addView(t);
                view.setBodyView(t);
              }
              if (ad.getIcon() != null) {
                ImageView icon = new ImageView(r);
                icon.setImageDrawable(ad.getIcon().getDrawable());
                body.addView(icon, r.dp(48), r.dp(48));
                view.setIconView(icon);
              }
              if (ad.getCallToAction() != null) {
                Button cta = new Button(r);
                cta.setText(ad.getCallToAction());
                body.addView(cta);
                view.setCallToActionView(cta);
              }
              view.setNativeAd(ad);
              box.addView(view);
              destroyOnDetach(
                  box,
                  () -> {
                    view.destroy();
                    ad.destroy();
                  });
            })
        .build()
        .loadAd(new AdRequest.Builder().build());
  }

  private static void destroyOnDetach(View box, Runnable cleanup) {
    box.addOnAttachStateChangeListener(
        new View.OnAttachStateChangeListener() {
          public void onViewAttachedToWindow(View v) {}

          public void onViewDetachedFromWindow(View v) {
            v.removeOnAttachStateChangeListener(this);
            cleanup.run();
          }
        });
  }
}
