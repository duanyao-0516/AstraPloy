package com.duanyao.astraploy;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.util.concurrent.TimeUnit;

public final class AndroidBridge {
    private static final String TAG = "AstraPloyBridge";
    private static final int MAX_DATA_LENGTH = 24 * 1024 * 1024;
    private static final long MAX_IMAGE_PIXELS = 32L * 1024 * 1024;
    private static final long SHARE_FILE_LIFETIME_MS = TimeUnit.DAYS.toMillis(1);

    private final MainActivity activity;

    AndroidBridge(MainActivity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public boolean saveImage(String dataUrl, String name) {
        Image image = readImage(dataUrl, name);
        if (image == null) {
            return false;
        }

        ContentResolver resolver = activity.getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, image.name());
        values.put(MediaStore.Images.Media.MIME_TYPE, image.mime());
        values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AstraPloy");
        values.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri uri = null;
        boolean saved = false;
        try {
            Uri collection = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            uri = resolver.insert(collection, values);
            if (uri == null) {
                return false;
            }
            try (OutputStream stream = resolver.openOutputStream(uri)) {
                if (stream == null) {
                    return false;
                }
                stream.write(image.content());
            }
            ContentValues published = new ContentValues();
            published.put(MediaStore.Images.Media.IS_PENDING, 0);
            saved = resolver.update(uri, published, null, null) == 1;
            return saved;
        } catch (IOException | RuntimeException e) {
            Log.w(TAG, "Could not save the image", e);
            return false;
        } finally {
            if (uri != null && !saved) {
                try {
                    resolver.delete(uri, null, null);
                } catch (RuntimeException e) {
                    Log.w(TAG, "Could not clear the pending image", e);
                }
            }
        }
    }

    @JavascriptInterface
    public void shareText(String text) {
        if (text == null || text.trim().isEmpty()) {
            return;
        }
        Intent share = new Intent(Intent.ACTION_SEND)
                .setType("text/plain")
                .putExtra(Intent.EXTRA_TEXT, text);
        activity.runOnUiThread(() -> activity.showShare(share));
    }

    @JavascriptInterface
    public boolean shareImage(String dataUrl, String name) {
        Image image = readImage(dataUrl, name);
        if (image == null) {
            return false;
        }
        File root = new File(activity.getCacheDir(), "shared-images");
        try {
            Files.createDirectories(root.toPath());
            clearExpiredShares(root);
            File directory = Files.createTempDirectory(root.toPath(), "image-").toFile();
            File file = new File(directory, image.name());
            Files.write(file.toPath(), image.content());
            Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".share", file);
            Intent share = new Intent(Intent.ACTION_SEND)
                    .setType(image.mime())
                    .putExtra(Intent.EXTRA_STREAM, uri)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            share.setClipData(ClipData.newRawUri(image.name(), uri));
            activity.runOnUiThread(() -> activity.showShare(share));
            return true;
        } catch (IOException | RuntimeException e) {
            Log.w(TAG, "Could not prepare the shared image", e);
            return false;
        }
    }

    @JavascriptInterface
    public void keepScreenOn(boolean enabled) {
        activity.runOnUiThread(() -> {
            if (enabled) {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @JavascriptInterface
    public void applySystemBarColors(String statusHex, String navigationHex) {
        activity.runOnUiThread(() -> activity.applyBarColors(statusHex, navigationHex));
    }

    @JavascriptInterface
    public void vibrate(int durationMillis) {
        Vibrator vibrator;
        if (Build.VERSION.SDK_INT >= 31) {
            VibratorManager manager = activity.getSystemService(VibratorManager.class);
            vibrator = manager == null ? null : manager.getDefaultVibrator();
        } else {
            vibrator = activity.getSystemService(Vibrator.class);
        }
        if (durationMillis > 0 && vibrator != null && vibrator.hasVibrator()) {
            vibrator.vibrate(VibrationEffect.createOneShot(
                    Math.min(durationMillis, 1000), VibrationEffect.DEFAULT_AMPLITUDE));
        }
    }

    private static Image readImage(String dataUrl, String name) {
        if (dataUrl == null || dataUrl.length() > MAX_DATA_LENGTH) {
            return null;
        }
        int separator = dataUrl.indexOf(',');
        if (separator <= 0 || separator > 40) {
            return null;
        }
        String mime = switch (dataUrl.substring(0, separator)) {
            case "data:image/png;base64" -> "image/png";
            case "data:image/jpeg;base64" -> "image/jpeg";
            case "data:image/webp;base64" -> "image/webp";
            default -> null;
        };
        if (mime == null) {
            return null;
        }

        byte[] content;
        try {
            content = Base64.decode(dataUrl.substring(separator + 1), Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            return null;
        }
        BitmapFactory.Options size = new BitmapFactory.Options();
        size.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(content, 0, content.length, size);
        if (size.outWidth <= 0 || size.outHeight <= 0 || !mime.equals(size.outMimeType)
                || (long) size.outWidth * size.outHeight > MAX_IMAGE_PIXELS) {
            return null;
        }
        return new Image(safeFileName(name, mime), mime, content);
    }

    private static String safeFileName(String name, String mime) {
        String extension = mime.equals("image/jpeg") ? ".jpg" : "." + mime.substring("image/".length());
        String file = name == null ? "" : name.replaceAll("[^\\p{L}\\p{N}._-]", "_");
        file = file.replaceFirst("^\\.+", "").replaceFirst("(?i)\\.(png|jpe?g|webp)$", "");
        if (file.isEmpty()) {
            file = "AstraPloy";
        }
        int length = file.codePointCount(0, file.length());
        if (length > 48) {
            file = file.substring(0, file.offsetByCodePoints(0, 48));
        }
        return file + extension;
    }

    private static void clearExpiredShares(File root) {
        File[] directories = root.listFiles();
        if (directories == null) {
            return;
        }
        long expiration = System.currentTimeMillis() - SHARE_FILE_LIFETIME_MS;
        for (File directory : directories) {
            File[] files = directory.listFiles();
            if (directory.lastModified() < expiration && files != null) {
                for (File file : files) {
                    file.delete();
                }
                directory.delete();
            }
        }
    }

    private record Image(String name, String mime, byte[] content) {}
}
