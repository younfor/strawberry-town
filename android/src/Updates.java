package cn.strawberrytown.dressparty;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.WebView;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** Compatible signed game content refreshes on unmetered Wi-Fi. Native installs always need a parent. */
final class Updates {
    static final String ROOT = "https://github.com/younfor/strawberry-town/releases/";
    static final String BACKUP = "https://raw.githubusercontent.com/younfor/strawberry-town/downloads/";
    static final int MAX_BYTES = 100 * 1024 * 1024;
    private final Activity activity;
    private final WebView web;
    private final SharedPreferences prefs;
    private final PackageInfo installed;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile boolean closed;
    private volatile boolean interactive;
    private boolean checking, returning, downloading, inFront;
    private long lastTry;
    private Release available;
    private volatile Release active;
    private final Content content;
    private boolean ready, reloading;
    private long lastAuto;
    private long currentCode(){return active==null?version(installed):active.code;}
    private String currentName(){return active==null?installed.versionName:active.name;}
    private ProgressDialog progress;

    static final class Release {
        final long code, bytes;
        final String name, sha, json;
        Release(String text) throws Exception {
            JSONObject v = new JSONObject(text);
            name = v.getString("versionName");
            code = v.getLong("versionCode");
            bytes = v.getLong("size");
            sha = v.getString("sha256");
            if (!name.matches("[0-9]{1,6}([.][0-9]{1,6}){1,2}") || code < 1 ||
                bytes < 1 || bytes > MAX_BYTES || !sha.matches("[a-f0-9]{64}"))
                throw new IOException("Invalid release metadata");
            json = text;
        }
    }

