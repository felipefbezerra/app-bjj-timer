package expo.modules.timerpip

import android.app.PictureInPictureParams
import android.content.pm.PackageManager
import android.os.Build
import android.util.Rational
import android.app.Activity
import androidx.activity.ComponentActivity
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.facebook.react.ReactApplication
import com.facebook.react.modules.core.DefaultHardwareBackBtnHandler
import androidx.core.app.PictureInPictureModeChangedInfo
import androidx.core.util.Consumer
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Janelinha flutuante (picture-in-picture) do treino no Android.
// Com ela ligada, o app vira uma janela pequena por cima dos outros apps quando você sai dele.
// O evento onPipChange avisa a tela quando entra e sai da janelinha, para ela trocar de layout.
//
// Quando a janelinha abre, o Android "pausa" a tela do app (onPause), mesmo ela continuando visível.
// Com o app pausado, o React Native para de desenhar as mudanças na tela e segura os timers do JavaScript,
// e a janelinha congela, sem bipes nem voz. Por isso, enquanto a janelinha está aberta, o módulo avisa o
// React Native que a tela segue ativa, e devolve a pausa quando a janelinha fecha (onStop).
class TimerPipModule : Module() {
  private var enabled = false
  private var watched: ComponentActivity? = null
  private var keptAlive = false
  private val listener = Consumer<PictureInPictureModeChangedInfo> { info ->
    if (info.isInPictureInPictureMode) keepAlive()
    sendEvent("onPipChange", mapOf("active" to info.isInPictureInPictureMode))
  }
  private val lifecycleObserver = LifecycleEventObserver { _, event ->
    when (event) {
      Lifecycle.Event.ON_PAUSE -> if (inPip()) keepAlive()
      Lifecycle.Event.ON_RESUME -> keptAlive = false
      Lifecycle.Event.ON_STOP -> release()
      else -> {}
    }
  }

  private fun inPip(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && watched?.isInPictureInPictureMode == true

  private fun reactHost(activity: Activity) = (activity.application as? ReactApplication)?.reactHost

  // Chamado depois do onPause: o React Native volta a desenhar e a rodar os timers na janelinha.
  private fun keepAlive() {
    val activity = watched ?: return
    activity.window?.decorView?.post {
      if (!inPip() || activity.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) return@post
      try {
        reactHost(activity)?.onHostResume(activity, activity as? DefaultHardwareBackBtnHandler)
        keptAlive = true
      } catch (e: Exception) {}
    }
  }

  // A janelinha fechou (ou o app saiu de vez da tela): devolve a pausa normal.
  private fun release() {
    if (!keptAlive) return
    keptAlive = false
    val activity = watched ?: return
    try { reactHost(activity)?.onHostPause(activity) } catch (e: Exception) {}
  }

  private fun supported(): Boolean {
    val activity = appContext.currentActivity ?: return false
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
      activity.packageManager.hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE)
  }

  private fun params(): PictureInPictureParams? {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return null
    val builder = PictureInPictureParams.Builder().setAspectRatio(Rational(16, 9))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      builder.setAutoEnterEnabled(enabled).setSeamlessResizeEnabled(false)
    }
    return builder.build()
  }

  private fun watch() {
    val activity = appContext.currentActivity as? ComponentActivity ?: return
    if (watched === activity) return
    watched?.removeOnPictureInPictureModeChangedListener(listener)
    watched?.lifecycle?.removeObserver(lifecycleObserver)
    activity.addOnPictureInPictureModeChangedListener(listener)
    activity.lifecycle.addObserver(lifecycleObserver)
    watched = activity
  }

  private fun enter(): Boolean {
    val activity = appContext.currentActivity ?: return false
    if (!supported()) return false
    val p = params() ?: return false
    watch()
    return try { activity.enterPictureInPictureMode(p) } catch (e: Exception) { false }
  }

  override fun definition() = ModuleDefinition {
    Name("TimerPip")

    Events("onPipChange")

    Function<Boolean>("isSupported") { supported() }

    Function<Boolean>("isActive") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && appContext.currentActivity?.isInPictureInPictureMode == true
    }

    AsyncFunction("setEnabled") { on: Boolean ->
      enabled = on
      val activity = appContext.currentActivity
      if (activity != null && supported()) {
        watch()
        params()?.let { try { activity.setPictureInPictureParams(it) } catch (e: Exception) {} }
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction<Boolean>("enter") { enter() }.runOnQueue(Queues.MAIN)

    // Android 8 a 11 não entram sozinhos: abre a janelinha quando você aperta o Home.
    OnUserLeavesActivity {
      if (enabled && Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
        appContext.currentActivity?.runOnUiThread { enter() }
      }
    }

    OnDestroy {
      watched?.removeOnPictureInPictureModeChangedListener(listener)
      watched?.lifecycle?.removeObserver(lifecycleObserver)
      watched = null
    }
  }
}
