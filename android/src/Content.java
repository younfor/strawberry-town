package cn.strawberrytown.dressparty;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import java.io.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/** No Android classes or native libraries are loaded from the downloaded archive. */
final class Content {
    static final String SCRIPT="content-v1.js";
    static final String URL="https://appassets.androidplatform.net/"+SCRIPT;
    private static final String ENTRY="assets/"+SCRIPT;
    private final Context context;
    final File archive;

    Content(Context context) {
        this.context=context;
        archive=new File(context.getFilesDir(),"game-content.apk");
    }

    boolean wifi() {
        try {
            ConnectivityManager cm=context.getSystemService(ConnectivityManager.class);
            NetworkCapabilities n=cm.getNetworkCapabilities(cm.getActiveNetwork());
            return n!=null && n.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                && n.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
        } catch (RuntimeException e) { return false; }
    }

    private static byte[] digest(ZipFile zip, String path) throws Exception {
        MessageDigest d=MessageDigest.getInstance("SHA-256");
        try(InputStream in=zip.getInputStream(zip.getEntry(path))) {
            byte[] buf=new byte[32768]; int n;
            while ((n=in.read(buf))!=-1) d.update(buf,0,n);
        }
        return d.digest();
    }
    // A changed wrapper or native program must go through the Android installer.
    boolean compatible(File file) {
        try(ZipFile remote=new ZipFile(file);ZipFile local=new ZipFile(context.getPackageCodePath())) {
            ZipEntry js=remote.getEntry(ENTRY);
            return js!=null && js.getSize()>0 && js.getSize()<=Updates.MAX_BYTES
                && Arrays.equals(digest(local,"assets/index.html"),digest(remote,"assets/index.html"))
                && Arrays.equals(digest(local,"classes.dex"),digest(remote,"classes.dex"));
        } catch(Exception e) { return false; }
    }
    InputStream open() throws IOException {
        final ZipFile source=new ZipFile(archive);
        try {
            return new FilterInputStream(source.getInputStream(source.getEntry(ENTRY))) {
                @Override public void close() throws IOException {
                    try {super.close();} finally {source.close();}
                }
            };
        } catch (IOException | RuntimeException e) { source.close();throw e; }
    }
}
