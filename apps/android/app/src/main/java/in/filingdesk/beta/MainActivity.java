package in.filingdesk.beta;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.*;
import org.json.*;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private static final String SITE = "https://web-staging-0695b24d.up.railway.app";
    private static final String[] LABELS = {"News","IPOs","Filings","Calendar"};
    private static final String[] KEYS = {"news","ipos","filings","events"};
    private static final String[] ROUTES = {"/news","/ipos","/filings","/calendar"};
    private final ExecutorService network = Executors.newSingleThreadExecutor();
    private LinearLayout content,tabs,filters;
    private TextView status;
    private EditText search;
    private ScrollView scroll;
    private JSONObject desk;
    private boolean loading,failed;
    private int selected;
    private String ipoFilter="all";
    private int bg,surface,ink,muted,accent;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        boolean dark=(getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
        bg=Color.parseColor(dark?"#0B1523":"#EDF2F7");surface=Color.parseColor(dark?"#142337":"#FFFFFF");
        ink=Color.parseColor(dark?"#F1F5F9":"#102139");muted=Color.parseColor(dark?"#AABBCB":"#475569");
        accent=Color.parseColor(dark?"#5CE4BA":"#006E56");
        if(state!=null)selected=Math.max(0,Math.min(3,state.getInt("tab",0)));
        LinearLayout root=column();root.setBackgroundColor(bg);
        root.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
        LinearLayout header=column();header.setPadding(dp(18),dp(13),dp(18),dp(8));header.setBackgroundColor(0xFF0C2037);
        header.addView(text("FILING DESK INDIA",22,Color.WHITE,true));
        header.addView(text("Financial Markets. Simplified.",12,0xFFB9CCDD,false));
        LinearLayout controls=new LinearLayout(this);
        Button refresh=button("Refresh");refresh.setOnClickListener(v->load());
        Button website=button("Website");website.setOnClickListener(v->browse(SITE+ROUTES[selected]));
        controls.addView(refresh,new LinearLayout.LayoutParams(0,dp(48),1));controls.addView(website,new LinearLayout.LayoutParams(0,dp(48),1));header.addView(controls);root.addView(header);
        tabs=new LinearLayout(this);root.addView(tabs);
        search=new EditText(this);search.setSingleLine(true);search.setTextColor(ink);search.setHintTextColor(muted);search.setHint("Search this section");
        LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(-1,dp(52));sp.setMargins(dp(16),0,dp(16),0);root.addView(search,sp);
        search.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int st,int c,int a){}public void onTextChanged(CharSequence s,int st,int b,int c){render();}public void afterTextChanged(Editable e){}});
        HorizontalScrollView fs=new HorizontalScrollView(this);fs.setHorizontalScrollBarEnabled(false);filters=new LinearLayout(this);fs.addView(filters);root.addView(fs);
        status=text("",12,muted,false);status.setPadding(dp(16),dp(6),dp(16),dp(6));root.addView(status);
        scroll=new ScrollView(this);content=column();content.setPadding(dp(14),dp(6),dp(14),dp(18));scroll.addView(content);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        setContentView(root);root.requestApplyInsets();drawTabs();load();
    }
    @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);out.putInt("tab",selected);}
    @Override protected void onDestroy(){network.shutdownNow();super.onDestroy();}
    private int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private LinearLayout column(){LinearLayout v=new LinearLayout(this);v.setOrientation(LinearLayout.VERTICAL);return v;}
    private TextView text(String s,int size,int color,boolean bold){TextView v=new TextView(this);v.setText(s);v.setTextSize(size);v.setTextColor(color);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);v.setLineSpacing(dp(2),1f);return v;}
    private Button button(String s){Button b=new Button(this);b.setText(s);b.setAllCaps(false);return b;}
    private void drawTabs(){
        tabs.removeAllViews();filters.removeAllViews();
        for(int i=0;i<LABELS.length;i++){final int index=i;Button b=button(LABELS[i]);b.setTextColor(i==selected?accent:ink);b.setContentDescription(LABELS[i]+(i==selected?", selected":""));b.setOnClickListener(v->{selected=index;ipoFilter="all";search.setText("");drawTabs();render();scroll.scrollTo(0,0);});tabs.addView(b,new LinearLayout.LayoutParams(0,dp(52),1));}
        filters.setVisibility(selected==1?View.VISIBLE:View.GONE);
        if(selected==1)for(String value:new String[]{"all","open","upcoming","closed","allotment_awaited","listing_upcoming","listed"}){Button b=button(pretty(value));b.setTextColor(value.equals(ipoFilter)?accent:ink);b.setOnClickListener(v->{ipoFilter=value;drawTabs();render();scroll.scrollTo(0,0);});filters.addView(b);}
    }
    private void load(){
        if(loading)return;loading=true;failed=false;render();
        network.submit(()->{
            JSONObject result=null;HttpURLConnection conn=null;
            try{
                conn=(HttpURLConnection)new URL(SITE+"/api/v1/desk").openConnection();
                conn.setConnectTimeout(10000);conn.setReadTimeout(15000);conn.setInstanceFollowRedirects(false);conn.setRequestProperty("Accept","application/json");conn.setUseCaches(false);
                if(conn.getResponseCode()!=200)throw new IOException("HTTP response");
                try(InputStream input=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                    byte[] buf=new byte[8192];int n;while((n=input.read(buf))!=-1){if(out.size()+n>12000000)throw new IOException("Response limit");out.write(buf,0,n);}
                    JSONObject data=new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8));
                    if(!"available".equals(data.optString("state")))throw new IOException("Unavailable");
                    for(String key:KEYS)if(data.optJSONArray(key)==null)throw new IOException("Missing section");result=data;
                }
            }catch(Exception ignored){}finally{if(conn!=null)conn.disconnect();}
            final JSONObject received=result;runOnUiThread(()->{if(isFinishing()||isDestroyed())return;loading=false;failed=received==null;if(received!=null)desk=received;render();});
        });
    }
    private String val(JSONObject o,String k){if(o==null||o.isNull(k))return "";String s=o.optString(k,"");return "null".equals(s)?"":s;}
    private String pretty(String s){if(s.isEmpty())return "Not available";String p=s.replace('_',' ');return p.substring(0,1).toUpperCase(Locale.ROOT)+p.substring(1);}
    private String first(String... a){for(String s:a)if(s!=null&&!s.isEmpty())return s;return "";}
    private String date(String raw){
        if(raw.length()==10)return raw;
        for(String pattern:new String[]{"yyyy-MM-dd'T'HH:mm:ss.SSSXXX","yyyy-MM-dd'T'HH:mm:ssXXX"})try{
            SimpleDateFormat parser=new SimpleDateFormat(pattern,Locale.US);parser.setLenient(false);Date d=parser.parse(raw);
            SimpleDateFormat display=new SimpleDateFormat("dd MMM yyyy, HH:mm 'IST'",Locale.ENGLISH);display.setTimeZone(TimeZone.getTimeZone("Asia/Kolkata"));return display.format(d);
        }catch(Exception ignored){}
        return raw;
    }
    private void render(){
        if(content==null||status==null)return;content.removeAllViews();
        if(desk==null){status.setText(loading?"Loading public data…":"Connection unavailable");content.addView(text(loading?"Fetching Filing Desk India…":"Could not load data. Check your connection and tap Refresh.",16,ink,false));return;}
        status.setText(loading?"Refreshing…":failed?"Refresh failed · showing last loaded data":"Public source data · Tap Refresh to update");
        JSONArray records=desk.optJSONArray(KEYS[selected]);int count=0;String q=search.getText().toString().trim().toLowerCase(Locale.ROOT);
        for(int i=0;records!=null&&i<records.length();i++){
            JSONObject item=records.optJSONObject(i);if(item==null)continue;
            if(selected==1&&!ipoFilter.equals("all")&&!ipoFilter.equals(val(item,"status")))continue;
            String title=selected==1?val(item,"company_name"):first(val(item,"title"),val(item,"headline"),val(item,"company_name"));
            if(title.isEmpty())continue;
            String hay=(title+" "+val(item,"company_name")+" "+val(item,"category")+" "+val(item,"summary")).toLowerCase(Locale.ROOT);
            if(!q.isEmpty()&&!hay.contains(q))continue;
            if(count>=100){content.addView(text("Showing first 100 matches. Refine search or visit the website.",13,muted,false));break;}addCard(item,title);count++;
        }
        if(count==0)content.addView(text("No verified records match this view.",16,ink,false));
    }
    private void addCard(JSONObject item,String title){
        LinearLayout card=column();card.setPadding(dp(16),dp(14),dp(16),dp(10));
        GradientDrawable shape=new GradientDrawable();shape.setColor(surface);shape.setCornerRadius(dp(14));card.setBackground(shape);
        LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(-1,-2);cp.setMargins(0,0,0,dp(10));content.addView(card,cp);
        String tag=selected==1?pretty(val(item,"status")):pretty(first(val(item,"category"),val(item,"importance")));
        card.addView(text(tag,12,accent,true));TextView heading=text(title,18,ink,true);heading.setPadding(0,dp(5),0,dp(5));card.addView(heading);
        if(selected==1){
            String lo=val(item,"price_low"),hi=val(item,"price_high");line(card,"Price band",lo.isEmpty()||hi.isEmpty()?"":"₹"+lo+" – ₹"+hi);
            line(card,"Shares per lot",val(item,"lot_size"));line(card,"Minimum lots",val(item,"minimum_lots"));line(card,"Opens",date(val(item,"open_date")));line(card,"Closes",date(val(item,"close_date")));line(card,"Allotment",date(val(item,"allotment_date")));line(card,"Listing",date(val(item,"listing_date")));
        }else{
            String summary=first(val(item,"summary"),val(item,"description"));if(!summary.isEmpty()){TextView body=text(summary,14,ink,false);body.setMaxLines(6);card.addView(body);}
            line(card,selected==3?"Scheduled":"Published / announced",date(selected==0?val(item,"published_at"):selected==2?val(item,"announced_at"):val(item,"starts_at")));
        }
        JSONObject source=item.optJSONObject("source");String sourceName=first(val(source,"name"),"Source");String url=first(val(item,"source_url"),val(source,"homepage_url"));
        if(safeHttps(url)){TextView credit=text("Source: "+sourceName+" ↗",13,accent,true);credit.setPadding(0,dp(10),0,dp(10));credit.setOnClickListener(v->browse(url));card.addView(credit);}else if(!val(source,"name").isEmpty())card.addView(text("Source: "+sourceName,12,muted,false));
        String checked=date(val(item,"verified_at"));if(!checked.isEmpty())card.addView(text("Verified: "+checked,11,muted,false));
        String slug=val(item,"slug"),id=val(item,"id"),route=ROUTES[selected];
        if(selected==1&&!slug.isEmpty())route+="/"+Uri.encode(slug);else if(selected==2&&!id.isEmpty())route+="/"+Uri.encode(id);else if(selected==3&&!id.isEmpty())route+="?event="+Uri.encode(id);
        final String destination=SITE+route;Button open=button("View on Filing Desk");open.setOnClickListener(v->browse(destination));card.addView(open);
    }
    private void line(LinearLayout card,String label,String value){if(!value.isEmpty())card.addView(text(label+": "+value,14,ink,false));}
    private boolean safeHttps(String url){try{Uri u=Uri.parse(url);return "https".equalsIgnoreCase(u.getScheme())&&u.getHost()!=null&&u.getUserInfo()==null;}catch(Exception e){return false;}}
    private void browse(String url){if(!safeHttps(url))return;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(ActivityNotFoundException e){Toast.makeText(this,"No browser installed",Toast.LENGTH_SHORT).show();}}
}
