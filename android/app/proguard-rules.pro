# OtakuHub ProGuard / R8 Rules
# Keep React Native, Hermes, OkHttp, and Native Modules safe during release minification

-keep class com.otakuhub.** { *; }

# OkHttp3 & Okio
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-dontwarn org.conscrypt.**
-keepnames class okhttp3.internal.publicsuffix.PublicSuffixDatabase

# React Native Keychain / Screens / Gesture Handler / SVG
-keep class com.oblador.keychain.** { *; }
-keep class com.swmansion.rnscreens.** { *; }
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.horcrux.svg.** { *; }