    private static int flags() {
        return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
    }
    private static long version(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }
    private static Signature[] signers(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.signingInfo.getApkContentsSigners() : info.signatures;
    }
    Updates(Activity owner, WebView view) {
        activity = owner;
        web = view;
        content = new Content(owner);
        prefs = owner.getSharedPreferences("release", 0);
        try {
            installed = owner.getPackageManager().getPackageInfo(owner.getPackageName(), flags());
        } catch (PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); }
        try {
            Release cached = new Release(prefs.getString("manifest",""));
            if (cached.code > version(installed)) available = cached;
        } catch (Exception ignored) { }
        if (available == null) new File(owner.getCacheDir(), UpdateFile.NAME).delete();
    }

    // Runs off the UI thread for the only allowed script URL. Revalidate before
    // reading, including on offline launches. The installed game is the fallback.
    WebResourceResponse script() {
        InputStream source=null;
        active=null;
        if(content.archive.exists()) {
            try {
                Release r=new Release(prefs.getString("content",""));
                if (r.code>version(installed) && valid(content.archive,r) && content.compatible(content.archive)) {
                    source=content.open();
                    active=r;
                }
            } catch(Exception ignored) { }
            if(source==null) discard();
        }
        if(source==null) {
            try { source=activity.getAssets().open(Content.SCRIPT); }
            catch(IOException e) { return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null); }
        }
        WebResourceResponse response=new WebResourceResponse("application/javascript","UTF-8",source);
        response.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control","no-store"));
        return response;
    }
    private void discard(){
        content.archive.delete();
        prefs.edit().remove("content").apply();
        active=null;
    }
    void loaded() {
        web.evaluateJavascript("typeof androidVersion==='function' && !!document.querySelector('#stage .board')", ok -> {
            if(closed)return;
            if (!"true".equals(ok) && active!=null) {
                prefs.edit().putLong("failed",active.code).apply();
                discard();
                web.reload();
                return;
            }
            boolean changed=reloading;
            ready=false;reloading=false;
            if (available!=null && available.code<=currentCode()) available=null;
            render();
            if(changed && active!=null)web.evaluateJavascript("note('游戏已自动更新到 "+active.name+"')",null);
            pageLoaded=true;
            if(inFront)refresh();
        });
    }
    void activate() {
        if(!ready || closed || reloading || !inFront)return;
        reloading=true;
        web.reload();
    }
    private boolean preview() {return activity.getPackageName().endsWith(".preview");}
    void render() {
        if (!closed && !preview()) web.evaluateJavascript("if(typeof androidVersion==='function')androidVersion(" +
            JSONObject.quote(currentName()) + "," +
            JSONObject.quote(available == null ? "" : available.name) + ","+ready+")", null);
    }
    private void autoDownload() {
        if(closed || checking || downloading || ready || !inFront || available==null ||
            available.code<=currentCode() || System.currentTimeMillis()-lastAuto<60000 ||
            prefs.getLong("failed",0)==available.code || prefs.getLong("native",0)==available.code ||
            !content.wifi())return;
        lastAuto=System.currentTimeMillis();
        download(available,false);
    }
    void pause() { inFront=false; }
    void resume() {
        inFront=true;
        if (returning) {
            returning = false;
            if (activity.getPackageManager().canRequestPackageInstalls() && available != null) install(available);
            else message("暂未安装","进度已保留。可以稍后在家长页重新打开更新。");
            return;
        }
        if(ready){render();return;}
        if (!pageLoaded) return;
        refresh();
    }
    private boolean pageLoaded;
    private void refresh(){
        if(preview())return;
        long now = System.currentTimeMillis();
        long last = prefs.getLong("checked",0);
        if ((now < last || now - last > 6*3600000L) && now - lastTry > 60000L) check(false);
        else autoDownload();
    }
    void show() {
        if (closed || preview()) return;
        if (ready){message("内容已准备好","关掉家长中心，回到小镇就会自动更新。");return;}
        if (downloading){message("正在更新游戏","可以继续玩。内容准备好后，回到小镇会自动更新。");return;}
        if (available != null) offer(available);
        else check(true);
    }
    private void message(String title,String text) {
        if (!closed && !activity.isFinishing()) new AlertDialog.Builder(activity)
            .setTitle(title).setMessage(text).setPositiveButton("知道了",null).show();
    }
    private void offer(final Release release) {
        String text = String.format(Locale.CHINA,
            "当前版本 %s，新版本 %s（%.1f MB）。\n\n下载后自动校验。游戏内容回到首页即可更新。如需升级安卓程序，会请家长确认安装。",
            currentName(),release.name,release.bytes/1048576.0);
        new AlertDialog.Builder(activity).setTitle("有新版本").setMessage(text)
            .setNegativeButton("稍后",null).setPositiveButton("下载更新",(dialog,which) -> download(release,true)).show();
    }
    private void startProgress(String label, boolean bar) {
        progress = new ProgressDialog(activity);
        progress.setMessage(label);
        if (bar) { progress.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL); progress.setMax(100); }
        progress.setIndeterminate(!bar);
        progress.setCancelable(false);
        progress.setButton(-2,"稍后",(dialog,which) -> {interactive=false;progress=null;});
        progress.show();
    }
    private void hideProgress() {
        if (progress!=null) progress.dismiss();
        progress=null;
    }
    private void check(boolean manual) {
        if (closed || downloading) return;
        if (manual) { interactive=true;startProgress("正在检查更新…",false); }
        if (checking) return;
        checking=true;
        lastTry=System.currentTimeMillis();
        worker.execute(() -> {
            Release result = null;
            for (String path : new String[]{ROOT+"latest/download/update.json", BACKUP+"update.json"}) {
                try {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    transfer(path,out,16384,false);
                    result = new Release(out.toString("UTF-8"));
                    break;
                } catch (Exception ignored) { }
            }
            final Release r = result;
            activity.runOnUiThread(() -> {
                if (closed) return;
                checking=false;
                if (r != null) {
                    prefs.edit().putString("manifest",r.json).putLong("checked",System.currentTimeMillis()).apply();
                    available = r.code > currentCode() ? r : null;
                    render();
                }
                if (interactive) {
                    hideProgress();interactive=false;
                    if (r==null) message("暂时连不上更新服务","可以继续离线玩，稍后再试。");
                    else if (available!=null) offer(available);
                    else message("已经是最新版","当前游戏 "+currentName()+"。连接不计流量的 Wi-Fi 后，新内容会自动下载，回到小镇时生效。");
                } else autoDownload();
            });
        });
    }

    private void transfer(String path,OutputStream out,long limit,boolean bar) throws IOException {
        URL url = new URL(path);
        for (int n=0;n<6;n++) {
            String host=url.getHost();
            if (!"https".equals(url.getProtocol()) || url.getUserInfo()!=null ||
                (url.getPort()!=-1 && url.getPort()!=443) ||
                !(host.equals("github.com") || host.equals("raw.githubusercontent.com") ||
                  host.equals("release-assets.githubusercontent.com") || host.equals("objects.githubusercontent.com")))
                throw new IOException("Untrusted source");
            HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
            try {
                c.setUseCaches(false);
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(6500);
                c.setReadTimeout(bar?20000:7000);
                c.setRequestProperty("Accept-Encoding","identity");
                c.setRequestProperty("User-Agent","StrawberryTown-Android");
                int status=c.getResponseCode();
                if (status>=300 && status<400 && c.getHeaderField("Location")!=null) {
                    url=new URL(url,c.getHeaderField("Location"));
                    continue;
                }
                if(status!=200 || c.getContentLengthLong()>limit) throw new IOException("Unexpected response");
                long total=0;int reported=-1;
                try(InputStream in=c.getInputStream()) {
                    byte[] buf=new byte[32768];int len;
                    while((len=in.read(buf))!=-1) {
                        total+=len;
                        if(closed || total>limit)throw new IOException("Closed or too large");
                        if(bar && !interactive && (total>>20)!=((total-len)>>20) && !content.wifi())
                            throw new IOException("Waiting for Wi-Fi");
                        out.write(buf,0,len);
                        final int pct=(int)(total*100/limit);
                        if(bar && pct!=reported) {
                            reported=pct;
                            activity.runOnUiThread(() -> {if(progress!=null)progress.setProgress(pct);});
                        }
                    }
                }
                if(bar && total!=limit)throw new IOException("Incomplete download");
                return;
            } finally { c.disconnect(); }
        }
        throw new IOException("Too many redirects");
    }
    private boolean valid(File file,Release r) throws Exception {
        if (file.length()!=r.bytes) return false;
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        try(InputStream in=new FileInputStream(file)) {
            byte[] buf=new byte[65536];int len;
            while((len=in.read(buf))!=-1)hash.update(buf,0,len);
        }
        StringBuilder actual=new StringBuilder();
        for(byte b:hash.digest())actual.append(String.format(Locale.ROOT,"%02x",b&255));
        if(!r.sha.equals(actual.toString()))return false;
        PackageInfo info=activity.getPackageManager().getPackageArchiveInfo(file.getAbsolutePath(),flags());
        return info!=null && installed.packageName.equals(info.packageName)
            && version(info)==r.code && r.code>version(installed) && r.name.equals(info.versionName)
            && signers(installed)!=null && signers(installed).length>0
            && Arrays.equals(signers(installed),signers(info));
    }
    private void download(Release r,boolean manual) {
        if (closed || downloading) return;
        downloading=true;interactive=manual;
        if(manual)startProgress("正在下载并校验 "+r.name,true);
        worker.execute(() -> {
            File apk=new File(activity.getCacheDir(),UpdateFile.NAME);
            File tmp=new File(activity.getCacheDir(),"incoming.apk");
            boolean ok=false;
            try {
                if (valid(apk,r)) ok=true;
                else for(String base:new String[]{ROOT+"download/v"+r.name+"/",BACKUP}) {
                    try {
                        if(!manual&&!content.wifi())break;
                        try(OutputStream out=new FileOutputStream(tmp)) {
                            transfer(base+"StrawberryTown.apk",out,r.bytes,true);
                        }
                        if(valid(tmp,r) && tmp.renameTo(apk)) {ok=true; break;}
                    } catch(Exception ignored) { }
                }
            } catch(Exception ignored) { }
            finally {tmp.delete();}
            final boolean complete=ok;
            boolean staged=false;
            if(ok && !closed && content.compatible(apk) && prefs.getLong("failed",0)!=r.code) {
                if(apk.renameTo(content.archive)) {
                    prefs.edit().putString("content",r.json).commit();
                    staged=true;
                }
            } else if(ok) prefs.edit().putLong("native",r.code).apply();
            final boolean applied=staged;
            activity.runOnUiThread(() -> {
                if(closed)return;
                downloading=false;hideProgress();
                boolean notify=interactive && inFront && !activity.isFinishing();
                interactive=false;
                if(applied){
                    ready=true;render();
                    if(notify)message("内容已准备好","关掉家长中心，回到小镇就会自动更新。");
                    return;
                }
                if(!notify){render();return;}
                if(!complete){
                    available=null;prefs.edit().remove("manifest").remove("checked").apply();render();
                    message("更新未完成","下载中断或安装包未通过校验。当前版本仍可使用，请稍后重新检查。");
                } else if (activity.getPackageManager().canRequestPackageInstalls()) install(r);
                else askPermission();
            });
        });
    }
    private void askPermission() {
        new AlertDialog.Builder(activity).setTitle("已核对安装包和签名")
            .setMessage("如要安装更新，请家长在系统设置中允许本应用安装 APK。返回后仍需在系统界面确认。")
            .setNegativeButton("暂不安装",null)
            .setPositiveButton("打开设置",(dialog,which) -> {
                try {
                    returning=true;
                    activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:"+activity.getPackageName())));
                } catch (RuntimeException e) {
                    returning=false;message("无法打开设置","可以通过游戏的 GitHub 发布页手动下载。");
                }
            }).show();
    }
    private void install(Release r) {
        try {
            if(new File(activity.getCacheDir(),UpdateFile.NAME).length()!=r.bytes)throw new IllegalStateException();
            Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.MIME)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(intent);
        } catch(RuntimeException e) { message("无法打开安装界面","可以稍后重试或通过 GitHub 发布页手动下载。"); }
    }
    void close(){closed=true;worker.shutdownNow();hideProgress();}
}
