package cn.strawberrytown.dressparty;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.*;
import android.graphics.Color;
import android.webkit.*;
public final class Game extends Activity {
    private WebView game;
    private Updates updates;
    private static final String ENTRY="file:///android_asset/index.html";
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(
           View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|
           View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|
           View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }
    // Older WebViews do not reliably expose display cutouts as CSS safe-area insets.
    private void sendCutout(WindowInsets insets) {
        if (Build.VERSION.SDK_INT < 28 || insets == null) return;
        DisplayCutout cutout = insets.getDisplayCutout();
        String edges = cutout == null ? "0,0,0,0" :
                cutout.getSafeInsetTop()+","+cutout.getSafeInsetRight()+","+
                cutout.getSafeInsetBottom()+","+cutout.getSafeInsetLeft();
        game.evaluateJavascript("if(typeof screenInsets==='function') screenInsets("+edges+");", null);
    }
    @Override protected void onCreate(Bundle b){
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(params);
        }
        immersive();
        game=new WebView(this);
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            sendCutout(insets);
            return view.onApplyWindowInsets(insets);
        });
        game.setBackgroundColor(Color.rgb(255,240,224));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        WebSettings s=game.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setBlockNetworkLoads(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        updates=new Updates(this,game);
        game.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (Content.URL.equals(request.getUrl().toString())) return updates.script();
                if (ENTRY.equals(request.getUrl().toString())) return null;
                return new WebResourceResponse("text/plain","UTF-8",403,"Offline",null,null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request.isForMainFrame() && ENTRY.equals(view.getUrl())) {
                    String target=request.getUrl().toString();
                    if (request.hasGesture() && "strawberry://updates".equals(target)) updates.show();
                    else if ("strawberry://activate".equals(target)) updates.activate();
                }
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (ENTRY.equals(url)) { sendCutout(view.getRootWindowInsets()); updates.loaded(); }
            }
        });
        setContentView(game);
        game.loadUrl(ENTRY);
    }
    @Override protected void onPause(){
        game.evaluateJavascript("if (typeof stop==='function') stop();",null);
        updates.pause();game.onPause(); super.onPause();
    }
    @Override protected void onResume(){super.onResume();game.onResume();immersive();updates.resume();}
    @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
    @Override public void onBackPressed(){
        game.evaluateJavascript("(function(){if(!document.getElementById('stage'))return false;if(big.firstChild){if(big.querySelector('.closebtn')) actions.close();else home();return true}if(scene!=='home'){home();return true}return false})()",new ValueCallback<String>(){ public void onReceiveValue(String s){if(!"true".equals(s))moveTaskToBack(true);} });
    }
    @Override protected void onDestroy(){updates.close();game.destroy();super.onDestroy();}
}
