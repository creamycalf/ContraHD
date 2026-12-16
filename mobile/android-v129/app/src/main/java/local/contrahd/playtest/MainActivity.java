package local.contrahd.playtest;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private GameSound sound;
    private TextView startupStatus;
    private final Handler startupHandler = new Handler(Looper.getMainLooper());
    private final Runnable startupPoll = new Runnable() {
        @Override public void run() {
            if (web == null || isFinishing()) return;
            web.evaluateJavascript("JSON.stringify({ready:!!(window.mobileBoot&&window.mobileBoot.ready),text:(document.getElementById('boot-detail')||document.getElementById('loading')||{}).textContent||'正在加载游戏程序…'})", result -> {
                try {
                    String value = new org.json.JSONTokener(result).nextValue().toString();
                    org.json.JSONObject data = new org.json.JSONObject(value);
                    startupStatus.setText(data.optString("text", "正在加载游戏程序…"));
                    startupStatus.setVisibility(data.optBoolean("ready") ? View.GONE : View.VISIBLE);
                } catch (Exception ignored) { startupStatus.setText("正在加载游戏程序，请稍候…"); }
            });
            startupHandler.postDelayed(this, 750);
        }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams attrs = getWindow().getAttributes();
            attrs.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(attrs);
        }
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        sound = new GameSound(getAssets());
        web.addJavascriptInterface(sound,"Sound131");
        web.setBackgroundColor(Color.rgb(7, 11, 16));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBlockNetworkLoads(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR)
                    android.util.Log.e("ContraHD", message.message());
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost())) return empty(403);
                String path = uri.getPath();
                if (path == null || path.contains("..") || path.contains("\\")) return empty(403);
                if (path.endsWith("/")) path += "index.html";
                try {
                    return new WebResourceResponse(mime(path), "UTF-8", 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"), path.equals("/local-game.nes") ? openFileInput("game.nes") : getAssets().open("www" + path));
                } catch (IOException error) { return empty(404); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if ("https://github.com/creamycalf/ContraHD/issues".equals(request.getUrl().toString())) {
                    try { startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, request.getUrl())); }
                    catch (android.content.ActivityNotFoundException ignored) { }
                    return true;
                }
                return !HOST.equals(request.getUrl().getHost());
            }
        });
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setBackgroundColor(Color.rgb(7,11,16));
        startupStatus = new TextView(this);
        startupStatus.setText("v0.135 正在加载游戏程序…");
        startupStatus.setTextColor(Color.rgb(243,208,146));
        startupStatus.setTextSize(13);
        int padding = Math.round(8 * getResources().getDisplayMetrics().density);
        startupStatus.setPadding(padding,padding,padding,padding);
        layout.addView(startupStatus, new LinearLayout.LayoutParams(-1,-2));
        layout.addView(web, new LinearLayout.LayoutParams(-1,0,1));
        setContentView(layout);
        immersive();
        if (getFileStreamPath("game.nes").isFile()) launchGame();
        else chooseGame();
    }

    private void chooseGame() {
        new AlertDialog.Builder(this).setTitle("导入游戏文件")
            .setMessage("请选择自备的日版 .nes 文件。文件只保存在本机。")
            .setCancelable(false).setNegativeButton("退出",(d,w)->finish())
            .setPositiveButton("选择文件",(d,w)->startActivityForResult(
                new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(android.content.Intent.CATEGORY_OPENABLE).setType("*/*"),135)).show();
    }

    @Override protected void onActivityResult(int code,int result,android.content.Intent data) {
        super.onActivityResult(code,result,data);
        if(code!=135)return;
        if(result!=RESULT_OK || data==null || data.getData()==null){chooseGame();return;}
        new Thread(()->{
            try(java.io.InputStream in=getContentResolver().openInputStream(data.getData())){
                java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();
                byte[] buf=new byte[16384];
                for(int n;(n=in.read(buf))!=-1;){
                    if(out.size()+n>1048576)throw new IOException();
                    out.write(buf,0,n);
                }
                byte[] bytes=out.toByteArray();
                byte[] hash=java.security.MessageDigest.getInstance("SHA-1").digest(bytes);
                if(!new java.math.BigInteger(1,hash).toString(16).equals("376836361f404c815d404e1d5903d5d11f4eff0e"))throw new IOException();
                try(java.io.OutputStream dest=openFileOutput("import.tmp",MODE_PRIVATE)){dest.write(bytes);}
                if(!getFileStreamPath("import.tmp").renameTo(getFileStreamPath("game.nes")))throw new IOException();
                runOnUiThread(()->{if(!isDestroyed())launchGame();});
            }catch(Exception e){runOnUiThread(()->{
                if(isDestroyed())return;
                android.widget.Toast.makeText(this,"文件不匹配，请重新选择日版游戏文件",android.widget.Toast.LENGTH_LONG).show();
                chooseGame();
            });}
        }).start();
    }
    private void launchGame(){
        web.loadUrl("https://" + HOST + "/pc-app/index.html");
        startupHandler.post(startupPoll);
    }

    private static WebResourceResponse empty(int code) {
        return new WebResourceResponse("text/plain", "UTF-8", code, code == 404 ? "Not Found" : "Forbidden",
            Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".jpg")) return "image/jpeg"; if (path.endsWith(".mp3")) return "audio/mpeg"; if (path.endsWith(".ogg")) return "audio/ogg";
        if (path.endsWith(".m4a")) return "audio/mp4";
        if (path.endsWith(".gz")) return "application/gzip";
        if (path.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }
    @Override protected void onPause() {
        startupHandler.removeCallbacks(startupPoll);
        if (web != null) {
            web.evaluateJavascript("window.mobilePause && window.mobilePause()", null);
            web.onPause();
        }
        sound.pause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        sound.resume();
        if (web != null) { web.onResume(); startupHandler.removeCallbacks(startupPoll); startupHandler.post(startupPoll); }
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("Boolean(window.mobileBack && window.mobileBack())", value -> {
            if (!"true".equals(value)) new AlertDialog.Builder(this).setMessage("退出游戏？")
                .setNegativeButton("继续", null).setPositiveButton("退出", (dialog, which) -> finish()).show();
        });
    }
    @Override protected void onDestroy() {
        startupHandler.removeCallbacks(startupPoll);
        if (web != null) { web.stopLoading(); web.destroy(); web = null; }
        sound.close();
        super.onDestroy();
    }
}



