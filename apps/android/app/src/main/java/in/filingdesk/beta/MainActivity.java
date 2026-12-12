package in.filingdesk.beta;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabsIntent;

public final class MainActivity extends Activity {
    private static final Uri SITE = Uri.parse("https://web-staging-0695b24d.up.railway.app/");
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            new CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(this, SITE);
        } catch (ActivityNotFoundException unavailable) {
            Toast.makeText(this, "Install a browser to open Filing Desk India.", Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
