package astraploy.platform

import android.annotation.SuppressLint
import android.content.Context
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener

/** Upgrade-only adapter. No archived page, JS bridge or business script is loaded. */
@SuppressLint("SetJavaScriptEnabled")
internal class LegacyStorage(context: Context) {
    private val view = WebView(context)
    private var closed = false

    fun read(done: (Map<String,String>?) -> Unit) {
        view.settings.domStorageEnabled = true
        view.settings.javaScriptEnabled = true
        view.settings.blockNetworkLoads = true
        view.settings.allowFileAccess = false
        view.settings.allowContentAccess = false
        view.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                if (closed) return
                val prefix = "astra.wx:"
                view.evaluateJavascript("Object.keys(localStorage).filter(k => k.startsWith('astra.wx:'))") { result ->
                    if (closed) return@evaluateJavascript
                    val keys = runCatching { JSONArray(result) }.getOrNull() ?: return@evaluateJavascript done(null)
                    val records = mutableMapOf<String,String>()
                    fun readKey(i: Int) {
                        if (i == keys.length()) { done(records); return }
                        val name = keys.getString(i)
                        val key = JSONObject.quote(name)
                        val value = StringBuilder()
                        // A full history may exceed the per-message limit. Transfer UTF-16
                        // code units as JSON and commit only after receiving every chunk.
                        fun chunk() {
                            val offset = value.length
                            view.evaluateJavascript("localStorage.getItem($key)?.slice($offset,${offset+24576})") { encoded ->
                                if (!closed) {
                                    val part = runCatching { JSONTokener(encoded).nextValue() as? String }.getOrNull()
                                    if (part == null) done(null)
                                    else {
                                        value.append(part)
                                        if (part.length == 24576) chunk()
                                        else {
                                            records[name.removePrefix(prefix)] = value.toString()
                                            readKey(i+1)
                                        }
                                    }
                                }
                            }
                        }
                        chunk()
                    }
                    readKey(0)
                }
            }
        }
        view.loadDataWithBaseURL("https://appassets.androidplatform.net/assets/www/index.html",
            "<!doctype html><title></title>", "text/html", "UTF-8", null)
    }

    fun close() {
        if (!closed) { closed = true; view.destroy() }
    }
}
