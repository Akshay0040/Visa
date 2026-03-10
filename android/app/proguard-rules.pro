# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# ============================================================================
# React Native ProGuard Rules
# ============================================================================

# Keep React Native classes
-keep,allowobfuscation @interface com.facebook.proguard.annotations.DoNotStrip
-keep,allowobfuscation @interface com.facebook.proguard.annotations.KeepGettersAndSetters
-keep,allowobfuscation @interface com.facebook.common.internal.DoNotStrip
-keep,allowobfuscation @interface com.facebook.jni.annotations.DoNotStrip

-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keep @com.facebook.common.internal.DoNotStrip class *
-keep @com.facebook.jni.annotations.DoNotStrip class *
-keepclassmembers class * {
    @com.facebook.proguard.annotations.DoNotStrip *;
    @com.facebook.common.internal.DoNotStrip *;
    @com.facebook.jni.annotations.DoNotStrip *;
}

-keepclassmembers @com.facebook.proguard.annotations.KeepGettersAndSetters class * {
  void set*(***);
  *** get*();
}

-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# React Native - Keep native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# React Native - Keep JavaScript interfaces
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod *;
}

# ============================================================================
# Hermes Engine Rules
# ============================================================================

-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# ============================================================================
# New Architecture (TurboModules/Fabric) Rules
# ============================================================================

-keep class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.react.uimanager.** { *; }
-keep class com.facebook.react.fabric.** { *; }
-keep class com.facebook.react.bridge.** { *; }

# Keep TurboModule interfaces
-keep interface com.facebook.react.turbomodule.core.interfaces.TurboModule { *; }
-keep class * implements com.facebook.react.turbomodule.core.interfaces.TurboModule { *; }

# ============================================================================
# React Native Libraries
# ============================================================================

# React Navigation
-keep class com.swmansion.** { *; }
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.reanimated.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }

# React Native Screens
-keep class com.swmansion.rnscreens.** { *; }

# React Native Vector Icons
-keep class com.oblador.vectoricons.** { *; }

# React Native SVG
-keep class com.horcrux.svg.** { *; }
-keep class com.horcrux.rnsvg.** { *; }

# React Native Image Picker
-keep class com.imagepicker.** { *; }
-dontwarn com.imagepicker.**

# React Native Fast Image
-keep class com.dylanvann.fastimage.** { *; }

# React Native Document Scanner
-keep class com.documentscanner.** { *; }
-dontwarn com.documentscanner.**

# React Native Document Picker
-keep class io.github.elyx0.reactnativedocumentpicker.** { *; }

# React Native Permissions
-keep class com.zoontek.rnpermissions.** { *; }

# React Native Calendars
-keep class com.wix.** { *; }
-dontwarn com.wix.**

# React Native Linear Gradient
-keep class com.BV.LinearGradient.** { *; }

# React Native Masked View
-keep class org.reactnative.maskedview.** { *; }

# React Native Blur
-keep class com.cmcewen.blurview.** { *; }
-keep class com.reactnativecommunity.blur.** { *; }

# React Native Country Codes Picker
-keep class com.hicoders.** { *; }
-dontwarn com.hicoders.**

# React Native Localize
-keep class com.zoontek.rnlocalize.** { *; }

# React Native Paper
-keep class com.callstack.reactnativenbpaper.** { *; }

# React Native Skeleton Placeholder
-keep class com.faltenreich.skeletonlayout.** { *; }

# React Native Image Zoom Viewer
-keep class com.opensource.svgaplayer.** { *; }
-dontwarn com.opensource.svgaplayer.**

# React Native Circular Progress
-keep class com.bartolomeme.** { *; }
-dontwarn com.bartolomeme.**

# React Native Restart
-keep class com.reactnativerestart.** { *; }

# ============================================================================
# Third-Party Libraries
# ============================================================================

# OkHttp (used by React Native networking)
-dontwarn okhttp3.**
-dontwarn okio.**
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }

# Okio (used by OkHttp)
-keep class okio.** { *; }
-dontwarn okio.**

# ============================================================================
# Application Specific Rules
# ============================================================================

# Keep your main application classes
-keep class com.musafir_visa.** { *; }

# Keep MainActivity and MainApplication
-keep class com.musafir_visa.MainActivity { *; }
-keep class com.musafir_visa.MainApplication { *; }

# ============================================================================
# Reflection and Annotations
# ============================================================================

# Keep classes with annotations that might be used by reflection
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# Keep line numbers for debugging
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ============================================================================
# JavaScript Interface
# ============================================================================

# Keep JavaScript interfaces for React Native
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ============================================================================
# Generic Keep Rules for React Native
# ============================================================================

# Keep ReactPackage implementations
-keep class * implements com.facebook.react.ReactPackage { *; }

# Keep ViewManagers
-keep class * extends com.facebook.react.uimanager.ViewManager { *; }
-keep class * extends com.facebook.react.uimanager.SimpleViewManager { *; }

# Keep Native Modules
-keep class * extends com.facebook.react.bridge.NativeModule { *; }
-keep class * implements com.facebook.react.bridge.NativeModule { *; }

# Keep BaseJavaModule
-keep class * extends com.facebook.react.bridge.BaseJavaModule { *; }

# Keep ReactContextBaseJavaModule
-keep class * extends com.facebook.react.bridge.ReactContextBaseJavaModule { *; }

# Keep BaseViewManager
-keep class * extends com.facebook.react.uimanager.BaseViewManager { *; }

# ============================================================================
# Gson (if used by any library)
# ============================================================================

-keepattributes Signature
-keepattributes *Annotation*
-dontwarn sun.misc.**
-keep class com.google.gson.** { *; }
-keep class * implements com.google.gson.TypeAdapter
-keep class * implements com.google.gson.TypeAdapterFactory
-keep class * implements com.google.gson.JsonSerializer
-keep class * implements com.google.gson.JsonDeserializer

# ============================================================================
# Additional Safety Rules
# ============================================================================

# Don't warn about missing classes (some libraries might not be present)
-dontwarn javax.annotation.**
-dontwarn javax.inject.**
-dontwarn sun.misc.Unsafe
-dontwarn com.google.j2objc.annotations.**
-dontwarn org.conscrypt.**

# Keep enums
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Keep Parcelable implementations
-keepclassmembers class * implements android.os.Parcelable {
    public static final ** CREATOR;
}

# Keep Serializable classes
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# ============================================================================
# Optimization Rules (already included in proguard-android-optimize.txt)
# ============================================================================

# Allow optimization and obfuscation
-optimizationpasses 5
-allowaccessmodification
-repackageclasses ''

# ============================================================================
# React Native Hermes Specific
# ============================================================================

# Hermes bytecode
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# ============================================================================
# React Native Bridge
# ============================================================================

-keepclassmembers class * {
  @com.facebook.react.bridge.ReactMethod *;
}

# Keep React Native modules that use reflection
-keepclassmembers class *  {
    @com.facebook.react.uimanager.annotations.ReactProp <methods>;
    @com.facebook.react.uimanager.annotations.ReactPropGroup <methods>;
}

# Keep React Native View Managers
-keep class com.facebook.react.uimanager.** { *; }

# ============================================================================
# R8 Full Mode Compatibility
# ============================================================================

# Ensure compatibility with R8 full mode
-allowaccessmodification
-mergeinterfacesaggressively

# Ignore missing JP2Decoder (JPEG2000) used by PDFBox
-dontwarn com.gemalto.jp2.**

# Keep PDFBox classes
-keep class com.tom_roush.pdfbox.** { *; }
-dontwarn com.tom_roush.pdfbox.**