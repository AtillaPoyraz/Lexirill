package com.atillapoyraz.lexirill;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import org.json.*;
import java.nio.file.Files;
import java.util.TimeZone;

public class WordWidget extends AppWidgetProvider {
    static PendingIntent alarm(Context c){
        return PendingIntent.getBroadcast(c,45,new Intent(c,WordWidget.class).setAction("loop.tick"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    @Override public void onReceive(Context c,Intent i){
        if("loop.tick".equals(i.getAction())) update(c);else super.onReceive(c,i);
    }
    @Override public void onDisabled(Context c){c.getSystemService(AlarmManager.class).cancel(alarm(c));}
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){ update(c); }
    static void update(Context c){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        int[] ids=m.getAppWidgetIds(new ComponentName(c,WordWidget.class));
        if(ids.length==0)return;
        RemoteViews view=new RemoteViews(c.getPackageName(),R.layout.widget);
        Intent launch=new Intent(c,MainActivity.class);
        try {
            JSONObject data=new JSONObject(new String(Files.readAllBytes(c.getFileStreamPath("widgets.json").toPath()),java.nio.charset.StandardCharsets.UTF_8));
            long now=System.currentTimeMillis(),local=now+TimeZone.getDefault().getOffset(now),step=data.getLong("minutes")*60000L,index=local/step;
            JSONArray groups=data.getJSONArray("pools");
            if(groups.length()>0){
                JSONArray list=groups.getJSONArray((int)(index%groups.length()));
                JSONObject w=list.getJSONObject((int)((index/groups.length())%list.length()));
                String term=w.getString("term"), direct=w.optString("directTranslation", "");
                view.setTextViewText(R.id.term,direct.isEmpty() || direct.equals(term) ? term : term+" · "+direct);
                view.setTextViewText(R.id.definition,w.getString("definition"));
                view.setTextViewText(R.id.example,(w.optBoolean("google")?"Translated by Google · ":"")+w.optString("example"));
                launch.putExtra("word",w.getString("id"));
            }
            c.getSystemService(AlarmManager.class).set(AlarmManager.RTC,now+step-local%step,alarm(c));
        }catch(Exception ignored){view.setTextViewText(R.id.definition,"Open Lexirill to refresh");}
        view.setOnClickPendingIntent(R.id.card,PendingIntent.getActivity(c,1,launch,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(ids,view);
    }
}
