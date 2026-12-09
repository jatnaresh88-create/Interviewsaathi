package com.adda225.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.view.Gravity;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.graphics.Color;
import android.graphics.Typeface;
import android.util.TypedValue;

public class MainActivity extends Activity {
    private WebView webView;
    private View splash;

    private int dp(float value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    private void showWebsite() {
        if (splash != null) splash.setVisibility(View.GONE);
        if (webView != null) webView.setVisibility(View.VISIBLE);
    }

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(20,43,85));
        getWindow().setNavigationBarColor(Color.rgb(20,43,85));

        FrameLayout root = new FrameLayout(this);
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        webView.setWebChromeClient(new WebChromeClient());
        webView.setBackgroundColor(Color.WHITE);
        webView.setVisibility(View.INVISIBLE);
        root.addView(webView, new FrameLayout.LayoutParams(-1,-1));

        LinearLayout splashLayout = new LinearLayout(this);
        splashLayout.setOrientation(LinearLayout.VERTICAL);
        splashLayout.setGravity(Gravity.CENTER);
        splashLayout.setBackgroundColor(Color.WHITE);
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.ic_launcher);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(dp(124), dp(124));
        splashLayout.addView(logo, logoParams);

        TextView tagline = new TextView(this);
        tagline.setText("job  •  education");
        tagline.setTextColor(Color.rgb(92, 108, 132));
        tagline.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        tagline.setLetterSpacing(0.12f);
        tagline.setTypeface(Typeface.create("sans-serif", Typeface.NORMAL));
        tagline.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams taglineParams = new LinearLayout.LayoutParams(-2, -2);
        taglineParams.topMargin = dp(7);
        splashLayout.addView(tagline, taglineParams);

        splash = splashLayout;
        root.addView(splash, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);

        webView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                showWebsite();
            }
            @Override public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                showWebsite();
            }
        });

        if (savedInstanceState == null) webView.loadUrl("https://adda225.jatnaresh88.workers.dev/");
        else {
            webView.restoreState(savedInstanceState);
            showWebsite();
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }
}
