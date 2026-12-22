package com.atillapoyraz.lexirill;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.widget.FrameLayout;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;
import com.google.mlkit.nl.translate.*;
import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.*;

public class MainActivity extends Activity {
    WebView web;
    TextToSpeech voice;
    boolean speakingReady,loaded;
    ValueCallback<Uri[]> chooser;
    String exporting,language;
    Translator translator;
    int exportId;
    static final String HOME="https://appassets.androidplatform.net/assets/index.html";
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        // Keep the entire browser viewport, including fixed controls, inside the safe area.
        FrameLayout viewport = new FrameLayout(this);
        viewport.setBackgroundColor(0xFFF5F6F2);
        web = new WebView(this);
        viewport.addView(web, FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            if (Build.VERSION.SDK_INT < 35) {
                getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT);
                getWindow().setNavigationBarColor(android.graphics.Color.TRANSPARENT);
            }
            viewport.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets safe = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        // On Android 8–10 the default window layout already fits the system bars.
        setContentView(viewport);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (controller != null) controller.setSystemBarsAppearance(lightBars, lightBars);
            viewport.requestApplyInsets();
        }
        voice=new TextToSpeech(this,status->{if(status==TextToSpeech.SUCCESS){
            speakingReady=voice.setLanguage(Locale.UK)>=0||voice.setLanguage(Locale.US)>=0;
            voice.setSpeechRate(.86f);
        }});
        WebSettings s=web.getSettings();
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){return loader.shouldInterceptRequest(req.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return !HOME.equals(req.getUrl().toString());}
            @Override public void onPageFinished(WebView v,String url){loaded=HOME.equals(url);open();}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(chooser!=null)chooser.onReceiveValue(null);
                chooser=cb;startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE),10);return true;
            }
            @Override public boolean onJsConfirm(WebView w,String url,String msg,JsResult result){
                new android.app.AlertDialog.Builder(MainActivity.this).setMessage(msg).setPositiveButton("OK",(a,b)->result.confirm()).setNegativeButton("Cancel",(a,b)->result.cancel()).setOnCancelListener(a->result.cancel()).show();return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"LoopAndroid");web.loadUrl(HOME);
    }
    @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);open();}
    void open(){
        String id=getIntent().getStringExtra("word");
        if(loaded&&id!=null&&id.matches("[a-fA-F0-9-]{36}")){
            web.evaluateJavascript("window.openWord("+JSONObject.quote(id)+")",null);
            getIntent().removeExtra("word");
        }
    }
    void reply(int id,Object value,String error){
        JSONArray args=new JSONArray().put(id).put(value).put(error);
        web.post(()->web.evaluateJavascript("window.loopResult(..."+args+")",null));
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(req==10&&chooser!=null){chooser.onReceiveValue(uri==null?null:new Uri[]{uri});chooser=null;}
        if(req==11&&exporting!=null){
            try{if(uri!=null)try(OutputStream out=getContentResolver().openOutputStream(uri)){out.write(exporting.getBytes(StandardCharsets.UTF_8));}
                reply(exportId,true,"");
            }catch(Exception e){reply(exportId,false,"Export failed");}
            exporting=null;
        }
    }
    void write(String file,String data)throws IOException{
        Path tmp=getFileStreamPath(file+".tmp").toPath();
        Files.write(tmp,data.getBytes(StandardCharsets.UTF_8));
        Files.move(tmp,getFileStreamPath(file).toPath(),StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);
    }
    final class Bridge {
        @JavascriptInterface public void postMessage(String raw){
            try{
                JSONObject m=new JSONObject(raw);int id=m.getInt("id");
                try{
                    switch(m.getString("op")){
                    case "load":
                        File f=getFileStreamPath("vocabulary.json");
                        reply(id,f.exists()?new String(Files.readAllBytes(f.toPath()),StandardCharsets.UTF_8):"","");break;
                    case "save":
                        write("vocabulary.json",m.getString("data"));write("widgets.json",m.getString("widgets"));
                        WordWidget.update(MainActivity.this);reply(id,true,"");break;
                    case "languages":reply(id,new JSONArray(TranslateLanguage.getAllLanguages()),"");break;
                    case "translate":
                        String code=TranslateLanguage.fromLanguageTag(m.getString("target")),text=m.getString("text");
                        if(code==null)throw new IOException("Unsupported language");
                        runOnUiThread(()->{
                            if(!code.equals(language)){
                                if(translator!=null)translator.close();
                                translator=Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(TranslateLanguage.ENGLISH).setTargetLanguage(code).build());
                                language=code;
                            }
                            Translator t=translator;
                            t.downloadModelIfNeeded().onSuccessTask(v->t.translate(text)).addOnSuccessListener(v->reply(id,v,"")).addOnFailureListener(e->reply(id,false,"Could not translate. Check model download and connectivity."));
                        });break;
                    case "speak":
                        boolean ok=speakingReady&&voice.speak(m.getString("text"),TextToSpeech.QUEUE_FLUSH,null,"word")==TextToSpeech.SUCCESS;
                        reply(id,ok,ok?"":"Check your English text-to-speech voice.");break;
                    case "export":
                        exporting=m.getString("data");exportId=id;
                        runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Lexirill.json"),11));break;
                    default:reply(id,false,"Unsupported action");
                    }
                }catch(Exception e){reply(id,false,e.toString());}
            }catch(JSONException ignored){}
        }
    }
    @Override public void onBackPressed(){web.evaluateJavascript("window.goBack()",v->{if(!"true".equals(v))finish();});}
    @Override protected void onDestroy(){
        if(translator!=null)translator.close();if(voice!=null)voice.shutdown();web.destroy();super.onDestroy();
    }
}
