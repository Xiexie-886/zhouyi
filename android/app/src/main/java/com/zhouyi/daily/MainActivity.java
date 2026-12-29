package com.zhouyi.daily;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private int lastTopDp = -1;
    private int lastBottomDp = -1;
    private int lastLeftDp = -1;
    private int lastRightDp = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        View rootView = getWindow().getDecorView().findViewById(android.R.id.content);
        if (rootView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, windowInsets) -> {
                Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                float density = getResources().getDisplayMetrics().density;
                if (density <= 0f) density = 1f;
                lastTopDp = Math.round(insets.top / density);
                lastBottomDp = Math.round(insets.bottom / density);
                lastLeftDp = Math.round(insets.left / density);
                lastRightDp = Math.round(insets.right / density);
                injectSafeAreaInsets();
                return windowInsets;
            });
            ViewCompat.requestApplyInsets(rootView);
        }

        // 通用系统返回键：若当前不在「今日」首页，优先返回「今日」首页
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView == null) {
                    moveTaskToBack(true);
                    return;
                }
                webView.evaluateJavascript(
                    "(function(){var t=document.querySelector('.tab-view.active');if(t&&t.id!=='view-today'){var b=document.querySelector('.nav-item[data-tab=\"today\"]');if(b){b.click();return 'HOME';}}return 'EXIT';})()",
                    value -> {
                        if (value == null || !value.contains("HOME")) {
                            moveTaskToBack(true);
                        }
                    }
                );
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        injectSafeAreaInsets();
    }

    private void injectSafeAreaInsets() {
        if (lastTopDp < 0 || getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;

        final String js =
            "document.documentElement.style.setProperty('--safe-top','" + lastTopDp + "px');" +
            "document.documentElement.style.setProperty('--safe-bottom','" + lastBottomDp + "px');" +
            "document.documentElement.style.setProperty('--safe-left','" + lastLeftDp + "px');" +
            "document.documentElement.style.setProperty('--safe-right','" + lastRightDp + "px');";

        webView.post(() -> webView.evaluateJavascript(js, null));
        // 首次冷启动 WebView DOM 尚未完成时再补注入一次
        webView.postDelayed(() -> webView.evaluateJavascript(js, null), 350);
    }
}
