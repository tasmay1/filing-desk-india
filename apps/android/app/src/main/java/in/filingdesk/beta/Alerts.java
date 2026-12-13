package in.filingdesk.beta;

import static in.filingdesk.beta.Desk.*;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.os.*;
import java.util.concurrent.*;
import org.json.JSONObject;

/** Opt-in local reminders only. No push tokens, trackers or collection server. */
public final class Alerts extends JobService {
  private static final int JOB = 9317;
  private static final long HOUR = 3600000L;
  private final ExecutorService io = Executors.newSingleThreadExecutor();
  private volatile Future<?> work;

  private static SharedPreferences settings(Context c) {
    return c.getSharedPreferences("device", MODE_PRIVATE);
  }

  static void schedule(Context c) {
    SharedPreferences p = settings(c);
    JobScheduler jobs = c.getSystemService(JobScheduler.class);
    if (!p.getBoolean("breaking", false)
        && !p.getBoolean("events", false)
        && !p.getBoolean("deadlines", false)) {
      jobs.cancel(JOB);
      c.getSystemService(NotificationManager.class).cancelAll();
      return;
    }
    if (jobs.getPendingJob(JOB) == null)
      jobs.schedule(
          new JobInfo.Builder(JOB, new ComponentName(c, Alerts.class))
              .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
              .setPeriodic(HOUR)
              .setPersisted(true)
              .build());
  }

  @Override
  public boolean onStartJob(JobParameters params) {
    work =
        io.submit(
            () -> {
              try {
                NotificationManager nm = getSystemService(NotificationManager.class);
                if (!nm.areNotificationsEnabled()) return;
                Desk d = fetch(false);
                long now = System.currentTimeMillis();
                SharedPreferences p = settings(this);
                int sent = 0;
                for (JSONObject o : d.list(NEWS)) {
                  long at = instant(val(o, "published_at"));
                  if (p.getBoolean("breaking", false)
                      && o.optBoolean("is_breaking")
                      && at > p.getLong("since", now)
                      && at <= now
                      && now - at < 12 * HOUR) {
                    if (send(nm, p, "breaking", NEWS, o, "Breaking news", at)) sent++;
                  }
                  if (sent >= 3) break;
                }
                for (JSONObject e : d.list(EVENT)) {
                  if (sent >= 5) break;
                  String id = val(e, "id");
                  boolean due =
                      p.getBoolean("deadlines", false)
                          && id.endsWith("-close_date")
                          && "ipo".equals(val(e, "category"))
                          && p.getBoolean(
                              "mark:" + IPO + ":" + id.substring(0, id.length() - 11), false);
                  boolean saved =
                      p.getBoolean("events", false)
                          && p.getBoolean(MainActivity.key(EVENT, e), false);
                  long at = instant(val(e, "starts_at"));
                  if ((saved || due)
                      && at > now
                      && at - now <= 24 * HOUR
                      && send(
                          nm,
                          p,
                          due ? "deadlines" : "events",
                          EVENT,
                          e,
                          due ? "IPO closing date" : "Calendar reminder",
                          at)) sent++;
                }
                for (String k : p.getAll().keySet())
                  if (k.startsWith("sent:") && p.getLong(k, 0) < now - 7 * 24 * HOUR)
                    p.edit().remove(k).apply();
              } catch (Exception ignored) {
                /* retry on the next scheduled check */
              } finally {
                if (!Thread.currentThread().isInterrupted()) jobFinished(params, false);
              }
            });
    return true;
  }

  private boolean send(
      NotificationManager nm,
      SharedPreferences prefs,
      String channel,
      int k,
      JSONObject item,
      String heading,
      long at) {
    String key = "sent:" + k + ":" + val(item, "id") + ":" + at;
    if (Thread.currentThread().isInterrupted()
        || prefs.contains(key)
        || !prefs.getBoolean(channel, false)) return false;
    if (Build.VERSION.SDK_INT >= 33
        && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
            != android.content.pm.PackageManager.PERMISSION_GRANTED) return false;
    Notification.Builder builder;
    if (Build.VERSION.SDK_INT >= 26) {
      nm.createNotificationChannel(
          new NotificationChannel(channel, heading, NotificationManager.IMPORTANCE_DEFAULT));
      builder = new Notification.Builder(this, channel);
    } else builder = new Notification.Builder(this);
    Intent intent = new Intent(this, MainActivity.class).setAction(k == EVENT ? "alerts" : "news");
    PendingIntent tap =
        PendingIntent.getActivity(
            this, k, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    String message = title(k, item) + " · " + when(k, item) + " · " + source(item);
    nm.notify(
        key,
        JOB,
        builder
            .setSmallIcon(R.drawable.desk_mark)
            .setContentTitle(heading)
            .setContentText(message)
            .setStyle(new Notification.BigTextStyle().bigText(message))
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .setAutoCancel(true)
            .setContentIntent(tap)
            .build());
    prefs.edit().putLong(key, at).apply();
    return true;
  }

  @Override
  public boolean onStopJob(JobParameters params) {
    if (work != null) work.cancel(true);
    return false;
  }

  @Override
  public void onDestroy() {
    io.shutdownNow();
    super.onDestroy();
  }
}
