package com.duanyao.astraploy;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String ASSET_PREFIX = "/assets/www/";
    private static final String START_PAGE = "https://" + ASSET_HOST + "/assets/www/index.html";
    private static final String PK_ROUTE = "/pages/calc/calc?pkData=";
    private static final int MAX_PRACTICE_LINK_LENGTH = 128 * 1024;
    private static final int MAX_PLAIN_ROUTE_LENGTH = 256;
    private static final String BRIDGE_NAME = "AstraAndroid";
    @SuppressWarnings("deprecation")
    private static final int EDGE_FLAGS = View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;

    private FrameLayout root;
    private View statusBar;
    private View navigationBar;
    private WebView webView;
    private OnBackInvokedCallback backCallback;
    private boolean handlingBack;
    private int statusColor = Color.WHITE;
    private int navigationColor = Color.WHITE;

    @Override
    @SuppressWarnings("deprecation")
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarContrastEnforced(false);
        getWindow().setNavigationBarContrastEnforced(false);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        }

        root = new FrameLayout(this);
        statusBar = new View(this);
        navigationBar = new View(this);
        statusBar.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        navigationBar.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        webView = new WebView(this);
        root.addView(statusBar, new FrameLayout.LayoutParams(-1, 0, Gravity.TOP));
        root.addView(navigationBar, new FrameLayout.LayoutParams(-1, 0, Gravity.BOTTOM));
        root.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (webView != null) {
                applyInsets(insets);
            }
            if (Build.VERSION.SDK_INT >= 30) {
                return WindowInsets.CONSUMED;
            }
            return insets.consumeSystemWindowInsets().consumeDisplayCutout().consumeStableInsets();
        });
        setContentView(root);
        updateBarColors(Color.WHITE, Color.WHITE);
        root.requestApplyInsets();

        configureWebView();
        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::dispatchWebBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
        webView.loadUrl(initialUrl(getIntent()));
    }

    @SuppressWarnings("deprecation")
    private void applyInsets(WindowInsets insets) {
        Insets bars;
        Insets content;
        if (Build.VERSION.SDK_INT >= 30) {
            int barTypes = WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout();
            bars = insets.getInsets(barTypes);
            content = insets.getInsets(barTypes | WindowInsets.Type.ime());
        } else {
            bars = insets.getStableInsets();
            content = Insets.max(bars, insets.getSystemWindowInsets());
        }

        FrameLayout.LayoutParams page = (FrameLayout.LayoutParams) webView.getLayoutParams();
        if (page.leftMargin != content.left || page.topMargin != content.top
                || page.rightMargin != content.right || page.bottomMargin != content.bottom) {
            page.setMargins(content.left, content.top, content.right, content.bottom);
            webView.setLayoutParams(page);
        }
        resizeBar(statusBar, bars.top);
        resizeBar(navigationBar, bars.bottom);
    }

    private static void resizeBar(View bar, int height) {
        FrameLayout.LayoutParams layout = (FrameLayout.LayoutParams) bar.getLayoutParams();
        if (layout.height != height) {
            layout.height = height;
            bar.setLayoutParams(layout);
        }
    }

    @SuppressWarnings("deprecation")
    private void updateBarColors(int status, int navigation) {
        statusColor = status;
        navigationColor = navigation;
        statusBar.setBackgroundColor(status);
        navigationBar.setBackgroundColor(navigation);
        root.setBackgroundColor(navigation);

        Window window = getWindow();
        boolean lightStatus = Color.luminance(status) > 0.179;
        boolean lightNavigation = Color.luminance(navigation) > 0.179;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                int statusFlag = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
                int navigationFlag = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(
                        (lightStatus ? statusFlag : 0) | (lightNavigation ? navigationFlag : 0),
                        statusFlag | navigationFlag);
            }
        } else {
            window.getDecorView().setSystemUiVisibility(EDGE_FLAGS
                    | (lightStatus ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0)
                    | (lightNavigation ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
        }
    }

    @SuppressWarnings("deprecation")
    private void configureWebView() {
        WebView.setWebContentsDebuggingEnabled(
                (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(100);

        WebViewAssetLoader.AssetsPathHandler files =
                new WebViewAssetLoader.AssetsPathHandler(getApplicationContext());
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(ASSET_HOST)
                .addPathHandler(ASSET_PREFIX, path -> files.handle("www/" + path))
                .build();
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                root.removeView(view);
                view.destroy();
                webView = null;
                finish();
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !request.isForMainFrame() || !isStartPage(request.getUrl());
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!isLocalAsset(url) || !"GET".equals(request.getMethod())) {
                    return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
                            Collections.singletonMap("Cache-Control", "no-store"),
                            new ByteArrayInputStream(new byte[0]));
                }
                WebResourceResponse response = loader.shouldInterceptRequest(url);
                if (response != null && "text/html".equals(response.getMimeType())) {
                    Map<String, String> headers = new HashMap<>();
                    if (response.getResponseHeaders() != null) {
                        headers.putAll(response.getResponseHeaders());
                    }
                    // The synchronous bridge is available to this document, so it may not embed other frames.
                    headers.put("Content-Security-Policy",
                            "frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'self'");
                    response.setResponseHeaders(headers);
                }
                return response;
            }
        });
        webView.addJavascriptInterface(new AndroidBridge(this), BRIDGE_NAME);
    }

    private static boolean isLocalAsset(Uri uri) {
        String path = uri.getPath();
        if (!"https".equals(uri.getScheme()) || !ASSET_HOST.equals(uri.getEncodedAuthority())
                || path == null || !path.startsWith(ASSET_PREFIX)) {
            return false;
        }
        for (String segment : uri.getPathSegments()) {
            if (".".equals(segment) || "..".equals(segment) || segment.indexOf('/') >= 0
                    || segment.indexOf('\\') >= 0 || segment.indexOf(0) >= 0) {
                return false;
            }
        }
        return true;
    }

    private static String initialUrl(Intent intent) {
        Uri link = intent.getData();
        if (!Intent.ACTION_VIEW.equals(intent.getAction()) || link == null || !link.isHierarchical()
                || !link.toString().startsWith("astraploy://practice?")
                || link.toString().length() > MAX_PRACTICE_LINK_LENGTH
                || !"practice".equals(link.getEncodedAuthority())
                || link.getFragment() != null || link.getQueryParameters("route").size() != 1) {
            return START_PAGE;
        }
        String route = link.getQueryParameter("route");
        if (route == null || !isShareRoute(route)) {
            return START_PAGE;
        }
        return Uri.parse(START_PAGE).buildUpon().appendQueryParameter("route", route).build().toString();
    }

    private static boolean isShareRoute(String route) {
        if (!route.startsWith(PK_ROUTE)) {
            return route.length() <= MAX_PLAIN_ROUTE_LENGTH
                    && route.matches("/(?:pages|package-shutui)(?:/[A-Za-z0-9_-]+){2,}");
        }
        String payload = route.substring(PK_ROUTE.length());
        return payload.startsWith("%7B") && payload.endsWith("%7D")
                && payload.matches("[0-9a-zA-Z!%'()*._~-]+");
    }

    private static boolean isStartPage(Uri uri) {
        return isLocalAsset(uri) && (ASSET_PREFIX + "index.html").equals(uri.getPath());
    }

    @Override
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // API 33+ uses the registered OnBackInvokedCallback.
        if (Build.VERSION.SDK_INT < 33) {
            dispatchWebBack();
        }
    }

    private void dispatchWebBack() {
        if (handlingBack || webView == null || isFinishing()) {
            return;
        }
        handlingBack = true;
        webView.evaluateJavascript("window.AstraPloy?.back()", result -> {
            handlingBack = false;
            if (!"true".equals(result) && !isFinishing() && !isDestroyed()
                    && !moveTaskToBack(false)) {
                finish();
            }
        });
    }

    void applyBarColors(String status, String navigation) {
        if (isFinishing() || isDestroyed()) {
            return;
        }
        updateBarColors(parseColor(status, statusColor), parseColor(navigation, navigationColor));
    }

    private static int parseColor(String value, int fallback) {
        if (value == null) {
            return fallback;
        }
        try {
            return Color.parseColor(value) | 0xff000000;
        } catch (IllegalArgumentException ignored) {
            return fallback;
        }
    }

    void showShare(Intent share) {
        if (isFinishing() || isDestroyed()) {
            return;
        }
        try {
            startActivity(Intent.createChooser(share, getString(R.string.share_title)));
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, R.string.share_failed, Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        }
        if (webView != null) {
            webView.removeJavascriptInterface(BRIDGE_NAME);
            webView.stopLoading();
            root.removeView(webView);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
