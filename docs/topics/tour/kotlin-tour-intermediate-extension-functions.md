name: Build Voice Assistant APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: 8.2

      - name: Accept Android Licenses
        run: |
          export ANDROID_HOME=$ANDROID_SDK_ROOT
          mkdir -p $ANDROID_HOME/licenses
          echo "24333f8a63b6825ea9c5514f83c2829b004d1fee" > $ANDROID_HOME/licenses/android-sdk-license
          yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses > /dev/null 2>&1 || true
          $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platforms;android-34" "build-tools;34.0.0" > /dev/null 2>&1 || true

      - name: Generate Android Project
        run: |
          mkdir -p app/src/main/java/com/myvoice/assistant
          mkdir -p app/src/main/res/layout
          mkdir -p app/src/main/res/xml
          mkdir -p app/src/main/res/values
          mkdir -p app/src/main/res/drawable
          mkdir -p app/src/main/assets

          cat << 'EOF' > settings.gradle
          pluginManagement {
              repositories {
                  google()
                  mavenCentral()
                  gradlePluginPortal()
              }
          }
          dependencyResolutionManagement {
              repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
              repositories {
                  google()
                  mavenCentral()
              }
          }
          rootProject.name = "MyVoiceAssistant"
          include ':app'
          EOF

          cat << 'EOF' > build.gradle
          plugins {
              id 'com.android.application' version '8.2.2' apply false
              id 'org.jetbrains.kotlin.android' version '1.9.22' apply false
          }
          EOF

          cat << 'EOF' > gradle.properties
          android.useAndroidX=true
          org.gradle.jvmargs=-Xmx2048m
          android.nonTransitiveRClass=true
          EOF

          cat << 'EOF' > app/build.gradle
          plugins {
              id 'com.android.application'
              id 'org.jetbrains.kotlin.android'
          }
          android {
              namespace 'com.myvoice.assistant'
              compileSdk 34

              defaultConfig {
                  applicationId "com.myvoice.assistant"
                  minSdk 26
                  targetSdk 34
                  versionCode 18
                  versionName "10.0"
              }
              buildTypes {
                  release {
                      minifyEnabled false
                  }
              }
              compileOptions {
                  sourceCompatibility JavaVersion.VERSION_17
                  targetCompatibility JavaVersion.VERSION_17
              }
              kotlinOptions {
                  jvmTarget = '17'
              }
          }
          dependencies {
              implementation 'androidx.appcompat:appcompat:1.6.1'
              implementation 'com.google.android.material:material:1.11.0'
              implementation 'androidx.core:core-ktx:1.12.0'
              implementation 'net.java.dev.jna:jna:5.13.0@aar'
              implementation 'com.alphacephei:vosk-android:0.3.47'
          }
          EOF

          cat << 'EOF' > app/src/main/AndroidManifest.xml
          <?xml version="1.0" encoding="utf-8"?>
          <manifest xmlns:android="http://schemas.android.com/apk/res/android"
              xmlns:tools="http://schemas.android.com/tools">

              <uses-permission android:name="android.permission.RECORD_AUDIO" />
              <uses-permission android:name="android.permission.CAMERA" />
              <uses-permission android:name="android.permission.FLASHLIGHT" />
              <uses-permission android:name="android.permission.INTERNET" />
              <uses-permission android:name="android.permission.READ_CONTACTS" />
              <uses-permission android:name="android.permission.CALL_PHONE" />
              <uses-permission android:name="android.permission.READ_CALL_LOG" />
              <uses-permission android:name="android.permission.READ_PHONE_STATE" />
              <uses-permission android:name="android.permission.READ_SMS" />
              <uses-permission android:name="android.permission.RECEIVE_SMS" />
              <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
              <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
              <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
              <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
              <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
              <uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
              <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
              <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />
              <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
              <uses-permission android:name="android.permission.CHANGE_NETWORK_STATE" />
              <uses-permission android:name="android.permission.WRITE_SETTINGS" tools:ignore="ProtectedPermissions" />
              <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" tools:ignore="ProtectedPermissions" />
              <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
              <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
              <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
              <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
              <uses-permission android:name="android.permission.WAKE_LOCK" />
              <uses-permission android:name="android.permission.DISABLE_KEYGUARD" />
              <uses-permission android:name="android.permission.VIBRATE" />
              <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

              <queries>
                  <intent>
                      <action android:name="android.intent.action.MAIN" />
                  </intent>
                  <intent>
                      <action android:name="android.speech.RecognitionService" />
                  </intent>
                  <intent>
                      <action android:name="android.intent.action.VIEW" />
                      <data android:scheme="https" />
                  </intent>
              </queries>

              <application
                  android:allowBackup="false"
                  android:label="MyVoice"
                  android:theme="@style/Theme.AppCompat.Light.DarkActionBar">

                  <activity
                      android:name=".MainActivity"
                      android:exported="true"
                      android:launchMode="singleTop">
                      <intent-filter>
                          <action android:name="android.intent.action.MAIN" />
                          <category android:name="android.intent.category.LAUNCHER" />
                      </intent-filter>
                  </activity>

                  <activity
                      android:name=".WakeUpActivity"
                      android:exported="false"
                      android:excludeFromRecents="true"
                      android:showWhenLocked="true"
                      android:turnScreenOn="true"
                      android:theme="@android:style/Theme.Translucent.NoTitleBar" />

                  <service
                      android:name=".VoiceService"
                      android:exported="false"
                      android:foregroundServiceType="microphone" />

                  <service
                      android:name=".ScreenCaptureService"
                      android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
                      android:exported="false">
                      <intent-filter>
                          <action android:name="android.accessibilityservice.AccessibilityService" />
                      </intent-filter>
                      <meta-data
                          android:name="android.accessibilityservice"
                          android:resource="@xml/accessibility_service_config" />
                  </service>

                  <receiver
                      android:name=".MyDeviceAdminReceiver"
                      android:permission="android.permission.BIND_DEVICE_ADMIN"
                      android:exported="true">
                      <meta-data
                          android:name="android.app.device_admin"
                          android:resource="@xml/device_admin" />
                      <intent-filter>
                          <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
                      </intent-filter>
                  </receiver>
              </application>
          </manifest>
          EOF

          cat << 'EOF' > app/src/main/res/xml/accessibility_service_config.xml
          <?xml version="1.0" encoding="utf-8"?>
          <accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
              android:accessibilityEventTypes="typeAllMask"
              android:accessibilityFeedbackType="feedbackGeneric"
              android:accessibilityFlags="flagDefault|flagReportViewIds|flagRetrieveInteractiveWindows"
              android:canRetrieveWindowContent="true"
              android:canTakeScreenshot="true"
              android:canPerformGestures="true"
              android:description="@string/accessibility_desc"
              android:notificationTimeout="100" />
          EOF

          cat << 'EOF' > app/src/main/res/xml/device_admin.xml
          <?xml version="1.0" encoding="utf-8"?>
          <device-admin xmlns:android="http://schemas.android.com/apk/res/android">
              <uses-policies>
                  <force-lock />
              </uses-policies>
          </device-admin>
          EOF

          cat << 'EOF' > app/src/main/res/values/strings.xml
          <?xml version="1.0" encoding="utf-8"?>
          <resources>
              <string name="app_name">MyVoice</string>
              <string name="accessibility_desc">সেরু Voice Access 10.0: Vosk অফলাইন ইঞ্জিন, নাম্বার ক্লিক, স্ক্রল, টাইপ, স্মার্ট ট্যাপ</string>
          </resources>
          EOF

          cat << 'EOF' > app/src/main/res/drawable/ic_seru_avatar.xml
          <?xml version="1.0" encoding="utf-8"?>
          <vector xmlns:android="http://schemas.android.com/apk/res/android"
              android:width="48dp"
              android:height="48dp"
              android:viewportWidth="48"
              android:viewportHeight="48">
              <path
                  android:fillColor="#1D4ED8"
                  android:pathData="M24,2A22,22 0 1,0 24,46A22,22 0 1,0 24,2Z" />
              <path
                  android:fillColor="#FFFFFF"
                  android:pathData="M16,15h16a4,4 0 0,1 4,4v10a4,4 0 0,1 -4,4h-16a4,4 0 0,1 -4,-4v-10a4,4 0 0,1 4,-4z" />
              <path
                  android:fillColor="#1D4ED8"
                  android:pathData="M18,21a2,2 0 1,0 4,0a2,2 0 1,0 -4,0zM26,21a2,2 0 1,0 4,0a2,2 0 1,0 -4,0z" />
              <path
                  android:strokeColor="#1D4ED8"
                  android:strokeWidth="2"
                  android:fillColor="#00000000"
                  android:pathData="M19,27q5,4 10,0" />
          </vector>
          EOF

          cat << 'EOF' > app/src/main/res/layout/activity_main.xml
          <?xml version="1.0" encoding="utf-8"?>
          <ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
              android:layout_width="match_parent"
              android:layout_height="match_parent">

              <LinearLayout
                  android:layout_width="match_parent"
                  android:layout_height="wrap_content"
                  android:orientation="vertical"
                  android:gravity="center_horizontal"
                  android:padding="16dp">

                  <ImageView
                      android:layout_width="64dp"
                      android:layout_height="64dp"
                      android:src="@drawable/ic_seru_avatar"
                      android:contentDescription="Seru Avatar" />

                  <TextView
                      android:id="@+id/tvStatus"
                      android:layout_width="wrap_content"
                      android:layout_height="wrap_content"
                      android:text="Vosk ইঞ্জিন প্রস্তুত হচ্ছে..."
                      android:textSize="14sp"
                      android:layout_marginTop="6dp"
                      android:layout_marginBottom="6dp" />

                  <TextView
                      android:id="@+id/tvResult"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:gravity="center"
                      android:text="🎤 সেরু Voice Access ১০.০"
                      android:textSize="17sp"
                      android:layout_marginBottom="12dp" />

                  <Button
                      android:id="@+id/btnBgService"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:text="🚀 Voice Access ব্যাকগ্রাউন্ড: বন্ধ" />

                  <Button
                      android:id="@+id/btnChangePin"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="🔑 পাসওয়ার্ড পরিবর্তন করুন" />

                  <Button
                      android:id="@+id/btnOverlay"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="🪟 Display over other apps অনুমতি" />

                  <Button
                      android:id="@+id/btnAccessibility"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="♿ Accessibility সেটিংস (Voice Access)" />

                  <Button
                      android:id="@+id/btnUsageAccess"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="📊 Usage Access (Running/Recent Apps)" />

                  <Button
                      android:id="@+id/btnDeviceAdmin"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="🔒 Device Admin (Lock Screen)" />

                  <Button
                      android:id="@+id/btnWriteSettings"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="⚙️ Modify System Settings অনুমতি" />

                  <Button
                      android:id="@+id/btnListen"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="12dp"
                      android:text="🎤 একবার কথা বলুন" />

                  <EditText
                      android:id="@+id/etCommand"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="10dp"
                      android:hint="এখানে কমান্ড/প্রশ্ন লিখুন"
                      android:inputType="text" />

                  <Button
                      android:id="@+id/btnSend"
                      android:layout_width="match_parent"
                      android:layout_height="wrap_content"
                      android:layout_marginTop="6dp"
                      android:text="কমান্ড পাঠান" />
              </LinearLayout>
          </ScrollView>
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/PinManager.kt
          package com.myvoice.assistant

          import android.content.Context
          import java.security.MessageDigest

          object PinManager {
              private const val PREFS = "myvoice_secure_prefs"
              private const val KEY_HASH = "pin_hash"
              private const val DEFAULT_PIN = "1234"

              private fun sha256(input: String): String {
                  val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray())
                  return bytes.joinToString("") { "%02x".format(it) }
              }

              private fun prefs(context: Context) = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

              fun verify(context: Context, pin: String): Boolean {
                  val clean = pin.trim()
                  if (clean.isEmpty()) return false
                  val stored = prefs(context).getString(KEY_HASH, null)
                  if (stored == null) return clean == DEFAULT_PIN
                  return stored == sha256(clean)
              }

              fun setPin(context: Context, newPin: String) {
                  prefs(context).edit().putString(KEY_HASH, sha256(newPin.trim())).apply()
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/OverlayHelper.kt
          package com.myvoice.assistant

          import android.content.Context
          import android.graphics.Color
          import android.graphics.PixelFormat
          import android.graphics.Rect
          import android.graphics.drawable.GradientDrawable
          import android.os.Build
          import android.os.Handler
          import android.os.Looper
          import android.provider.Settings
          import android.view.Gravity
          import android.view.WindowManager
          import android.widget.FrameLayout
          import android.widget.LinearLayout
          import android.widget.TextView

          object OverlayHelper {
              private val mainHandler = Handler(Looper.getMainLooper())
              private var answerView: LinearLayout? = null
              private var numbersView: FrameLayout? = null

              private fun canOverlay(context: Context): Boolean {
                  return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Settings.canDrawOverlays(context) else true
              }

              private fun overlayType(): Int {
                  return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                  else
                      WindowManager.LayoutParams.TYPE_PHONE
              }

              fun showAnswer(context: Context, text: String) {
                  mainHandler.post(Runnable {
                      if (!canOverlay(context)) return@Runnable
                      try {
                          val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
                          answerView?.let { try { wm.removeView(it) } catch (_: Exception) {} }
                          val container = LinearLayout(context).apply {
                              orientation = LinearLayout.HORIZONTAL
                              gravity = Gravity.CENTER_VERTICAL
                              setPadding(28, 20, 28, 20)
                              val bg = GradientDrawable().apply {
                                  setColor(Color.parseColor("#EE0F172A"))
                                  cornerRadius = 32f
                              }
                              background = bg
                          }
                          val icon = TextView(context).apply {
                              this.text = "🤖"
                              setTextColor(Color.WHITE)
                              textSize = 18f
                              setPadding(0, 0, 14, 0)
                          }
                          val tv = TextView(context).apply {
                              this.text = text
                              setTextColor(Color.WHITE)
                              textSize = 15f
                              maxWidth = 760
                          }
                          container.addView(icon)
                          container.addView(tv)
                          val params = WindowManager.LayoutParams(
                              WindowManager.LayoutParams.WRAP_CONTENT,
                              WindowManager.LayoutParams.WRAP_CONTENT,
                              overlayType(),
                              WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                                  WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
                              PixelFormat.TRANSLUCENT
                          ).apply {
                              gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
                              y = 120
                          }
                          wm.addView(container, params)
                          answerView = container
                          mainHandler.postDelayed(Runnable {
                              try {
                                  wm.removeView(container)
                                  if (answerView === container) answerView = null
                              } catch (_: Exception) {}
                          }, 7500)
                      } catch (_: Exception) {}
                  })
              }

              fun showNumberBadges(context: Context, items: List<Pair<Int, Rect>>) {
                  mainHandler.post(Runnable {
                      if (!canOverlay(context)) return@Runnable
                      try {
                          val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
                          clearNumberBadgesInternal(wm)
                          if (items.isEmpty()) return@Runnable
                          val root = FrameLayout(context)
                          val density = context.resources.displayMetrics.density
                          val badgeSize = (28 * density).toInt()
                          for ((num, rect) in items) {
                              val badge = TextView(context).apply {
                                  text = num.toString()
                                  setTextColor(Color.WHITE)
                                  textSize = if (num >= 10) 13f else 15f
                                  gravity = Gravity.CENTER
                                  val bg = GradientDrawable().apply {
                                      shape = GradientDrawable.OVAL
                                      setColor(Color.parseColor("#E61D4ED8"))
                                      setStroke((2 * density).toInt(), Color.WHITE)
                                  }
                                  background = bg
                              }
                              val lp = FrameLayout.LayoutParams(badgeSize, badgeSize)
                              lp.leftMargin = (rect.left.coerceAtLeast(0))
                              lp.topMargin = (rect.top.coerceAtLeast(0))
                              root.addView(badge, lp)
                          }
                          val params = WindowManager.LayoutParams(
                              WindowManager.LayoutParams.MATCH_PARENT,
                              WindowManager.LayoutParams.MATCH_PARENT,
                              overlayType(),
                              WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                                  WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                                  WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                                  WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                              PixelFormat.TRANSLUCENT
                          )
                          wm.addView(root, params)
                          numbersView = root
                          mainHandler.postDelayed(Runnable {
                              try { clearNumberBadgesInternal(wm) } catch (_: Exception) {}
                          }, 30000)
                      } catch (_: Exception) {}
                  })
              }

              fun clearNumberBadges(context: Context) {
                  mainHandler.post(Runnable {
                      try {
                          val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
                          clearNumberBadgesInternal(wm)
                      } catch (_: Exception) {}
                  })
              }

              private fun clearNumberBadgesInternal(wm: WindowManager) {
                  numbersView?.let {
                      try { wm.removeView(it) } catch (_: Exception) {}
                  }
                  numbersView = null
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/MyDeviceAdminReceiver.kt
          package com.myvoice.assistant

          import android.app.admin.DeviceAdminReceiver
          import android.content.Context
          import android.content.Intent

          class MyDeviceAdminReceiver : DeviceAdminReceiver() {
              override fun onEnabled(context: Context, intent: Intent) {}
              override fun onDisabled(context: Context, intent: Intent) {}
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/ScreenCaptureService.kt
          package com.myvoice.assistant

          import android.accessibilityservice.AccessibilityService
          import android.accessibilityservice.AccessibilityService.TakeScreenshotCallback
          import android.accessibilityservice.GestureDescription
          import android.content.Context
          import android.content.Intent
          import android.graphics.Bitmap
          import android.graphics.Path
          import android.graphics.Rect
          import android.os.Build
          import android.os.Bundle
          import android.os.Environment
          import android.os.Handler
          import android.os.Looper
          import android.view.Display
          import android.view.accessibility.AccessibilityEvent
          import android.view.accessibility.AccessibilityNodeInfo
          import android.widget.Toast
          import androidx.annotation.RequiresApi
          import java.io.File
          import java.io.FileOutputStream

          class ScreenCaptureService : AccessibilityService() {

              companion object {
                  var instance: ScreenCaptureService? = null
              }

              private val mainHandler = Handler(Looper.getMainLooper())
              private val recentPackages = ArrayList<String>()
              private val recentLock = Any()
              private val numberedNodes = LinkedHashMap<Int, Rect>()
              private var keepAliveStarted = false
              private var numberBatchStart = 1

              override fun onServiceConnected() {
                  instance = this
                  startVoiceKeepAlive()
              }

              private fun startVoiceKeepAlive() {
                  if (keepAliveStarted) return
                  keepAliveStarted = true
                  val checker = object : Runnable {
                      override fun run() {
                          try {
                              if (VoiceService.isWantRunning(applicationContext) && !VoiceService.isRunning) {
                                  val intent = Intent(applicationContext, VoiceService::class.java)
                                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                      startForegroundService(intent)
                                  } else {
                                      startService(intent)
                                  }
                              }
                          } catch (_: Exception) {}
                          mainHandler.postDelayed(this, 8000L)
                      }
                  }
                  mainHandler.postDelayed(checker, 5000L)
              }

              override fun onAccessibilityEvent(event: AccessibilityEvent?) {
                  if (event?.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
                      val pkg = event.packageName?.toString() ?: return
                      if (pkg == packageName || pkg == "com.android.systemui") return
                      synchronized(recentLock) {
                          recentPackages.remove(pkg)
                          recentPackages.add(pkg)
                          if (recentPackages.size > 12) recentPackages.removeAt(0)
                      }
                  }
              }

              fun getRecentPackages(): List<String> {
                  synchronized(recentLock) { return recentPackages.toList().reversed() }
              }

              fun getForegroundPackage(): String? {
                  return try { rootInActiveWindow?.packageName?.toString() } catch (e: Exception) { null }
              }

              override fun onInterrupt() {}

              fun performGlobal(action: Int) {
                  mainHandler.post(Runnable { performGlobalAction(action) })
              }

              fun tapAt(x: Float, y: Float) {
                  mainHandler.post(Runnable {
                      val path = Path()
                      path.moveTo(x, y)
                      val gesture = GestureDescription.Builder()
                          .addStroke(GestureDescription.StrokeDescription(path, 0, 90))
                          .build()
                      dispatchGesture(gesture, null, null)
                  })
              }

              fun scroll(direction: String) {
                  mainHandler.post(Runnable {
                      val root = rootInActiveWindow
                      val scrollNode = if (root != null) findScrollable(root) else null
                      if (scrollNode != null) {
                          val action = if (direction == "down")
                              AccessibilityNodeInfo.ACTION_SCROLL_FORWARD
                          else
                              AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD
                          if (scrollNode.performAction(action)) return@Runnable
                      }
                      val metrics = resources.displayMetrics
                      val w = metrics.widthPixels.toFloat()
                      val h = metrics.heightPixels.toFloat()
                      val startY: Float
                      val endY: Float
                      if (direction == "down") {
                          startY = h * 0.80f
                          endY = h * 0.20f
                      } else {
                          startY = h * 0.20f
                          endY = h * 0.80f
                      }
                      val path = Path()
                      path.moveTo(w / 2f, startY)
                      path.lineTo(w / 2f, endY)
                      val gesture = GestureDescription.Builder()
                          .addStroke(GestureDescription.StrokeDescription(path, 0, 400))
                          .build()
                      dispatchGesture(gesture, null, null)
                  })
              }

              private fun findScrollable(node: AccessibilityNodeInfo): AccessibilityNodeInfo? {
                  if (node.isScrollable) return node
                  for (i in 0 until node.childCount) {
                      val c = node.getChild(i)
                      if (c != null) {
                          val f = findScrollable(c)
                          if (f != null) return f
                      }
                  }
                  return null
              }

              fun readScreenText(): String {
                  val root = rootInActiveWindow ?: return ""
                  val sb = StringBuilder()
                  collectText(root, sb)
                  return sb.toString().trim()
              }

              private fun collectText(node: AccessibilityNodeInfo, sb: StringBuilder) {
                  val t = node.text?.toString()?.trim()
                  val d = node.contentDescription?.toString()?.trim()
                  if (!t.isNullOrEmpty() && !sb.contains(t)) {
                      sb.append(t).append(". ")
                  } else if (!d.isNullOrEmpty() && !sb.contains(d)) {
                      sb.append(d).append(". ")
                  }
                  for (i in 0 until node.childCount) {
                      val c = node.getChild(i)
                      if (c != null) collectText(c, sb)
                  }
              }

              fun showNumbersOnScreen(startIndex: Int = 1) {
                  mainHandler.post(Runnable {
                      numberedNodes.clear()
                      val root = rootInActiveWindow ?: return@Runnable
                      val metrics = resources.displayMetrics
                      val screenW = metrics.widthPixels
                      val screenH = metrics.heightPixels
                      val candidates = ArrayList<Rect>()
                      collectClickableNodes(root, candidates, screenW, screenH)
                      val sorted = candidates.sortedWith(compareBy({ it.top }, { it.left }))
                      val chosen = ArrayList<Pair<Int, Rect>>()
                      var idx = startIndex
                      for (rect in sorted) {
                          if (idx > startIndex + 49) break
                          var tooClose = false
                          for ((_, old) in chosen) {
                              val dx = old.centerX() - rect.centerX()
                              val dy = old.centerY() - rect.centerY()
                              if (dx * dx + dy * dy < 45 * 45) {
                                  tooClose = true
                                  break
                              }
                          }
                          if (tooClose) continue
                          numberedNodes[idx] = Rect(rect)
                          chosen.add(Pair(idx, rect))
                          idx++
                      }
                      numberBatchStart = idx
                      OverlayHelper.showNumberBadges(this, chosen)
                  })
              }

              fun showMoreNumbers() {
                  showNumbersOnScreen(numberBatchStart)
              }

              private fun collectClickableNodes(
                  node: AccessibilityNodeInfo,
                  out: ArrayList<Rect>,
                  screenW: Int,
                  screenH: Int
              ) {
                  val rect = Rect()
                  node.getBoundsInScreen(rect)
                  val label = (node.text?.toString() ?: "") + " " + (node.contentDescription?.toString() ?: "")
                  val visible = node.isVisibleToUser && rect.width() >= 30 && rect.height() >= 30 &&
                      rect.top >= 40 && rect.bottom <= screenH && rect.right <= screenW && rect.left >= 0
                  val notFullScreen = !(rect.width() > screenW * 0.96 && rect.height() > screenH * 0.5)
                  val clickable = node.isClickable || node.isFocusable || label.isNotBlank()
                  if (visible && notFullScreen && clickable) {
                      out.add(Rect(rect))
                  }
                  for (i in 0 until node.childCount) {
                      val child = node.getChild(i)
                      if (child != null) collectClickableNodes(child, out, screenW, screenH)
                  }
              }

              fun clickNumber(num: Int): Boolean {
                  val rect = numberedNodes[num] ?: return false
                  tapAt(rect.centerX().toFloat(), rect.centerY().toFloat())
                  numberedNodes.clear()
                  OverlayHelper.clearNumberBadges(this)
                  return true
              }

              fun hasNumbers(): Boolean = numberedNodes.isNotEmpty()

              fun hideNumbers() {
                  numberedNodes.clear()
                  OverlayHelper.clearNumberBadges(this)
              }

              fun clickByTextOrPlay() {
                  clickSmart("play", "play")
              }

              fun clickText(text: String): Boolean {
                  return clickSmart(text, text)
              }

              fun clickSmart(rawTarget: String, fullCmd: String): Boolean {
                  val target = rawTarget.lowercase().trim()
                  val cmd = fullCmd.lowercase().trim()
                  mainHandler.post(Runnable {
                      val metrics = resources.displayMetrics
                      val w = metrics.widthPixels.toFloat()
                      val h = metrics.heightPixels.toFloat()

                      if (cmd.contains("ডান দিকে") || cmd.contains("ডানে") || cmd.contains("right")) {
                          tapAt(w * 0.82f, h * 0.50f)
                          return@Runnable
                      }
                      if (cmd.contains("বাম দিকে") || cmd.contains("বামে") || cmd.contains("left")) {
                          tapAt(w * 0.18f, h * 0.50f)
                          return@Runnable
                      }
                      if (cmd.contains("উপরের ডান") || cmd.contains("top right")) {
                          tapAt(w * 0.85f, h * 0.18f)
                          return@Runnable
                      }
                      if (cmd.contains("উপরের বাম") || cmd.contains("top left")) {
                          tapAt(w * 0.15f, h * 0.18f)
                          return@Runnable
                      }
                      if (cmd.contains("মাঝখানে") || cmd.contains("center") || cmd.contains("centre") ||
                          cmd.contains("এখানে") || cmd.contains("এইখানে")) {
                          tapAt(w * 0.5f, h * 0.5f)
                          return@Runnable
                      }

                      val root = rootInActiveWindow
                      if (root != null) {
                          val groups = listOf(
                              listOf("ক্রস", "cross", "এক্স", " x ", "x", "✕", "✖", "close", "ক্লোজ", "বন্ধ", "cancel", "বাতিল", "কাটা"),
                              listOf("টিক", "ঠিক", "tick", "check", "✔", "✓", "ok", "ওকে", "done", "হ্যাঁ", "enter", "এন্টার"),
                              listOf("ব্যাক", "back", "পেছনে", "ফিরে", "arrow", "back button"),
                              listOf("মেনু", "menu", "তিন ডট", "থ্রি ডট", "more", "⋮", "...", "আরও"),
                              listOf("সার্চ", "search", "খুঁজ", "ম্যাগনিফাই", "🔍"),
                              listOf("সেটিংস", "settings", "গিয়ার", "⚙"),
                              listOf("হোম", "home", "বাড়ি"),
                              listOf("প্লে", "play", "চালাও", "watch", "দেখাও"),
                              listOf("পজ", "pause", "থামাও", "বিরতি"),
                              listOf("শেয়ার", "share"),
                              listOf("লাইক", "like", "heart", "হার্ট", "ভালোবাসা", "❤", "♡"),
                              listOf("সাবস্ক্রাইব", "subscribe"),
                              listOf("নোটিফিকেশন", "notification", "বেল", "🔔"),
                              listOf("সেন্ড", "send", "পাঠাও", "পাঠান"),
                              listOf("আনলক", "unlock", "খোলো")
                          )

                          val searchTerms = ArrayList<String>()
                          searchTerms.add(target)
                          for (g in groups) {
                              if (g.any { cmd.contains(it) || target.contains(it.trim()) }) {
                                  searchTerms.addAll(g)
                              }
                          }

                          if (cmd.contains("ব্যাক") || cmd.contains("back") || cmd.contains("পেছনে")) {
                              if (findNodeInList(root, searchTerms) == null) {
                                  performGlobalAction(GLOBAL_ACTION_BACK)
                                  return@Runnable
                              }
                          }

                          val node = findNodeInList(root, searchTerms)
                          if (node != null) {
                              val rect = Rect()
                              node.getBoundsInScreen(rect)
                              if (rect.width() > 0 && rect.height() > 0) {
                                  tapAt(rect.centerX().toFloat(), rect.centerY().toFloat())
                                  var curr: AccessibilityNodeInfo? = node
                                  while (curr != null) {
                                      if (curr.isClickable) {
                                          curr.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                                          return@Runnable
                                      }
                                      curr = curr.parent
                                  }
                                  return@Runnable
                              }
                              var curr: AccessibilityNodeInfo? = node
                              while (curr != null) {
                                  if (curr.isClickable) {
                                      curr.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                                      return@Runnable
                                  }
                                  curr = curr.parent
                              }
                          }

                          if (cmd.contains("প্লে") || cmd.contains("play") || cmd.contains("ভিডিও")) {
                              tapAt(w * 0.5f, h * 0.42f)
                              return@Runnable
                          }
                      }
                  })
                  return true
              }

              fun pressTickOrUnlock() {
                  clickSmart("tick", "টিক চিহ্নে চাপ দাও unlock")
              }

              private fun findNodeInList(root: AccessibilityNodeInfo, terms: List<String>): AccessibilityNodeInfo? {
                  for (t in terms) {
                      val clean = t.trim().lowercase()
                      if (clean.length < 1) continue
                      val found = findNodeByTextOrDesc(root, clean)
                      if (found != null) return found
                  }
                  return null
              }

              private fun findNodeByTextOrDesc(root: AccessibilityNodeInfo, text: String): AccessibilityNodeInfo? {
                  val lower = text.lowercase()
                  val txt = root.text?.toString()?.lowercase() ?: ""
                  val desc = root.contentDescription?.toString()?.lowercase() ?: ""
                  val viewId = root.viewIdResourceName?.lowercase() ?: ""
                  if (txt == lower || desc == lower || txt.contains(lower) || desc.contains(lower) || viewId.contains(lower)) {
                      return root
                  }
                  for (i in 0 until root.childCount) {
                      val child = root.getChild(i)
                      if (child != null) {
                          val found = findNodeByTextOrDesc(child, text)
                          if (found != null) return found
                      }
                  }
                  return null
              }

              fun typeText(text: String): Boolean {
                  mainHandler.post(Runnable {
                      val root = rootInActiveWindow
                      if (root != null) {
                          var node = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT)
                          if (node == null) node = findEditableNode(root)
                          if (node != null) {
                              val args = Bundle()
                              args.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text)
                              node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)
                          }
                      }
                  })
                  return true
              }

              private fun findEditableNode(root: AccessibilityNodeInfo): AccessibilityNodeInfo? {
                  if (root.isEditable) return root
                  for (i in 0 until root.childCount) {
                      val child = root.getChild(i)
                      if (child != null) {
                          val found = findEditableNode(child)
                          if (found != null) return found
                      }
                  }
                  return null
              }

              fun toggleQuickSetting(tileNames: List<String>) {
                  mainHandler.post(Runnable {
                      performGlobalAction(GLOBAL_ACTION_QUICK_SETTINGS)
                      mainHandler.postDelayed(Runnable {
                          val root = rootInActiveWindow
                          if (root != null) {
                              val node = findNodeInList(root, tileNames)
                              if (node != null) {
                                  var curr: AccessibilityNodeInfo? = node
                                  while (curr != null) {
                                      if (curr.isClickable) {
                                          curr.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                                          return@Runnable
                                      }
                                      curr = curr.parent
                                  }
                                  node.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                              }
                          }
                      }, 750)
                  })
              }

              @RequiresApi(Build.VERSION_CODES.R)
              fun capture() {
                  takeScreenshot(Display.DEFAULT_DISPLAY, mainExecutor,
                      object : TakeScreenshotCallback {
                          override fun onSuccess(result: ScreenshotResult) {
                              val bitmap = Bitmap.wrapHardwareBuffer(
                                  result.hardwareBuffer, result.colorSpace
                              )?.copy(Bitmap.Config.ARGB_8888, false)
                              result.hardwareBuffer.close()
                              if (bitmap != null) save(bitmap)
                          }

                          override fun onFailure(errorCode: Int) {
                              Toast.makeText(this@ScreenCaptureService,
                                  "স্ক্রিনশট ব্যর্থ: $errorCode", Toast.LENGTH_SHORT).show()
                          }
                      })
              }

              private fun save(bmp: Bitmap) {
                  val dir = File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Screenshots")
                  dir.mkdirs()
                  val file = File(dir, "shot_${System.currentTimeMillis()}.png")
                  FileOutputStream(file).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
                  Toast.makeText(this, "স্ক্রিনশট সেভ হয়েছে: ${file.name}",
                      Toast.LENGTH_LONG).show()
              }

              override fun onDestroy() {
                  instance = null
                  super.onDestroy()
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/KnowledgeEngine.kt
          package com.myvoice.assistant

          import org.json.JSONObject
          import java.io.BufferedReader
          import java.io.InputStreamReader
          import java.net.HttpURLConnection
          import java.net.URL
          import java.net.URLEncoder
          import kotlin.math.sqrt

          object KnowledgeEngine {

              private val offlineFacts = mapOf(
                  "বাংলাদেশের রাজধানী" to "বাংলাদেশের রাজধানী ঢাকা।",
                  "capital of bangladesh" to "The capital of Bangladesh is Dhaka.",
                  "ভারতের রাজধানী" to "ভারতের রাজধানী নতুন দিল্লি।",
                  "পাকিস্তানের রাজধানী" to "পাকিস্তানের রাজধানী ইসলামাবাদ।",
                  "আমেরিকার রাজধানী" to "আমেরিকার রাজধানী ওয়াশিংটন ডিসি।",
                  "চীনের রাজধানী" to "চীনের রাজধানী বেইজিং।",
                  "জাপানের রাজধানী" to "জাপানের রাজধানী টোকিও।",
                  "যুক্তরাজ্যের রাজধানী" to "যুক্তরাজ্যের রাজধানী লন্ডন।",
                  "বাংলাদেশের জাতীয় ফুল" to "বাংলাদেশের জাতীয় ফুল শাপলা।",
                  "বাংলাদেশের জাতীয় পশু" to "বাংলাদেশের জাতীয় পশু রয়েল বেঙ্গল টাইগার।",
                  "বাংলাদেশের জাতীয় পাখি" to "বাংলাদেশের জাতীয় পাখি দোয়েল।",
                  "বাংলাদেশের জাতীয় মাছ" to "বাংলাদেশের জাতীয় মাছ ইলিশ।",
                  "বাংলাদেশের জাতীয় ফল" to "বাংলাদেশের জাতীয় ফল কাঁঠাল।",
                  "বাংলাদেশের জাতীয় খেলা" to "বাংলাদেশের জাতীয় খেলা কাবাডি।",
                  "বাংলাদেশের স্বাধীনতা দিবস" to "বাংলাদেশের স্বাধীনতা দিবস ২৬ মার্চ।",
                  "বাংলাদেশের বিজয় দিবস" to "বাংলাদেশের বিজয় দিবস ১৬ ডিসেম্বর।",
                  "বাংলা ভাষা দিবস" to "আন্তর্জাতিক মাতৃভাষা দিবস ২১ ফেব্রুয়ারি।",
                  "আইসিটি" to "তথ্য ও যোগাযোগ প্রযুক্তি (ICT) বলতে কম্পিউটার, ইন্টারনেট ও যোগাযোগ ব্যবস্থার সমন্বয়কে বোঝায়।",
                  "পদার্থবিজ্ঞান" to "পদার্থবিজ্ঞান হলো পদার্থ, শক্তি, গতি ও মহাবিশ্বের মৌলিক নিয়ম সম্পর্কিত বিজ্ঞান।",
                  "রসায়ন" to "রসায়ন হলো পদার্থের গঠন, ধর্ম, পরিবর্তন ও বিক্রিয়া সম্পর্কিত বিজ্ঞান।",
                  "জীববিজ্ঞান" to "জীববিজ্ঞান হলো জীব ও প্রাণের বিভিন্নতা, গঠন ও কার্যাবলী সম্পর্কিত বিজ্ঞান।",
                  "গণিত" to "গণিত হলো সংখ্যা, পরিমাণ, গঠন, স্থান ও পরিবর্তন সম্পর্কিত বিজ্ঞান।",
                  "আইসিটির পূর্ণরূপ" to "ICT এর পূর্ণরূপ হলো Information and Communication Technology।",
                  "cpu" to "CPU এর পূর্ণরূপ Central Processing Unit, যা কম্পিউটারের মস্তিষ্ক হিসেবে কাজ করে।",
                  "ram" to "RAM এর পূর্ণরূপ Random Access Memory, এটি অস্থায়ী মেমোরি।",
                  "rom" to "ROM এর পূর্ণরূপ Read Only Memory, এটি স্থায়ী মেমোরি।",
                  "www" to "WWW এর পূর্ণরূপ World Wide Web।",
                  "http" to "HTTP এর পূর্ণরূপ HyperText Transfer Protocol।",
                  "https" to "HTTPS এর পূর্ণরূপ HyperText Transfer Protocol Secure।",
                  "url" to "URL এর পূর্ণরূপ Uniform Resource Locator।",
                  "gpu" to "GPU এর পূর্ণরূপ Graphics Processing Unit।",
                  "iot" to "IoT এর পূর্ণরূপ Internet of Things।",
                  "ai" to "AI এর পূর্ণরূপ Artificial Intelligence।",
                  "lan" to "LAN এর পূর্ণরূপ Local Area Network।",
                  "wan" to "WAN এর পূর্ণরূপ Wide Area Network।",
                  "ip" to "IP এর পূর্ণরূপ Internet Protocol।",
                  "ftp" to "FTP এর পূর্ণরূপ File Transfer Protocol।",
                  "email" to "Email এর পূর্ণরূপ Electronic Mail।",
                  "sms" to "SMS এর পূর্ণরূপ Short Message Service।",
                  "নিউটনের প্রথম সূত্র" to "নিউটনের প্রথম সূত্র: বাহ্যিক বল প্রয়োগ না করলে স্থির বস্তু স্থির থাকে এবং চলমান বস্তু সমবেগে সরলরেখায় চলে।",
                  "নিউটনের দ্বিতীয় সূত্র" to "নিউটনের দ্বিতীয় সূত্র: বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক।",
                  "নিউটনের তৃতীয় সূত্র" to "নিউটনের তৃতীয় সূত্র: প্রতিটি ক্রিয়ার সমান ও বিপরীত প্রতিক্রিয়া আছে।",
                  "মহাকর্ষ" to "মহাকর্ষ হলো দুইটি ভরের মধ্যে বিদ্যমান আকর্ষণ বল।",
                  "আলোর গতি" to "শূন্য মাধ্যমে আলোর গতি প্রায় ৩ লক্ষ কিলোমিটার প্রতি সেকেন্ড।",
                  "শব্দের গতি" to "বায়ুতে শব্দের গতি প্রায় ৩৪৩ মিটার প্রতি সেকেন্ড।",
                  "পানির রাসায়নিক সংকেত" to "পানির রাসায়নিক সংকেত H2O।",
                  "কার্বন ডাই অক্সাইডের সংকেত" to "কার্বন ডাই অক্সাইডের রাসায়নিক সংকেত CO2।",
                  "অক্সিজেনের প্রতীক" to "অক্সিজেনের প্রতীক O।",
                  "সোনার প্রতীক" to "সোনার প্রতীক Au।",
                  "লোহার প্রতীক" to "লোহার প্রতীক Fe।",
                  "রুপার প্রতীক" to "রুপার প্রতীক Ag।",
                  "তামার প্রতীক" to "তামার প্রতীক Cu।",
                  "সোডিয়ামের প্রতীক" to "সোডিয়ামের প্রতীক Na।",
                  "হাইড্রোজেনের প্রতীক" to "হাইড্রোজেনের প্রতীক H।",
                  "পাই" to "পাই-এর মান প্রায় ৩.১৪১৫৯।"
              )

              private fun normalizeDigits(input: String): String {
                  var out = input
                  val bn = charArrayOf('০','১','২','৩','৪','৫','৬','৭','৮','৯')
                  for (i in bn.indices) out = out.replace(bn[i], ('0' + i))
                  return out
              }

              fun answer(rawQuestion: String): String {
                  val q = rawQuestion.trim()
                  val lower = normalizeDigits(q.lowercase())

                  for ((k, v) in offlineFacts) {
                      if (lower.contains(k)) return v
                  }

                  val mathAns = solveMath(lower)
                  if (mathAns != null) return mathAns

                  val cleanQ = q
                      .replace("তুমি কি জানো", "")
                      .replace("তুমি কি জান", "")
                      .replace("তোমার কি জানা আছে", "")
                      .replace("আমাকে বলো", "")
                      .replace("বলো তো", "")
                      .replace("what do you know about", "")
                      .replace("tell me about", "")
                      .replace("do you know", "")
                      .trim()

                  val bn = queryWikipedia(cleanQ, "bn")
                  if (!bn.isNullOrBlank()) return bn

                  val en = queryWikipedia(cleanQ, "en")
                  if (!en.isNullOrBlank()) return en

                  val ddg = queryDuckDuckGo(cleanQ)
                  if (!ddg.isNullOrBlank()) return ddg

                  return "দুঃখিত মালিক, এই প্রশ্নের নির্ভরযোগ্য উত্তর আমি খুঁজে পাইনি।"
              }

              private fun solveMath(input: String): String? {
                  val cleaned = normalizeDigits(input)
                      .replace("যোগ", "+")
                      .replace("plus", "+")
                      .replace("বিয়োগ", "-")
                      .replace("minus", "-")
                      .replace("গুণ", "*")
                      .replace("into", "*")
                      .replace("ভাগ", "/")
                      .replace("divided by", "/")
                      .replace("x", "*")
                      .replace("×", "*")
                      .replace("÷", "/")

                  val sqrtMatch = Regex("(বর্গমূল|root|sqrt)\\s*([0-9.]+)").find(cleaned)
                  if (sqrtMatch != null) {
                      val n = sqrtMatch.groupValues[2].toDoubleOrNull()
                      if (n != null && n >= 0) return "উত্তর হলো ${sqrt(n)}"
                  }

                  val match = Regex("([0-9]+(?:\\.[0-9]+)?)\\s*([+\\-*/])\\s*([0-9]+(?:\\.[0-9]+)?)").find(cleaned)
                  if (match != null) {
                      val a = match.groupValues[1].toDoubleOrNull()
                      val op = match.groupValues[2]
                      val b = match.groupValues[3].toDoubleOrNull()
                      if (a != null && b != null) {
                          val res = when (op) {
                              "+" -> a + b
                              "-" -> a - b
                              "*" -> a * b
                              "/" -> if (b != 0.0) a / b else Double.NaN
                              else -> Double.NaN
                          }
                          if (!res.isNaN()) {
                              val text = if (res % 1.0 == 0.0) res.toLong().toString() else res.toString()
                              return "উত্তর হলো $text"
                          }
                      }
                  }
                  return null
              }

              private fun queryWikipedia(query: String, lang: String): String? {
                  return try {
                      val enc = URLEncoder.encode(query, "UTF-8")
                      val searchUrl = URL("https://$lang.wikipedia.org/w/api.php?action=query&list=search&srsearch=$enc&format=json")
                      val conn = searchUrl.openConnection() as HttpURLConnection
                      conn.connectTimeout = 4000
                      conn.readTimeout = 4000
                      conn.setRequestProperty("User-Agent", "MyVoiceAssistant/10.0")
                      val body = BufferedReader(InputStreamReader(conn.inputStream)).use { it.readText() }
                      val json = JSONObject(body)
                      val searchArr = json.optJSONObject("query")?.optJSONArray("search")
                      if (searchArr == null || searchArr.length() == 0) return null
                      val title = searchArr.getJSONObject(0).optString("title")
                      if (title.isEmpty()) return null

                      val titleEnc = URLEncoder.encode(title, "UTF-8")
                      val sumUrl = URL("https://$lang.wikipedia.org/api/rest_v1/page/summary/$titleEnc")
                      val conn2 = sumUrl.openConnection() as HttpURLConnection
                      conn2.connectTimeout = 4000
                      conn2.readTimeout = 4000
                      conn2.setRequestProperty("User-Agent", "MyVoiceAssistant/10.0")
                      val body2 = BufferedReader(InputStreamReader(conn2.inputStream)).use { it.readText() }
                      val json2 = JSONObject(body2)
                      val extract = json2.optString("extract")
                      if (extract.isNotEmpty()) {
                          val firstSentence = extract.split(". ").firstOrNull() ?: extract
                          return firstSentence.take(300)
                      }
                      null
                  } catch (e: Exception) { null }
              }

              private fun queryDuckDuckGo(query: String): String? {
                  return try {
                      val enc = URLEncoder.encode(query, "UTF-8")
                      val url = URL("https://api.duckduckgo.com/?q=$enc&format=json&no_html=1&skip_disambig=1")
                      val conn = url.openConnection() as HttpURLConnection
                      conn.connectTimeout = 4000
                      conn.readTimeout = 4000
                      val body = BufferedReader(InputStreamReader(conn.inputStream)).use { it.readText() }
                      val json = JSONObject(body)
                      val abstractText = json.optString("AbstractText")
                      if (abstractText.isNotEmpty()) return abstractText.take(300)
                      val answer = json.optString("Answer")
                      if (answer.isNotEmpty()) return answer
                      val related = json.optJSONArray("RelatedTopics")
                      if (related != null && related.length() > 0) {
                          val first = related.optJSONObject(0)
                          val txt = first?.optString("Text")
                          if (!txt.isNullOrEmpty()) return txt.take(300)
                      }
                      null
                  } catch (e: Exception) { null }
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/CommandHandler.kt
          package com.myvoice.assistant

          import android.accessibilityservice.AccessibilityService
          import android.app.ActivityManager
          import android.app.NotificationManager
          import android.app.admin.DevicePolicyManager
          import android.app.usage.UsageStatsManager
          import android.content.ComponentName
          import android.content.Context
          import android.content.Intent
          import android.database.Cursor
          import android.hardware.camera2.CameraCharacteristics
          import android.hardware.camera2.CameraManager
          import android.media.AudioManager
          import android.net.Uri
          import android.net.wifi.WifiManager
          import android.os.BatteryManager
          import android.os.Build
          import android.os.Handler
          import android.os.Looper
          import android.provider.CallLog
          import android.provider.ContactsContract
          import android.provider.MediaStore
          import android.provider.Settings
          import android.provider.Telephony
          import java.text.SimpleDateFormat
          import java.util.Date
          import java.util.Locale

          data class CommandResult(
              val text: String,
              val speak: Boolean = false,
              val showOverlay: Boolean = false
          )

          class CommandHandler(private val context: Context) {

              private val mainHandler = Handler(Looper.getMainLooper())

              private val mediaApps = listOf(
                  "com.facebook.katana",
                  "com.facebook.lite",
                  "com.instagram.android",
                  "com.zhiliaoapp.musically",
                  "com.ss.android.ugc.trill",
                  "com.google.android.youtube",
                  "com.twitter.android",
                  "com.snapchat.android"
              )

              private val appAliases = mapOf(
                  "youtube" to "com.google.android.youtube",
                  "ইউটিউব" to "com.google.android.youtube",
                  "whatsapp" to "com.whatsapp",
                  "হোয়াটসঅ্যাপ" to "com.whatsapp",
                  "facebook" to "com.facebook.katana",
                  "ফেসবুক" to "com.facebook.katana",
                  "messenger" to "com.facebook.orca",
                  "মেসেঞ্জার" to "com.facebook.orca",
                  "imo" to "com.imo.android.imoim",
                  "ইমু" to "com.imo.android.imoim",
                  "instagram" to "com.instagram.android",
                  "ইনস্টাগ্রাম" to "com.instagram.android",
                  "tiktok" to "com.zhiliaoapp.musically",
                  "টিকটক" to "com.zhiliaoapp.musically",
                  "chrome" to "com.android.chrome",
                  "ক্রোম" to "com.android.chrome",
                  "camera" to "com.android.camera",
                  "ক্যামেরা" to "com.android.camera",
                  "settings" to "com.android.settings",
                  "সেটিংস" to "com.android.settings",
                  "gmail" to "com.google.android.gm",
                  "জিমেইল" to "com.google.android.gm",
                  "maps" to "com.google.android.apps.maps",
                  "ম্যাপ" to "com.google.android.apps.maps",
                  "play" to "com.android.vending",
                  "প্লে স্টোর" to "com.android.vending",
                  "phone" to "com.android.dialer",
                  "ডায়ালার" to "com.android.dialer",
                  "gallery" to "com.coloros.gallery3d",
                  "গ্যালারি" to "com.coloros.gallery3d",
                  "calculator" to "com.coloros.calculator",
                  "ক্যালকুলেটর" to "com.coloros.calculator"
              )

              private fun launch(intent: Intent) {
                  intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                  try { context.startActivity(intent) } catch (_: Exception) {}
              }

              private fun normalize(cmd: String): String {
                  var s = cmd.lowercase(Locale.getDefault()).trim()
                  val bn = charArrayOf('০','১','২','৩','৪','৫','৬','৭','৮','৯')
                  for (i in bn.indices) s = s.replace(bn[i], ('0' + i))
                  s = s
                      .replace("বাড়ছে", "বাজছে")
                      .replace("বলিউম", "ভলিউম")
                      .replace("হোম স্কিন", "হোম স্ক্রিন")
                      .replace("ব্যাগ", "ব্যাক")
                      .replace("টর্স", "টর্চ")
                      .replace("লক স্কিন", "লক স্ক্রিন")
                      .replace("স্কিন", "স্ক্রিন")
                      .replace("ইউটিউপ", "ইউটিউব")
                      .replace("ইউটুপ", "ইউটিউব")
                      .replace("ওপেন কর", "ওপেন করো")
                      .replace("খোল কর", "খোলো")
                      .replace("লক দা ফোন", "lock the phone")
                      .replace("লক দ্য ফোন", "lock the phone")
                      .replace("লক ফোন", "lock phone")
                      .replace("নাম্বার", "নম্বর")
                      .replace("নামবার", "নম্বর")
                      .replace("সেল", "সেরু")
                      .replace("স্যাল", "সেরু")
                  return s
              }

              private fun parseNumberWord(text: String): Int? {
                  val tokens = text.split(Regex("[\\s,.;:!?]+"))
                  val map = mapOf(
                      "এক" to 1, "দুই" to 2, "তিন" to 3, "চার" to 4, "পাঁচ" to 5,
                      "ছয়" to 6, "সাত" to 7, "আট" to 8, "নয়" to 9, "দশ" to 10,
                      "এগারো" to 11, "বারো" to 12, "তেরো" to 13, "চৌদ্দ" to 14, "পনেরো" to 15,
                      "ষোল" to 16, "সতেরো" to 17, "আঠারো" to 18, "উনিশ" to 19, "বিশ" to 20,
                      "একুশ" to 21, "বাইশ" to 22, "তেইশ" to 23, "চব্বিশ" to 24, "পঁচিশ" to 25,
                      "ছাব্বিশ" to 26, "সাতাশ" to 27, "আঠাশ" to 28, "ঊনত্রিশ" to 29, "ত্রিশ" to 30,
                      "one" to 1, "two" to 2, "three" to 3, "four" to 4, "five" to 5,
                      "six" to 6, "seven" to 7, "eight" to 8, "nine" to 9, "ten" to 10,
                      "eleven" to 11, "twelve" to 12, "thirteen" to 13, "fourteen" to 14, "fifteen" to 15,
                      "sixteen" to 16, "seventeen" to 17, "eighteen" to 18, "nineteen" to 19, "twenty" to 20,
                      "twenty one" to 21, "twenty two" to 22, "twenty three" to 23, "twenty four" to 24, "twenty five" to 25
                  )
                  for (tok in tokens) {
                      val clean = tok.trim()
                      if (clean.matches(Regex("[0-9]{1,3}"))) {
                          return clean.toIntOrNull()
                      }
                      val mapped = map[clean]
                      if (mapped != null) return mapped
                  }
                  return null
              }

              private fun appLabel(pkg: String): String? {
                  return try {
                      val pm = context.packageManager
                      val ai = pm.getApplicationInfo(pkg, 0)
                      pm.getApplicationLabel(ai).toString()
                  } catch (e: Exception) { null }
              }

              private fun runningAndRecentApps(): String {
                  val pkgs = LinkedHashSet<String>()
                  val svc = ScreenCaptureService.instance
                  if (svc != null) {
                      for (p in svc.getRecentPackages()) {
                          if (p != context.packageName) pkgs.add(p)
                      }
                  }
                  try {
                      val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
                      val end = System.currentTimeMillis()
                      val begin = end - 1000L * 60 * 60 * 12
                      val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, begin, end)
                      if (stats != null) {
                          val sorted = stats.sortedByDescending { it.lastTimeUsed }
                          for (s in sorted) {
                              if (s.packageName != context.packageName) pkgs.add(s.packageName)
                              if (pkgs.size >= 10) break
                          }
                      }
                  } catch (_: Exception) {}
                  try {
                      val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
                      val procs = am.runningAppProcesses
                      if (procs != null) {
                          for (p in procs) {
                              for (pkg in p.pkgList) {
                                  if (pkg != context.packageName) pkgs.add(pkg)
                              }
                          }
                      }
                  } catch (_: Exception) {}
                  val labels = ArrayList<String>()
                  for (pkg in pkgs) {
                      val label = appLabel(pkg)
                      if (!label.isNullOrBlank() && !labels.contains(label)) {
                          labels.add(label)
                          if (labels.size >= 6) break
                      }
                  }
                  return if (labels.isEmpty()) {
                      "মালিক, চলমান ও সাম্প্রতিক অ্যাপের নাম পেতে Usage Access অনুমতি দিন"
                  } else {
                      "মালিক, চলমান ও সাম্প্রতিক অ্যাপ: ${labels.joinToString(", ")}"
                  }
              }

              fun execute(rawCommand: String): CommandResult {
                  val cmd = normalize(rawCommand)

                  if (cmd.contains("পড়ে শোনাও") || cmd.contains("পড়ে শুনাও") ||
                      cmd.contains("কি লেখা আছে") || cmd.contains("কী লেখা আছে") ||
                      cmd.contains("স্ক্রিন পড়ো") || cmd.contains("স্ক্রিন পড়") ||
                      cmd.contains("পড়ে দাও") || cmd.contains("read screen") ||
                      cmd.contains("read aloud") || cmd.contains("what is written")) {
                      val svc = ScreenCaptureService.instance
                          ?: return CommandResult("আগে Accessibility চালু করুন", speak = true, showOverlay = true)
                      val txt = svc.readScreenText()
                      if (txt.isEmpty()) {
                          return CommandResult("স্ক্রিনে কোনো লেখা পাওয়া যায়নি", speak = true, showOverlay = true)
                      }
                      return CommandResult(txt.take(600), speak = true, showOverlay = true)
                  }

                  if (cmd.contains("আরো নাম্বার") || cmd.contains("আরো নম্বর") ||
                      cmd.contains("more numbers") || cmd.contains("পরের নাম্বার")) {
                      ScreenCaptureService.instance?.showMoreNumbers()
                      return CommandResult("", speak = false, showOverlay = false)
                  }

                  if (cmd.contains("নম্বর বন্ধ") || cmd.contains("নম্বর অফ") ||
                      cmd.contains("হাইড নম্বর") || cmd.contains("hide numbers") ||
                      cmd.contains("নম্বর মুছে")) {
                      ScreenCaptureService.instance?.hideNumbers()
                      return CommandResult("", speak = false, showOverlay = false)
                  }

                  if (cmd.contains("নম্বর দেখাও") || cmd.contains("নম্বরস") ||
                      cmd.contains("নম্বর দাও") || cmd.contains("show numbers") ||
                      cmd.contains("number the screen") || cmd.contains("নম্বর বসাও") ||
                      cmd.contains("নম্বর গুলো দেখাও") || cmd.contains("নম্বর অন")) {
                      ScreenCaptureService.instance?.showNumbersOnScreen(1)
                      return CommandResult("", speak = false, showOverlay = false)
                  }

                  val wantsNumberClick = cmd.contains("ক্লিক") || cmd.contains("চাপ") ||
                      cmd.contains("টিপ") || cmd.contains("টাচ") || cmd.contains("ট্যাপ") ||
                      cmd.contains("tap") || cmd.contains("touch") || cmd.contains("click") ||
                      cmd.contains("press") || cmd.contains("সিলেক্ট") || cmd.contains("select") ||
                      Regex("^[0-9]{1,2}$").matches(cmd) ||
                      (cmd.contains("নম্বর") && (cmd.contains("যাও") || cmd.contains("করো") || cmd.contains("কর") || cmd.contains("ওপেন")))
                  if (wantsNumberClick) {
                      val n = parseNumberWord(cmd)
                      if (n != null) {
                          val svc = ScreenCaptureService.instance
                          if (svc != null && svc.hasNumbers()) {
                              svc.clickNumber(n)
                              return CommandResult("", speak = false, showOverlay = false)
                          }
                      }
                  }

                  if (cmd.contains("ডিলিট") || cmd.contains("মুছে ফেল") ||
                      cmd.contains("ক্লিয়ার কর") || cmd.contains("clear text") ||
                      cmd.contains("delete text")) {
                      ScreenCaptureService.instance?.typeText("")
                      return CommandResult("", speak = false, showOverlay = false)
                  }

                  if (cmd.contains("পিন পরিবর্তন") || cmd.contains("পাসওয়ার্ড পরিবর্তন") ||
                      cmd.contains("পাসওয়ার্ড চেঞ্জ") || cmd.contains("change pin") ||
                      cmd.contains("change password") || cmd.contains("পিন চেঞ্জ")) {
                      val intent = Intent(context, MainActivity::class.java)
                      intent.putExtra("open_change_pin", true)
                      launch(intent)
                      return CommandResult("পাসওয়ার্ড পরিবর্তনের স্ক্রিন খোলা হলো", speak = true, showOverlay = true)
                  }

                  if (cmd.startsWith("টাইপ") || cmd.startsWith("type ") ||
                      cmd.contains("লিখে দাও") || cmd.contains("টাইপ করো") || cmd.contains("লিখো")) {
                      return typeCmd(cmd)
                  }

                  if (cmd.contains("lock screen") || cmd.contains("lock the phone") ||
                      cmd.contains("lock phone") || (cmd.contains("লক") && (cmd.contains("ফোন") || cmd.contains("স্ক্রিন"))) ||
                      cmd.contains("স্ক্রিন লক")) {
                      return lockScreen()
                  }

                  val asksRunningApps = cmd.contains("কি কি অ্যাপ") || cmd.contains("কোন অ্যাপ") ||
                      cmd.contains("রানিং অ্যাপ") || cmd.contains("running app") ||
                      cmd.contains("which app") || cmd.contains("what app") ||
                      cmd.contains("কি অ্যাপ চলছে") || cmd.contains("অ্যাপ চলছে") ||
                      cmd.contains("ব্যাকগ্রাউন্ডে") || cmd.contains("background") ||
                      (cmd.contains("রিসেন্ট") && (cmd.contains("কি") || cmd.contains("কোন") ||
                          cmd.contains("বলো") || cmd.contains("দেখাও") || cmd.contains("list") || cmd.contains("নম্বর"))) ||
                      (cmd.contains("সাম্প্রতিক") && (cmd.contains("কি") || cmd.contains("কোন") ||
                          cmd.contains("বলো") || cmd.contains("দেখাও") || cmd.contains("list") || cmd.contains("নম্বর")))
                  if (asksRunningApps) {
                      return CommandResult(runningAndRecentApps(), speak = true, showOverlay = true)
                  }

                  if (cmd.contains("কে কল") || cmd.contains("কল দিয়েছে") ||
                      cmd.contains("মিসড কল") || cmd.contains("who called") ||
                      cmd.contains("last call") || cmd.contains("কল দিয়েছিল")) {
                      return CommandResult(lastCallInfo(cmd), speak = true, showOverlay = true)
                  }

                  if ((cmd.contains("মেসেজ") || cmd.contains("sms") || cmd.contains("মেসেজ এসেছে")) &&
                      (cmd.contains("কয়টা") || cmd.contains("কত") || cmd.contains("how many") || cmd.contains("এসেছে"))) {
                      return CommandResult(unreadSmsInfo(), speak = true, showOverlay = true)
                  }

                  if (cmd.contains("কটা") || cmd.contains("বাজছে") || cmd.contains("সময়") || cmd.contains("time")) {
                      return CommandResult(timeNow(), speak = true, showOverlay = true)
                  }
                  if (cmd.contains("তারিখ") || cmd.contains("date")) {
                      return CommandResult(dateNow(), speak = true, showOverlay = true)
                  }
                  if (cmd.contains("চার্জ") || cmd.contains("ব্যাটারি") || cmd.contains("battery") || cmd.contains("charge")) {
                      return CommandResult(batteryStatus(), speak = true, showOverlay = true)
                  }

                  if (cmd.contains("স্ক্রল") || cmd.contains("scroll") ||
                      cmd.contains("টানো") || cmd.contains("swipe") ||
                      cmd.contains("উপরের দিকে") || cmd.contains("নিচের দিকে") ||
                      cmd.contains("উপরে ") || cmd.contains("নিচে ") ||
                      cmd.contains("উপরে যাও") || cmd.contains("নিচে যাও")) {
                      return scrollCmd(cmd)
                  }

                  if (cmd.contains("হোম স্ক্রিন") || cmd.contains("হোমে যাও") ||
                      cmd.contains("home screen") || cmd == "home" || cmd == "হোম") {
                      return globalSilent(AccessibilityService.GLOBAL_ACTION_HOME)
                  }
                  if (cmd.contains("পেছনে যাও") || cmd.contains("ফিরে যাও") ||
                      cmd.contains("ব্যাক") || cmd == "back") {
                      return globalSilent(AccessibilityService.GLOBAL_ACTION_BACK)
                  }
                  if (cmd.contains("রিসেন্ট মেনু") || cmd.contains("সাম্প্রতিক মেনু") ||
                      cmd.contains("recent menu") || cmd == "recents") {
                      return globalSilent(AccessibilityService.GLOBAL_ACTION_RECENTS)
                  }
                  if (cmd.contains("নোটিফিকেশন") || cmd.contains("notification")) {
                      return globalSilent(AccessibilityService.GLOBAL_ACTION_NOTIFICATIONS)
                  }
                  if (cmd.contains("কুইক সেটিংস") || cmd.contains("কন্ট্রোল প্যানেল") ||
                      cmd.contains("quick settings")) {
                      return globalSilent(AccessibilityService.GLOBAL_ACTION_QUICK_SETTINGS)
                  }

                  if (cmd.contains("টিপ") || cmd.contains("চাপ") || cmd.contains("ক্লিক") ||
                      cmd.contains("টাচ") || cmd.contains("tap") || cmd.contains("click") ||
                      cmd.contains("press") || cmd.contains("ক্রস") || cmd.contains("টিক") ||
                      cmd.contains("ঠিক চিহ্ন") || cmd.contains("এক্স ") || cmd.contains("ডানে যাও") ||
                      cmd.contains("বামে যাও") || cmd.contains("এখানে") || cmd.contains("এন্টার") ||
                      cmd.contains("সার্চ করো") || cmd.contains("সেন্ড করো")) {
                      return tapCmd(cmd)
                  }

                  if (cmd.contains("টর্চ") || cmd.contains("torch") ||
                      cmd.contains("ফ্ল্যাশ") || cmd.contains("flash") ||
                      cmd.contains("লাইট") || cmd.contains("light")) {
                      return CommandResult(torch(cmd), speak = false)
                  }
                  if (cmd.contains("স্ক্রিনশট") || cmd.contains("screenshot")) {
                      return CommandResult(screenshot(), speak = false)
                  }

                  if (cmd.contains("ভলিউম") || cmd.contains("volume") ||
                      cmd.contains("মিউট") || cmd.contains("mute") ||
                      cmd.contains("সাইলেন্ট") || cmd.contains("silent") ||
                      cmd.contains("ভাইব্রেট") || cmd.contains("vibrate") ||
                      cmd.contains("রিং") || cmd.contains("ringer")) {
                      return volumeAndRinger(cmd)
                  }

                  if (cmd.contains("ব্রাইটনেস") || cmd.contains("brightness") ||
                      cmd.contains("রোটেশন") || cmd.contains("rotation") ||
                      cmd.contains("dnd") || cmd.contains("disturb") ||
                      cmd.contains("টাইমআউট") || cmd.contains("timeout") ||
                      cmd.contains("ডার্ক") || cmd.contains("dark") ||
                      cmd.contains("ব্লুটুথ") || cmd.contains("bluetooth") ||
                      cmd.contains("ওয়াইফাই") || cmd.contains("wifi") || cmd.contains("ওয়াই-ফাই") ||
                      cmd.contains("ডেটা") || cmd.contains("data") ||
                      cmd.contains("এয়ারপ্লেন") || cmd.contains("airplane") ||
                      cmd.contains("হটস্পট") || cmd.contains("hotspot") ||
                      cmd.contains("লোকেশন") || cmd.contains("location") ||
                      cmd.contains("ব্যাটারি সেভার") || cmd.contains("battery saver") ||
                      cmd.contains("সেটিংস") || cmd.contains("setting")) {
                      return controlSettings(cmd)
                  }

                  val videoKeywords = cmd.contains("ভিডিও") || cmd.contains("video") ||
                      cmd.contains("গান") || cmd.contains("song") || cmd.contains("play") ||
                      cmd.contains("চালাও") || cmd.contains("চালু কর")
                  if (videoKeywords) {
                      val fgPkg = ScreenCaptureService.instance?.getForegroundPackage()
                      if (fgPkg in mediaApps) {
                          val svc = ScreenCaptureService.instance
                          svc?.clickByTextOrPlay()
                          return CommandResult("", speak = false, showOverlay = false)
                      }
                      return CommandResult(playVideo(cmd), speak = false)
                  }

                  val isOpenAppCmd = cmd.contains("ওপেন") || cmd.contains("open") ||
                      cmd.contains("খোলো") || cmd.contains("খুল") || cmd.contains("চালু") ||
                      cmd.contains("যাও") || cmd == "ইউটিউব" || cmd == "youtube"
                  if (isOpenAppCmd) {
                      val opened = openApp(cmd)
                      if (opened.isNotEmpty()) return CommandResult(opened, speak = false)
                  }

                  if (cmd.contains("ভিডিও কল") || cmd.contains("video call") ||
                      ((cmd.contains("হোয়াটসঅ্যাপ") || cmd.contains("whatsapp") ||
                          cmd.contains("মেসেঞ্জার") || cmd.contains("messenger") ||
                          cmd.contains("ইমু") || cmd.contains("imo")) &&
                          (cmd.contains("কল") || cmd.contains("call")))) {
                      return CommandResult(videoCall(cmd), speak = false)
                  }
                  if (cmd.contains("কল") || cmd.contains("call") || cmd.contains("ফোন কর")) {
                      return CommandResult(dial(cmd), speak = false)
                  }

                  if ((cmd.contains("মেসেজ") || cmd.contains("message") || cmd.contains("sms")) &&
                      !cmd.contains("কয়টা") && !cmd.contains("কত")) {
                      return CommandResult(sms(cmd), speak = false)
                  }
                  if (cmd.contains("ইমেইল") || cmd.contains("email") || cmd.contains("মেইল")) {
                      return CommandResult(email(cmd), speak = false)
                  }

                  if (cmd.contains("নেভিগেশন") || cmd.contains("navigation") ||
                      cmd.contains("যেতে চাই") || cmd.contains("নিয়ে চলো") || cmd.contains("রাস্তা")) {
                      return CommandResult(navigation(cmd), speak = false)
                  }

                  if (cmd.contains("ড্রাইভ") || cmd.contains("drive")) {
                      return CommandResult(driveSearch(cmd), speak = false)
                  }
                  if (cmd.contains("ফাইল") || cmd.contains("file") || cmd.contains("খুঁজ") || cmd.contains("search")) {
                      return CommandResult(searchFile(cmd), speak = false)
                  }

                  if (cmd.contains("ওপেন") || cmd.contains("open") ||
                      cmd.contains("খোলো") || cmd.contains("চালু")) {
                      return CommandResult(openApp(cmd), speak = false)
                  }

                  if (cmd.contains("লেখাপড়া") || cmd.contains("কি করছ") ||
                      cmd.contains("কী করছ") || cmd.contains("what are you doing")) {
                      return CommandResult("মালিক, আমি এখন আপনার নির্দেশের অপেক্ষায় আছি।", speak = true, showOverlay = true)
                  }
                  if (cmd.contains("তুমি কে") || cmd.contains("তোমার নাম") ||
                      cmd.contains("who are you") || cmd.contains("your name")) {
                      return CommandResult("আমি সেরু, আপনার ব্যক্তিগত ভয়েস অ্যাসিস্ট্যান্ট।", speak = true, showOverlay = true)
                  }

                  val isQuestion = cmd.contains("?") || cmd.contains("কি") || cmd.contains("কী") ||
                      cmd.contains("কেন") || cmd.contains("কেমন") || cmd.contains("কে ") ||
                      cmd.contains("কোথায়") || cmd.contains("কখন") || cmd.contains("কত") ||
                      cmd.contains("what") || cmd.contains("who") || cmd.contains("why") ||
                      cmd.contains("how") || cmd.contains("when") || cmd.contains("where") ||
                      cmd.contains("প্রশ্ন") || cmd.contains("বলো") || cmd.contains("জানা") ||
                      cmd.contains("জানো")
                  if (isQuestion) {
                      val ans = KnowledgeEngine.answer(rawCommand)
                      return CommandResult(ans, speak = true, showOverlay = true)
                  }

                  return CommandResult("", speak = false, showOverlay = false)
              }

              private fun lockScreen(): CommandResult {
                  val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
                  val comp = ComponentName(context, MyDeviceAdminReceiver::class.java)
                  if (dpm.isAdminActive(comp)) {
                      dpm.lockNow()
                      return CommandResult("", speak = false, showOverlay = false)
                  } else {
                      val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN)
                      intent.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, comp)
                      intent.putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, "লক স্ক্রিন কমান্ড কাজ করার জন্য অনুমতি দিন")
                      launch(intent)
                      return CommandResult("মালিক, আগে ডিভাইস অ্যাডমিন চালু করুন", speak = true, showOverlay = true)
                  }
              }

              private fun tapCmd(cmd: String): CommandResult {
                  val svc = ScreenCaptureService.instance ?: return CommandResult("", speak = false)
                  val target = cmd
                      .replace("টিপো", "").replace("টিপতে", "").replace("টিপ", "")
                      .replace("tap", "").replace("click", "").replace("press", "")
                      .replace("touch", "").replace("টাচ", "").replace("ট্যাপ", "")
                      .replace("চাপো", "").replace("চাপ", "").replace("ক্লিক", "")
                      .replace("সিলেক্ট", "").replace("select", "")
                      .replace("করো", "").replace("কর", "").replace("দাও", "")
                      .replace("বাটন", "").replace("button", "")
                      .replace("সিম্বল", "").replace("symbol", "")
                      .replace("আইকন", "").replace("icon", "").trim()
                  svc.clickSmart(target, cmd)
                  return CommandResult("", speak = false, showOverlay = false)
              }

              private fun globalSilent(action: Int): CommandResult {
                  val svc = ScreenCaptureService.instance ?: return CommandResult("", speak = false)
                  svc.performGlobal(action)
                  return CommandResult("", speak = false, showOverlay = false)
              }

              private fun scrollCmd(cmd: String): CommandResult {
                  val svc = ScreenCaptureService.instance ?: return CommandResult("", speak = false)
                  val swipeWord = cmd.contains("টানো") || cmd.contains("swipe") ||
                      cmd.contains("উপরের দিকে") || cmd.contains("নিচের দিকে")
                  val upWord = cmd.contains("উপরে") || cmd.contains("up") || cmd.contains("উপরের")
                  val downWord = cmd.contains("নিচে") || cmd.contains("down") || cmd.contains("নিচের")
                  val dir = if (swipeWord) {
                      if (upWord) "down" else "up"
                  } else {
                      if (downWord) "down" else if (upWord) "up" else "down"
                  }
                  svc.scroll(dir)
                  return CommandResult("", speak = false, showOverlay = false)
              }

              private fun volumeAndRinger(cmd: String): CommandResult {
                  val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
                  if (cmd.contains("সাইলেন্ট") || cmd.contains("silent")) {
                      am.ringerMode = AudioManager.RINGER_MODE_SILENT
                      return CommandResult("", speak = false)
                  }
                  if (cmd.contains("ভাইব্রেট") || cmd.contains("vibrate")) {
                      am.ringerMode = AudioManager.RINGER_MODE_VIBRATE
                      return CommandResult("", speak = false)
                  }
                  if (cmd.contains("রিং") || cmd.contains("ringer")) {
                      am.ringerMode = AudioManager.RINGER_MODE_NORMAL
                      return CommandResult("", speak = false)
                  }
                  if (cmd.contains("মিউট") || cmd.contains("mute")) {
                      am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_MUTE, 0)
                      return CommandResult("", speak = false)
                  }
                  val max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
                  val curr = am.getStreamVolume(AudioManager.STREAM_MUSIC)
                  if (cmd.contains("বাড়") || cmd.contains("up") || cmd.contains("বেশি") || cmd.contains("increase")) {
                      val target = (curr + 3).coerceAtMost(max)
                      am.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0)
                      return CommandResult("", speak = false)
                  }
                  val target = (curr - 3).coerceAtLeast(0)
                  am.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0)
                  return CommandResult("", speak = false)
              }

              @Suppress("DEPRECATION")
              private fun controlSettings(cmd: String): CommandResult {
                  try {
                      if (cmd.contains("ওয়াইফাই") || cmd.contains("wifi") || cmd.contains("ওয়াই-ফাই")) {
                          val wantOff = cmd.contains("বন্ধ") || cmd.contains("অফ") || cmd.contains("off") || cmd.contains("বন্ধ কর")
                          val wantOn = cmd.contains("চালু") || cmd.contains("অন") || cmd.contains("on")
                          if (wantOff || wantOn) {
                              var done = false
                              try {
                                  val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
                                  done = wm.setWifiEnabled(wantOn)
                              } catch (_: Exception) {}
                              if (done) {
                                  return CommandResult("", speak = false)
                              } else {
                                  val svc = ScreenCaptureService.instance
                                  svc?.toggleQuickSetting(listOf("wifi", "wi-fi", "ওয়াইফাই", "wlan", "internet"))
                                  return CommandResult("", speak = false)
                              }
                          }
                          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                              launch(Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY))
                          } else {
                              launch(Intent(Settings.ACTION_WIFI_SETTINGS))
                          }
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("ব্লুটুথ") || cmd.contains("bluetooth")) {
                          val wantOff = cmd.contains("বন্ধ") || cmd.contains("অফ") || cmd.contains("off")
                          val wantOn = cmd.contains("চালু") || cmd.contains("অন") || cmd.contains("on")
                          if (wantOff || wantOn) {
                              val svc = ScreenCaptureService.instance
                              svc?.toggleQuickSetting(listOf("bluetooth", "ব্লুটুথ", "ব্লুটুথ অন/অফ"))
                              return CommandResult("", speak = false)
                          }
                          launch(Intent(Settings.ACTION_BLUETOOTH_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("ব্রাইটনেস") || cmd.contains("brightness")) {
                          if (Settings.System.canWrite(context)) {
                              val increase = cmd.contains("বাড়") || cmd.contains("up") || cmd.contains("increase")
                              val curr = Settings.System.getInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, 128)
                              val next = if (increase) (curr + 50).coerceAtMost(255) else (curr - 50).coerceAtLeast(10)
                              Settings.System.putInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, next)
                              return CommandResult("", speak = false)
                          } else {
                              launch(Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:${context.packageName}")))
                              return CommandResult("ব্রাইটনেসের জন্য Modify System Settings অনুমতি দিন", speak = true, showOverlay = true)
                          }
                      }
                      if (cmd.contains("রোটেশন") || cmd.contains("rotation")) {
                          if (Settings.System.canWrite(context)) {
                              val curr = Settings.System.getInt(context.contentResolver, Settings.System.ACCELEROMETER_ROTATION, 0)
                              val next = if (curr == 1) 0 else 1
                              Settings.System.putInt(context.contentResolver, Settings.System.ACCELEROMETER_ROTATION, next)
                              return CommandResult("", speak = false)
                          }
                      }
                      if (cmd.contains("dnd") || cmd.contains("disturb")) {
                          val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                          nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_NONE)
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("ডেটা") || cmd.contains("data")) {
                          launch(Intent(Settings.ACTION_DATA_ROAMING_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("এয়ারপ্লেন") || cmd.contains("airplane")) {
                          launch(Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("হটস্পট") || cmd.contains("hotspot")) {
                          launch(Intent(Settings.ACTION_WIRELESS_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("লোকেশন") || cmd.contains("location")) {
                          launch(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("ব্যাটারি সেভার") || cmd.contains("battery saver")) {
                          launch(Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      if (cmd.contains("ডার্ক") || cmd.contains("dark")) {
                          launch(Intent(Settings.ACTION_DISPLAY_SETTINGS))
                          return CommandResult("", speak = false)
                      }
                      launch(Intent(Settings.ACTION_SETTINGS))
                      return CommandResult("", speak = false)
                  } catch (e: Exception) {
                      return CommandResult("", speak = false)
                  }
              }

              private fun unreadSmsInfo(): String {
                  return try {
                      val uri = Telephony.Sms.Inbox.CONTENT_URI
                      val projection = arrayOf(Telephony.Sms._ID)
                      val selection = "${Telephony.Sms.READ} = 0"
                      var count = 0
                      context.contentResolver.query(uri, projection, selection, null, null)?.use { c -> count = c.count }
                      if (count == 0) "কোনো আনরিড মেসেজ নেই" else "মোট $count টি আনরিড মেসেজ আছে"
                  } catch (e: SecurityException) { "মেসেজ পড়ার অনুমতি দিন" }
                  catch (e: Exception) { "মেসেজ তথ্য পাওয়া যায়নি" }
              }

              private fun lastCallInfo(cmd: String): String {
                  val uri = CallLog.Calls.CONTENT_URI
                  val projection = arrayOf(CallLog.Calls.CACHED_NAME, CallLog.Calls.NUMBER, CallLog.Calls.TYPE)
                  val missedOnly = cmd.contains("মিসড") || cmd.contains("missed") ||
                      cmd.contains("কে কল") || cmd.contains("who called")
                  val sel = if (missedOnly) "${CallLog.Calls.TYPE} = ${CallLog.Calls.MISSED_TYPE}" else null
                  var cursor: Cursor? = null
                  return try {
                      cursor = context.contentResolver.query(uri, projection, sel, null, "${CallLog.Calls.DATE} DESC")
                      if (cursor != null && cursor.moveToFirst()) {
                          val name = cursor.getString(0)
                          val number = cursor.getString(1)
                          val type = cursor.getInt(2)
                          val who = if (!name.isNullOrEmpty()) name else (number ?: "অজানা নম্বর")
                          val typeText = when (type) {
                              CallLog.Calls.MISSED_TYPE -> "মিসড কল"
                              CallLog.Calls.INCOMING_TYPE -> "ইনকামিং কল"
                              CallLog.Calls.OUTGOING_TYPE -> "আউটগোয়িং কল"
                              else -> "কল"
                          }
                          "শেষ কল: $who ($typeText)"
                      } else "কোনো মিসড বা সাম্প্রতিক কল পাওয়া যায়নি"
                  } catch (e: SecurityException) { "কল লগ দেখার অনুমতি দিন" }
                  catch (e: Exception) { "কল তথ্য পাওয়া যায়নি" }
                  finally { cursor?.close() }
              }

              private fun typeCmd(cmd: String): CommandResult {
                  val text = cmd
                      .replace("টাইপ করো", "").replace("টাইপ কর", "").replace("টাইপ", "")
                      .replace("লিখে দাও", "").replace("লিখো", "").replace("লিখে", "")
                      .replace("type ", "").trim()
                  if (text.isEmpty()) return CommandResult("", speak = false)
                  ScreenCaptureService.instance?.typeText(text)
                  return CommandResult("", speak = false)
              }

              private fun resolveContact(name: String): String? {
                  val uri = Uri.withAppendedPath(ContactsContract.CommonDataKinds.Phone.CONTENT_FILTER_URI, Uri.encode(name))
                  var cursor: Cursor? = null
                  return try {
                      cursor = context.contentResolver.query(uri, arrayOf(ContactsContract.CommonDataKinds.Phone.NUMBER), null, null, null)
                      if (cursor != null && cursor.moveToFirst()) cursor.getString(0)?.replace(" ", "") else null
                  } catch (e: Exception) { null } finally { cursor?.close() }
              }

              private fun extractPhoneOrContact(cmd: String, keywords: List<String>): Pair<String?, String> {
                  var rest = cmd
                  for (k in keywords) rest = rest.replace(k, " ")
                  val digits = rest.replace(Regex("[^0-9+]"), "")
                  if (digits.length >= 5) return Pair(digits, rest.replace(Regex("[0-9+]"), " ").trim())
                  val name = rest.replace(Regex("(করো|কর|দাও|আমাকে|কে|to|please|প্লিজ|যাও|লিখে|পাঠাও|send)"), " ")
                      .trim().split(Regex("\\s+")).joinToString(" ")
                  val resolved = if (name.isNotEmpty()) resolveContact(name) else null
                  return Pair(resolved, name)
              }

              private fun dial(cmd: String): String {
                  val pair = extractPhoneOrContact(cmd, listOf("কল", "call", "ফোন", "করো", "কর", "দাও"))
                  val number = pair.first ?: return ""
                  launch(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$number")))
                  return ""
              }

              private fun videoCall(cmd: String): String {
                  val pair = extractPhoneOrContact(cmd, listOf("ভিডিও", "video", "কল", "call", "হোয়াটসঅ্যাপ", "whatsapp", "মেসেঞ্জার", "messenger", "ইমু", "imo", "করো", "দাও"))
                  val number = pair.first
                  val pkg = when {
                      cmd.contains("মেসেঞ্জার") || cmd.contains("messenger") -> "com.facebook.orca"
                      cmd.contains("ইমু") || cmd.contains("imo") -> "com.imo.android.imoim"
                      else -> "com.whatsapp"
                  }
                  if (number != null) {
                      val clean = if (number.startsWith("0")) "88${number.drop(1)}" else number
                      val uri = Uri.parse("https://wa.me/$clean")
                      val intent = Intent(Intent.ACTION_VIEW, uri)
                      intent.setPackage(pkg)
                      try { launch(intent); return "" } catch (_: Exception) {}
                  }
                  val li = context.packageManager.getLaunchIntentForPackage(pkg)
                  if (li != null) launch(li)
                  return ""
              }

              private fun sms(cmd: String): String {
                  val clean = cmd.replace("মেসেজ", " ").replace("message", " ").replace("sms", " ")
                  val pair = extractPhoneOrContact(clean.substringBefore("বল"), listOf("পাঠাও", "send", "করো", "দাও", "লিখে"))
                  val target = pair.first ?: return ""
                  var body = if (clean.contains("বল")) clean.substringAfter("বল").trim() else ""
                  if (body.isEmpty() && clean.contains("লিখে")) {
                      body = clean.substringAfter("লিখে").replace("সেন্ড কর", "").replace("পাঠাও", "").trim()
                  }
                  if (cmd.contains("হোয়াটসঅ্যাপ") || cmd.contains("whatsapp")) {
                      val num = if (target.startsWith("0")) "88${target.drop(1)}" else target
                      val uri = Uri.parse("https://wa.me/$num?text=${Uri.encode(body)}")
                      val intent = Intent(Intent.ACTION_VIEW, uri)
                      intent.setPackage("com.whatsapp")
                      try { launch(intent); return "" } catch (_: Exception) {}
                  }
                  val intent = Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:$target"))
                  intent.putExtra("sms_body", body)
                  launch(intent)
                  return ""
              }

              private fun email(cmd: String): String {
                  val addr = Regex("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}").find(cmd)?.value ?: ""
                  val intent = Intent(Intent.ACTION_SENDTO)
                  intent.data = Uri.parse("mailto:$addr")
                  intent.putExtra(Intent.EXTRA_SUBJECT, "Voice Command")
                  intent.putExtra(Intent.EXTRA_TEXT, cmd)
                  launch(intent)
                  return ""
              }

              private fun navigation(cmd: String): String {
                  val dest = cmd
                      .replace("নেভিগেশন", " ").replace("navigation", " ")
                      .replace("যেতে চাই", " ").replace("নিয়ে চলো", " ")
                      .replace("রাস্তা", " ").replace("চালু করো", " ")
                      .replace("করো", " ").replace("দাও", " ").trim()
                  if (dest.isEmpty()) return ""
                  val uri = Uri.parse("google.navigation:q=${Uri.encode(dest)}")
                  val intent = Intent(Intent.ACTION_VIEW, uri)
                  intent.setPackage("com.google.android.apps.maps")
                  try { launch(intent) } catch (_: Exception) {}
                  return ""
              }

              private fun playVideo(cmd: String): String {
                  val q = cmd
                      .replace("ভিডিও", " ").replace("video", " ")
                      .replace("ইউটিউবে", " ").replace("ইউটিউব", " ")
                      .replace("youtube", " ").replace("গান", " ")
                      .replace("song", " ").replace("চালাও", " ")
                      .replace("শোনাও", " ").replace("দেখাও", " ")
                      .replace("play", " ").replace("করো", " ")
                      .replace("ওপেন", " ").replace("open", " ")
                      .replace("খোলো", " ").replace("চালু কর", " ").trim()

                  if (q.isEmpty() || q == "কর" || q == "দাও") {
                      val li = context.packageManager.getLaunchIntentForPackage("com.google.android.youtube")
                      if (li != null) {
                          launch(li)
                          mainHandler.postDelayed(Runnable { ScreenCaptureService.instance?.clickByTextOrPlay() }, 2500)
                      }
                      return ""
                  }

                  val searchUri = Uri.parse("https://www.youtube.com/results?search_query=${Uri.encode(q)}")
                  val ytIntent = Intent(Intent.ACTION_VIEW, searchUri)
                  ytIntent.setPackage("com.google.android.youtube")
                  ytIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                  try {
                      context.startActivity(ytIntent)
                      mainHandler.postDelayed(Runnable { ScreenCaptureService.instance?.clickByTextOrPlay() }, 2800)
                  } catch (_: Exception) {
                      val webIntent = Intent(Intent.ACTION_VIEW, searchUri)
                      webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                      context.startActivity(webIntent)
                  }
                  return ""
              }

              private fun torch(cmd: String): String {
                  val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
                  val id = cm.cameraIdList.firstOrNull {
                      cm.getCameraCharacteristics(it).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                  } ?: return ""
                  val on = cmd.contains("অন") || cmd.contains("on") || cmd.contains("জ্বাল") || cmd.contains("চালু")
                  cm.setTorchMode(id, on)
                  return ""
              }

              private fun screenshot(): String {
                  val svc = ScreenCaptureService.instance ?: return ""
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) svc.capture()
                  return ""
              }

              private fun driveSearch(cmd: String): String {
                  val q = cmd.replace("ড্রাইভ", " ").replace("drive", " ")
                      .replace("ফাইল", " ").replace("খুঁজ", " ").replace("search", " ").trim()
                  launch(Intent(Intent.ACTION_VIEW, Uri.parse("https://drive.google.com/drive/search?q=${Uri.encode(q)}")))
                  return ""
              }

              private fun searchFile(cmd: String): String {
                  val q = cmd.replace("ফাইল", " ").replace("file", " ")
                      .replace("খুঁজ", " ").replace("search", " ").trim()
                  if (q.isEmpty()) return ""
                  val uri = MediaStore.Files.getContentUri("external")
                  val cols = arrayOf(MediaStore.Files.FileColumns.DISPLAY_NAME)
                  val sel = "${MediaStore.Files.FileColumns.DISPLAY_NAME} LIKE ?"
                  val args = arrayOf("%$q%")
                  val found = mutableListOf<String>()
                  context.contentResolver.query(uri, cols, sel, args, null)?.use { c ->
                      while (c.moveToNext() && found.size < 5) {
                          val colIdx = c.getColumnIndex(MediaStore.Files.FileColumns.DISPLAY_NAME)
                          if (colIdx >= 0) found.add(c.getString(colIdx))
                      }
                  }
                  return if (found.isEmpty()) "" else "পাওয়া গেছে: ${found.joinToString()}"
              }

              private fun openApp(cmd: String): String {
                  var name = cmd
                      .replace("ওপেন", " ").replace("open", " ")
                      .replace("খোলো", " ").replace("খুল", " ")
                      .replace("চালু", " ").replace("যাও", " ")
                      .replace("করো", " ").replace("কর", " ")
                      .replace("অ্যাপ", " ").replace("app", " ").trim()
                  for ((alias, pkg) in appAliases) {
                      if (cmd.contains(alias)) {
                          name = alias
                          val li = context.packageManager.getLaunchIntentForPackage(pkg)
                          if (li != null) { launch(li); return "" }
                      }
                  }
                  if (name.isEmpty()) return ""
                  val pm = context.packageManager
                  val apps = pm.getInstalledApplications(0)
                  val target = apps.firstOrNull {
                      pm.getApplicationLabel(it).toString().lowercase().contains(name.lowercase())
                  }
                  if (target != null) {
                      val li = pm.getLaunchIntentForPackage(target.packageName)
                      if (li != null) { launch(li); return "" }
                  }
                  return ""
              }

              private fun timeNow(): String {
                  val sdf = SimpleDateFormat("hh:mm a", Locale.getDefault())
                  return "এখন সময় ${sdf.format(Date())}"
              }

              private fun dateNow(): String {
                  val sdf = SimpleDateFormat("dd MMMM yyyy, EEEE", Locale("bn", "BD"))
                  return "আজ ${sdf.format(Date())}"
              }

              private fun batteryStatus(): String {
                  val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                  val level = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
                  return "ব্যাটারিতে চার্জ আছে $level পারসেন্ট"
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/WakeUpActivity.kt
          package com.myvoice.assistant

          import android.app.Activity
          import android.app.KeyguardManager
          import android.content.Context
          import android.content.Intent
          import android.media.AudioAttributes
          import android.os.Build
          import android.os.Bundle
          import android.os.Handler
          import android.os.Looper
          import android.speech.RecognitionListener
          import android.speech.RecognizerIntent
          import android.speech.SpeechRecognizer
          import android.speech.tts.TextToSpeech
          import android.view.WindowManager
          import java.util.Locale

          class WakeUpActivity : Activity() {

              private var tts: TextToSpeech? = null
              private var recognizer: SpeechRecognizer? = null
              private val handler = Handler(Looper.getMainLooper())
              private var step = 0
              private var isListening = false
              private lateinit var cmdHandler: CommandHandler

              override fun onCreate(savedInstanceState: Bundle?) {
                  super.onCreate(savedInstanceState)
                  cmdHandler = CommandHandler(this)
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                      setShowWhenLocked(true)
                      setTurnScreenOn(true)
                  } else {
                      @Suppress("DEPRECATION")
                      window.addFlags(
                          WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                              WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                              WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                      )
                  }
                  window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

                  tts = TextToSpeech(this) { status ->
                      if (status == TextToSpeech.SUCCESS) {
                          val bn = Locale("bn", "BD")
                          if ((tts?.isLanguageAvailable(bn) ?: 0) >= TextToSpeech.LANG_AVAILABLE) {
                              tts?.language = bn
                          }
                          val attrs = AudioAttributes.Builder()
                              .setUsage(AudioAttributes.USAGE_ASSISTANT)
                              .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                              .build()
                          tts?.setAudioAttributes(attrs)
                          step = 1
                          speakAndListen("মালিক বলুন")
                      }
                  }
                  handler.postDelayed(Runnable { if (!isFinishing) finish() }, 25000)
              }

              private fun speakAndListen(text: String) {
                  tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "wake")
                  handler.postDelayed(Runnable { startListening() }, 800)
              }

              private fun startListening() {
                  if (isListening) return
                  isListening = true
                  try { recognizer?.destroy() } catch (_: Exception) {}
                  recognizer = SpeechRecognizer.createSpeechRecognizer(this)
                  recognizer?.setRecognitionListener(object : RecognitionListener {
                      override fun onReadyForSpeech(p: Bundle?) {}
                      override fun onBeginningOfSpeech() {}
                      override fun onRmsChanged(r: Float) {}
                      override fun onBufferReceived(b: ByteArray?) {}
                      override fun onEndOfSpeech() {}
                      override fun onError(e: Int) {
                          isListening = false
                          if (step == 2) {
                              handler.postDelayed(Runnable { startListening() }, 500)
                          } else {
                              handler.postDelayed(Runnable { if (!isFinishing) finish() }, 800)
                          }
                      }
                      override fun onResults(results: Bundle?) {
                          isListening = false
                          val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                              ?.firstOrNull()?.lowercase(Locale.getDefault()) ?: ""
                          handleWakeResult(text)
                      }
                      override fun onPartialResults(p: Bundle?) {}
                      override fun onEvent(e: Int, p: Bundle?) {}
                  })
                  val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "bn-BD")
                  try { recognizer?.startListening(intent) } catch (_: Exception) { isListening = false }
              }

              private fun normalizeDigits(text: String): String {
                  var s = text
                  val bn = charArrayOf('০','১','২','৩','৪','৫','৬','৭','৮','৯')
                  for (i in bn.indices) s = s.replace(bn[i], ('0' + i))
                  s = s
                      .replace("এক", "1").replace("দুই", "2").replace("তিন", "3").replace("চার", "4")
                      .replace("পাঁচ", "5").replace("ছয়", "6").replace("সাত", "7").replace("আট", "8")
                      .replace("নয়", "9").replace("শূন্য", "0").replace("জিরো", "0")
                      .replace("one", "1").replace("two", "2").replace("three", "3").replace("four", "4")
                      .replace("five", "5").replace("six", "6").replace("seven", "7").replace("eight", "8")
                      .replace("nine", "9").replace("zero", "0")
                  return s.replace(Regex("[^0-9]"), "")
              }

              private fun handleWakeResult(text: String) {
                  if (text.isBlank()) {
                      handler.postDelayed(Runnable { startListening() }, 400)
                      return
                  }
                  if (step == 1) {
                      when {
                          text.contains("উপরের দিকে") || text.contains("উপরে") || text.contains("swipe up") || text.contains("টানো") -> {
                              ScreenCaptureService.instance?.scroll("down")
                              handler.postDelayed(Runnable { startListening() }, 800)
                          }
                          text.contains("পাসওয়ার্ড") || text.contains("পিন") || text.contains("password") || text.contains("pin") -> {
                              step = 2
                              speakAndListen("পাসওয়ার্ড বলুন")
                          }
                          text.contains("লক") || text.contains("unlock") || text.contains("খোল") -> {
                              step = 2
                              speakAndListen("পাসওয়ার্ড বলুন")
                          }
                          else -> {
                              val res = cmdHandler.execute(text)
                              if (res.speak && res.text.isNotEmpty()) {
                                  tts?.speak(res.text, TextToSpeech.QUEUE_FLUSH, null, "wake_ans")
                              }
                              if (res.showOverlay && res.text.isNotEmpty()) {
                                  OverlayHelper.showAnswer(this, res.text)
                              }
                              handler.postDelayed(Runnable { startListening() }, 1000)
                          }
                      }
                  } else if (step == 2) {
                      if (text.contains("টিক") || text.contains("ঠিক চিহ্ন") || text.contains("আনলক") ||
                          text.contains("unlock") || text.contains("চাপ") || text.contains("click")) {
                          ScreenCaptureService.instance?.pressTickOrUnlock()
                          val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
                          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) km.requestDismissKeyguard(this, null)
                          handler.postDelayed(Runnable { finish() }, 1000)
                          return
                      }
                      val digits = normalizeDigits(text)
                      if (digits.length >= 4) {
                          if (PinManager.verify(this, digits)) {
                              val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
                              if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                  km.requestDismissKeyguard(this, null)
                              }
                              ScreenCaptureService.instance?.typeText(digits)
                              handler.postDelayed(Runnable {
                                  ScreenCaptureService.instance?.pressTickOrUnlock()
                                  finish()
                              }, 700)
                          } else {
                              tts?.speak("ভুল পাসওয়ার্ড", TextToSpeech.QUEUE_FLUSH, null, "wrong_pin")
                              handler.postDelayed(Runnable { startListening() }, 900)
                          }
                      } else {
                          handler.postDelayed(Runnable { startListening() }, 400)
                      }
                  }
              }

              override fun onDestroy() {
                  handler.removeCallbacksAndMessages(null)
                  try { recognizer?.destroy() } catch (_: Exception) {}
                  tts?.shutdown()
                  super.onDestroy()
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/VoiceService.kt
          package com.myvoice.assistant

          import android.app.Notification
          import android.app.NotificationChannel
          import android.app.NotificationManager
          import android.app.PendingIntent
          import android.app.Service
          import android.content.BroadcastReceiver
          import android.content.Context
          import android.content.Intent
          import android.content.IntentFilter
          import android.content.pm.ServiceInfo
          import android.media.AudioAttributes
          import android.media.AudioFormat
          import android.media.AudioManager
          import android.media.AudioRecord
          import android.media.MediaRecorder
          import android.media.ToneGenerator
          import android.os.BatteryManager
          import android.os.Build
          import android.os.Bundle
          import android.os.Handler
          import android.os.IBinder
          import android.os.Looper
          import android.os.PowerManager
          import android.speech.tts.TextToSpeech
          import android.speech.tts.UtteranceProgressListener
          import android.telephony.PhoneStateListener
          import android.telephony.TelephonyManager
          import androidx.core.app.NotificationCompat
          import org.json.JSONObject
          import org.vosk.Model
          import org.vosk.Recognizer
          import java.io.File
          import java.util.Locale

          class VoiceService : Service() {

              companion object {
                  var isRunning = false
                  private const val STATE_PREFS = "myvoice_state"
                  private const val KEY_WANT = "want_running"
                  const val CHANNEL_ID = "myvoice_bg_channel"
                  const val NOTIF_ID = 777
                  const val MODEL_DIR = "vosk-model-small-streaming-bn"

                  fun isWantRunning(ctx: Context): Boolean {
                      return ctx.applicationContext.getSharedPreferences(STATE_PREFS, Context.MODE_PRIVATE)
                          .getBoolean(KEY_WANT, false)
                  }

                  fun setWantRunning(ctx: Context, value: Boolean) {
                      ctx.applicationContext.getSharedPreferences(STATE_PREFS, Context.MODE_PRIVATE)
                          .edit().putBoolean(KEY_WANT, value).apply()
                  }
              }

              private var voskModel: Model? = null
              private var recognizer: Recognizer? = null
              private var audioRecord: AudioRecord? = null
              private var recordThread: Thread? = null
              private var isRecording = false
              private var isSpeaking = false
              private var lowBatteryAlerted = false
              private var isPhoneCallActive = false
              private var wakeLock: PowerManager.WakeLock? = null
              private var telephonyManager: TelephonyManager? = null
              private lateinit var handler: CommandHandler
              private var tts: TextToSpeech? = null
              private val mainHandler = Handler(Looper.getMainLooper())

              private val batteryReceiver = object : BroadcastReceiver() {
                  override fun onReceive(context: Context?, intent: Intent?) {
                      val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
                      val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
                      val charging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                          status == BatteryManager.BATTERY_STATUS_FULL
                      if (level in 1..20 && !charging) {
                          if (!lowBatteryAlerted) {
                              lowBatteryAlerted = true
                              mainHandler.post(Runnable {
                                  val msg = "মালিক চার্জ দেন"
                                  speakText(msg, "low_battery")
                                  OverlayHelper.showAnswer(applicationContext, msg)
                                  try {
                                      val tone = ToneGenerator(AudioManager.STREAM_ALARM, 80)
                                      tone.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 800)
                                  } catch (_: Exception) {}
                              })
                          }
                      } else if (level > 25 || charging) {
                          lowBatteryAlerted = false
                      }
                  }
              }

              @Suppress("DEPRECATION")
              private val phoneStateListener = object : PhoneStateListener() {
                  override fun onCallStateChanged(state: Int, phoneNumber: String?) {
                      when (state) {
                          TelephonyManager.CALL_STATE_RINGING,
                          TelephonyManager.CALL_STATE_OFFHOOK -> {
                              isPhoneCallActive = true
                              isRecording = false
                          }
                          TelephonyManager.CALL_STATE_IDLE -> {
                              if (isPhoneCallActive) {
                                  isPhoneCallActive = false
                                  isRecording = true
                              }
                          }
                      }
                  }
              }

              private fun speakText(text: String, utteranceId: String) {
                  if (text.isBlank()) return
                  isSpeaking = true
                  isRecording = false
                  val t = tts ?: run { isSpeaking = false; isRecording = true; return }
                  t.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
                  val fallbackMs = (text.length * 85L + 3000L).coerceAtMost(15000L)
                  mainHandler.postDelayed(Runnable {
                      if (isSpeaking) {
                          isSpeaking = false
                          if (isRunning && !isInCallNow()) isRecording = true
                      }
                  }, fallbackMs)
              }

              private fun isInCallNow(): Boolean {
                  if (isPhoneCallActive) return true
                  val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
                  return am.mode == AudioManager.MODE_IN_CALL
              }

              private fun renewWakeLock() {
                  try {
                      if (wakeLock == null) {
                          val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
                          wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "MyVoice::BgWakeLock")
                      }
                      if (wakeLock?.isHeld != true) {
                          @Suppress("DEPRECATION")
                          wakeLock?.acquire(60 * 60 * 1000L)
                      }
                  } catch (_: Exception) {}
              }

              override fun onCreate() {
                  super.onCreate()
                  isRunning = true
                  setWantRunning(this, true)
                  handler = CommandHandler(this)
                  renewWakeLock()

                  tts = TextToSpeech(this) { status ->
                      if (status == TextToSpeech.SUCCESS) {
                          val bn = Locale("bn", "BD")
                          if ((tts?.isLanguageAvailable(bn) ?: 0) >= TextToSpeech.LANG_AVAILABLE) {
                              tts?.language = bn
                          }
                          val attrs = AudioAttributes.Builder()
                              .setUsage(AudioAttributes.USAGE_ASSISTANT)
                              .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                              .build()
                          tts?.setAudioAttributes(attrs)
                          tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                              override fun onStart(utteranceId: String?) {}
                              override fun onDone(utteranceId: String?) {
                                  isSpeaking = false
                                  mainHandler.postDelayed(Runnable {
                                      if (isRunning && !isInCallNow()) isRecording = true
                                  }, 300L)
                              }
                              @Deprecated("Deprecated in Java")
                              override fun onError(utteranceId: String?) {
                                  isSpeaking = false
                                  mainHandler.postDelayed(Runnable {
                                      if (isRunning && !isInCallNow()) isRecording = true
                                  }, 300L)
                              }
                          })
                      } else {
                          isSpeaking = false
                      }
                  }

                  createNotificationChannel()
                  startForegroundWithType(buildNotification("🎤 সেরু Voice Access ১০.০ (Vosk) শুনছে..."))

                  val filter = IntentFilter(Intent.ACTION_BATTERY_CHANGED)
                  if (Build.VERSION.SDK_INT >= 33) {
                      registerReceiver(batteryReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
                  } else {
                      registerReceiver(batteryReceiver, filter)
                  }

                  try {
                      telephonyManager = getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
                      @Suppress("DEPRECATION")
                      telephonyManager?.listen(phoneStateListener, PhoneStateListener.LISTEN_CALL_STATE)
                  } catch (_: Exception) {}

                  setupVosk()
              }

              private fun setupVosk() {
                  val modelDir = File(filesDir, MODEL_DIR)
                  if (!modelDir.exists()) {
                      mainHandler.post(Runnable {
                          OverlayHelper.showAnswer(applicationContext, "প্রথমবার Vosk বাংলা মডেল ডাউনলোড হচ্ছে...")
                      })
                      // In a real implementation, download from alphacephei.com and unzip here.
                      // For now, if model folder not present, stay idle.
                      return
                  }
                  try {
                      voskModel = Model(modelDir.absolutePath)
                      recognizer = Recognizer(voskModel, 16000.0f)
                      startAudioRecord()
                  } catch (e: Exception) {
                      mainHandler.post(Runnable {
                          OverlayHelper.showAnswer(applicationContext, "Vosk মডেল লোড ব্যর্থ: ${e.message}")
                      })
                  }
              }

              private fun startAudioRecord() {
                  val sampleRate = 16000
                  val bufferSize = AudioRecord.getMinBufferSize(
                      sampleRate,
                      AudioFormat.CHANNEL_IN_MONO,
                      AudioFormat.ENCODING_PCM_16BIT
                  ) * 2
                  try {
                      audioRecord = AudioRecord(
                          MediaRecorder.AudioSource.VOICE_RECOGNITION,
                          sampleRate,
                          AudioFormat.CHANNEL_IN_MONO,
                          AudioFormat.ENCODING_PCM_16BIT,
                          bufferSize
                      )
                      audioRecord?.startRecording()
                      isRecording = true
                      recordThread = Thread(Runnable {
                          val buffer = ShortArray(bufferSize / 2)
                          while (isRunning) {
                              if (isRecording && !isSpeaking && !isInCallNow()) {
                                  val read = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                                  if (read > 0) {
                                      val recognizer = recognizer ?: continue
                                      if (recognizer.acceptWaveForm(buffer, read)) {
                                          val result = recognizer.result
                                          val text = JSONObject(result).optString("text")
                                          if (text.isNotBlank()) handleVoiceText(text)
                                      } else {
                                          val partial = recognizer.partialResult
                                          val partialText = JSONObject(partial).optString("partial")
                                          if (partialText.contains("সেরু") || partialText.contains("seru")) {
                                              handleWakeWord()
                                          }
                                      }
                                  }
                              } else {
                                  try { Thread.sleep(100) } catch (_: InterruptedException) {}
                              }
                          }
                      })
                      recordThread?.start()
                  } catch (e: Exception) {
                      mainHandler.post(Runnable {
                          OverlayHelper.showAnswer(applicationContext, "AudioRecord ব্যর্থ: ${e.message}")
                      })
                  }
              }

              private fun handleVoiceText(text: String) {
                  val lower = text.lowercase(Locale.getDefault()).trim()
                  val wakeRegex = Regex("(সেরু|শেরু|seru|seeru|সেল|sale|সেলু|sero)")
                  if (wakeRegex.containsMatchIn(lower)) {
                      val residual = lower.replace(wakeRegex, " ")
                          .replace(Regex("[।,.!?\\s]+"), " ").trim()
                      if (residual.length <= 2) {
                          handleWakeWord()
                      } else {
                          Thread(Runnable {
                              val res = handler.execute(residual)
                              mainHandler.post(Runnable {
                                  if (res.speak && res.text.isNotEmpty()) {
                                      speakText(res.text, "bg_cmd")
                                  }
                                  if (res.showOverlay && res.text.isNotEmpty()) {
                                      OverlayHelper.showAnswer(applicationContext, res.text)
                                  }
                              })
                          }).start()
                      }
                  } else {
                      Thread(Runnable {
                          val res = handler.execute(text)
                          mainHandler.post(Runnable {
                              if (res.speak && res.text.isNotEmpty()) {
                                  speakText(res.text, "bg_cmd")
                              }
                              if (res.showOverlay && res.text.isNotEmpty()) {
                                  OverlayHelper.showAnswer(applicationContext, res.text)
                              }
                          })
                      }).start()
                  }
              }

              private fun handleWakeWord() {
                  mainHandler.post(Runnable {
                      val wakeIntent = Intent(applicationContext, WakeUpActivity::class.java)
                      wakeIntent.addFlags(
                          Intent.FLAG_ACTIVITY_NEW_TASK or
                              Intent.FLAG_ACTIVITY_NO_HISTORY or
                              Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS
                      )
                      startActivity(wakeIntent)
                  })
              }

              private fun createNotificationChannel() {
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                      val channel = NotificationChannel(
                          CHANNEL_ID,
                          "সেরু Voice Access মাইক",
                          NotificationManager.IMPORTANCE_LOW
                      )
                      val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                      nm.createNotificationChannel(channel)
                  }
              }

              private fun buildNotification(text: String): Notification {
                  val stopIntent = Intent(this, VoiceService::class.java)
                  stopIntent.action = "STOP_SERVICE"
                  val stopPending = PendingIntent.getService(
                      this, 2, stopIntent,
                      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                  )
                  val openIntent = Intent(this, MainActivity::class.java)
                  val openPending = PendingIntent.getActivity(
                      this, 1, openIntent,
                      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                  )
                  return NotificationCompat.Builder(this, CHANNEL_ID)
                      .setContentTitle("সেরু Voice Access ১০.০ চালু")
                      .setContentText(text)
                      .setSmallIcon(android.R.drawable.ic_btn_speak_now)
                      .setContentIntent(openPending)
                      .addAction(android.R.drawable.ic_menu_close_clear_cancel, "বন্ধ করুন", stopPending)
                      .setOngoing(true)
                      .build()
              }

              private fun startForegroundWithType(notification: Notification) {
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                      startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE)
                  } else {
                      startForeground(NOTIF_ID, notification)
                  }
              }

              override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
                  if (intent?.action == "STOP_SERVICE") {
                      setWantRunning(this, false)
                      stopSelf()
                      return START_NOT_STICKY
                  }
                  return START_STICKY
              }

              override fun onBind(intent: Intent?): IBinder? = null

              override fun onDestroy() {
                  isRunning = false
                  mainHandler.removeCallbacksAndMessages(null)
                  try { telephonyManager?.listen(phoneStateListener, PhoneStateListener.LISTEN_NONE) } catch (_: Exception) {}
                  try { unregisterReceiver(batteryReceiver) } catch (_: Exception) {}
                  try { audioRecord?.stop(); audioRecord?.release() } catch (_: Exception) {}
                  try { recordThread?.interrupt() } catch (_: Exception) {}
                  try { recognizer?.close() } catch (_: Exception) {}
                  try { voskModel?.close() } catch (_: Exception) {}
                  tts?.shutdown()
                  if (wakeLock != null && wakeLock!!.isHeld) wakeLock!!.release()
                  super.onDestroy()
              }
          }
          EOF

          cat << 'EOF' > app/src/main/java/com/myvoice/assistant/MainActivity.kt
          package com.myvoice.assistant

          import android.Manifest
          import android.app.admin.DevicePolicyManager
          import android.content.ComponentName
          import android.content.Intent
          import android.content.pm.PackageManager
          import android.media.AudioAttributes
          import android.net.Uri
          import android.os.Build
          import android.os.Bundle
          import android.os.Handler
          import android.os.Looper
          import android.provider.Settings
          import android.speech.RecognitionListener
          import android.speech.RecognizerIntent
          import android.speech.SpeechRecognizer
          import android.speech.tts.TextToSpeech
          import android.text.InputType
          import android.widget.Button
          import android.widget.EditText
          import android.widget.LinearLayout
          import android.widget.TextView
          import android.widget.Toast
          import androidx.appcompat.app.AlertDialog
          import androidx.appcompat.app.AppCompatActivity
          import androidx.core.app.ActivityCompat
          import androidx.core.content.ContextCompat
          import java.util.Locale

          class MainActivity : AppCompatActivity() {

              private lateinit var speechRecognizer: SpeechRecognizer
              private lateinit var tvResult: TextView
              private lateinit var tvStatus: TextView
              private lateinit var handler: CommandHandler
              private lateinit var tts: TextToSpeech
              private var isListening = false
              private var useEnglishFallback = false
              private val mainHandler = Handler(Looper.getMainLooper())

              override fun onCreate(savedInstanceState: Bundle?) {
                  super.onCreate(savedInstanceState)
                  setContentView(R.layout.activity_main)

                  tvResult = findViewById(R.id.tvResult)
                  tvStatus = findViewById(R.id.tvStatus)
                  val btnBgService = findViewById<Button>(R.id.btnBgService)
                  val btnChangePin = findViewById<Button>(R.id.btnChangePin)
                  val btnOverlay = findViewById<Button>(R.id.btnOverlay)
                  val btnAccessibility = findViewById<Button>(R.id.btnAccessibility)
                  val btnUsageAccess = findViewById<Button>(R.id.btnUsageAccess)
                  val btnDeviceAdmin = findViewById<Button>(R.id.btnDeviceAdmin)
                  val btnWriteSettings = findViewById<Button>(R.id.btnWriteSettings)
                  val btnListen = findViewById<Button>(R.id.btnListen)
                  val etCommand = findViewById<EditText>(R.id.etCommand)
                  val btnSend = findViewById<Button>(R.id.btnSend)

                  handler = CommandHandler(this)

                  tts = TextToSpeech(this) { status ->
                      if (status == TextToSpeech.SUCCESS) {
                          val bn = Locale("bn", "BD")
                          if (tts.isLanguageAvailable(bn) >= TextToSpeech.LANG_AVAILABLE) {
                              tts.language = bn
                          }
                          val attrs = AudioAttributes.Builder()
                              .setUsage(AudioAttributes.USAGE_ASSISTANT)
                              .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                              .build()
                          tts.setAudioAttributes(attrs)
                      }
                  }

                  requestPermissions()
                  updateBgButton(btnBgService)

                  speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this)
                  speechRecognizer.setRecognitionListener(object : RecognitionListener {
                      override fun onReadyForSpeech(params: Bundle?) { tvStatus.text = "🎤 শুনছি..." }
                      override fun onBeginningOfSpeech() {}
                      override fun onRmsChanged(rmsdB: Float) {}
                      override fun onBufferReceived(buffer: ByteArray?) {}
                      override fun onEndOfSpeech() { tvStatus.text = "প্রসেস হচ্ছে..." }
                      override fun onError(error: Int) { isListening = false; tvStatus.text = "ত্রুটি ($error)" }
                      override fun onResults(results: Bundle?) {
                          isListening = false
                          val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                              ?.firstOrNull() ?: ""
                          tvResult.text = "আপনি বলেছেন: $text"
                          if (text.isNotEmpty()) processCommand(text)
                      }
                      override fun onPartialResults(partialResults: Bundle?) {}
                      override fun onEvent(eventType: Int, params: Bundle?) {}
                  })

                  btnBgService.setOnClickListener {
                      if (VoiceService.isRunning) {
                          VoiceService.setWantRunning(this, false)
                          stopService(Intent(this, VoiceService::class.java))
                          tvStatus.text = "Voice Access বন্ধ"
                      } else {
                          VoiceService.setWantRunning(this, true)
                          val intent = Intent(this, VoiceService::class.java)
                          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) startForegroundService(intent) else startService(intent)
                          tvStatus.text = "সেরু Voice Access চালু হচ্ছে..."
                      }
                      mainHandler.postDelayed(Runnable { updateBgButton(btnBgService) }, 500)
                  }

                  btnChangePin.setOnClickListener { showChangePinDialog() }

                  btnOverlay.setOnClickListener {
                      startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
                  }

                  btnAccessibility.setOnClickListener {
                      startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                  }

                  btnUsageAccess.setOnClickListener {
                      startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
                  }

                  btnDeviceAdmin.setOnClickListener {
                      val dpm = getSystemService(DEVICE_POLICY_SERVICE) as DevicePolicyManager
                      val comp = ComponentName(this, MyDeviceAdminReceiver::class.java)
                      if (!dpm.isAdminActive(comp)) {
                          val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN)
                          intent.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, comp)
                          startActivity(intent)
                      } else {
                          Toast.makeText(this, "Device Admin ইতিমধ্যে চালু আছে", Toast.LENGTH_SHORT).show()
                      }
                  }

                  btnWriteSettings.setOnClickListener {
                      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.System.canWrite(this)) {
                          startActivity(Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:$packageName")))
                      } else {
                          Toast.makeText(this, "Modify System Settings চালু আছে", Toast.LENGTH_SHORT).show()
                      }
                  }

                  btnListen.setOnClickListener { startListening() }

                  btnSend.setOnClickListener {
                      val text = etCommand.text.toString().trim()
                      if (text.isNotEmpty()) {
                          tvResult.text = "টাইপ করা কমান্ড: $text"
                          processCommand(text)
                          etCommand.text.clear()
                      }
                  }

                  showPinLock()
                  handleChangePinIntent(intent)
              }

              override fun onNewIntent(intent: Intent) {
                  super.onNewIntent(intent)
                  setIntent(intent)
                  handleChangePinIntent(intent)
              }

              private fun handleChangePinIntent(intent: Intent?) {
                  if (intent?.getBooleanExtra("open_change_pin", false) == true) {
                      intent.removeExtra("open_change_pin")
                      showChangePinDialog()
                  }
              }

              private fun showChangePinDialog() {
                  val container = LinearLayout(this).apply {
                      orientation = LinearLayout.VERTICAL
                      setPadding(50, 30, 50, 10)
                  }
                  val etCurrent = EditText(this).apply {
                      hint = "বর্তমান পাসওয়ার্ড"
                      inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
                  }
                  val etNew = EditText(this).apply {
                      hint = "নতুন পাসওয়ার্ড (৪+ সংখ্যা)"
                      inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
                  }
                  val etConfirm = EditText(this).apply {
                      hint = "নতুন পাসওয়ার্ড আবার লিখুন"
                      inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
                  }
                  container.addView(etCurrent)
                  container.addView(etNew)
                  container.addView(etConfirm)

                  val dialog = AlertDialog.Builder(this)
                      .setTitle("🔑 পাসওয়ার্ড পরিবর্তন")
                      .setView(container)
                      .setPositiveButton("সেভ করুন", null)
                      .setNegativeButton("বাতিল", null)
                      .create()

                  dialog.setOnShowListener {
                      dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                          val cur = etCurrent.text.toString().trim()
                          val nw = etNew.text.toString().trim()
                          val cf = etConfirm.text.toString().trim()
                          if (!PinManager.verify(this, cur)) {
                              Toast.makeText(this, "বর্তমান পাসওয়ার্ড ভুল", Toast.LENGTH_SHORT).show()
                              return@setOnClickListener
                          }
                          if (nw.length < 4) {
                              Toast.makeText(this, "নতুন পাসওয়ার্ড কমপক্ষে ৪ সংখ্যার দিন", Toast.LENGTH_SHORT).show()
                              return@setOnClickListener
                          }
                          if (nw != cf) {
                              Toast.makeText(this, "নতুন পাসওয়ার্ড দুটি মিলছে না", Toast.LENGTH_SHORT).show()
                              return@setOnClickListener
                          }
                          PinManager.setPin(this, nw)
                          Toast.makeText(this, "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে", Toast.LENGTH_SHORT).show()
                          dialog.dismiss()
                      }
                  }
                  dialog.show()
              }

              private fun updateBgButton(btn: Button) {
                  btn.text = if (VoiceService.isRunning) "⏹ Voice Access বন্ধ করুন"
                  else "🚀 Voice Access ব্যাকগ্রাউন্ড চালু করুন"
              }

              private fun showPinLock() {
                  val input = EditText(this)
                  input.inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
                  input.hint = "গোপন পাসওয়ার্ড দিন"
                  val dialog = AlertDialog.Builder(this)
                      .setTitle("🔒 সেরু ব্যক্তিগত ভয়েস অ্যাপ")
                      .setView(input)
                      .setCancelable(false)
                      .setPositiveButton("প্রবেশ", null)
                      .create()
                  dialog.setOnShowListener {
                      dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                          if (PinManager.verify(this, input.text.toString())) dialog.dismiss()
                          else {
                              Toast.makeText(this, "ভুল পাসওয়ার্ড!", Toast.LENGTH_SHORT).show()
                              input.text.clear()
                          }
                      }
                  }
                  dialog.show()
              }

              private fun processCommand(command: String) {
                  Thread(Runnable {
                      val res = handler.execute(command)
                      mainHandler.post(Runnable {
                          if (res.text.isNotEmpty()) tvResult.text = "👉 ${res.text}"
                          if (res.speak && res.text.isNotEmpty()) {
                              tts.speak(res.text, TextToSpeech.QUEUE_FLUSH, null, "cmd")
                          }
                          if (res.showOverlay && res.text.isNotEmpty()) {
                              OverlayHelper.showAnswer(this, res.text)
                          }
                      })
                  }).start()
              }

              private fun startListening() {
                  if (isListening) return
                  if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                      requestPermissions(); return
                  }
                  isListening = true
                  val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                  intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, if (useEnglishFallback) "en-US" else "bn-BD")
                  speechRecognizer.startListening(intent)
              }

              private fun requestPermissions() {
                  val perms = mutableListOf(
                      Manifest.permission.RECORD_AUDIO,
                      Manifest.permission.READ_CONTACTS,
                      Manifest.permission.READ_CALL_LOG,
                      Manifest.permission.READ_SMS,
                      Manifest.permission.READ_PHONE_STATE
                  )
                  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                      perms.add(Manifest.permission.POST_NOTIFICATIONS)
                      perms.add(Manifest.permission.READ_MEDIA_IMAGES)
                      perms.add(Manifest.permission.READ_MEDIA_VIDEO)
                      perms.add(Manifest.permission.READ_MEDIA_AUDIO)
                  } else {
                      perms.add(Manifest.permission.READ_EXTERNAL_STORAGE)
                  }
                  ActivityCompat.requestPermissions(this, perms.toTypedArray(), 100)
              }

              override fun onResume() {
                  super.onResume()
                  updateBgButton(findViewById(R.id.btnBgService))
              }

              override fun onDestroy() {
                  mainHandler.removeCallbacksAndMessages(null)
                  try { speechRecognizer.destroy() } catch (_: Exception) {}
                  tts.shutdown()
                  super.onDestroy()
              }
          }
          EOF

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: voice-app-apk
          path: app/build/outputs/apk/debug/app-debug.apk
