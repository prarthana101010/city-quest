import { Capacitor } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';

export async function enterFullscreen(el = document.documentElement) {
  try {
    if (Capacitor.isNativePlatform()) {
      await StatusBar.hide();
    }
  } catch {
    // Ignore if StatusBar plugin is unavailable
  }

  try {
    if (el && !document.fullscreenElement) {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    }
  } catch {
    // Ignore if browser/WebView blocks programmatic fullscreen
  }
}

export async function exitFullscreen() {
  try {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen();
      }
    }
  } catch {
    // Ignore
  }

  try {
    if (Capacitor.isNativePlatform()) {
      await StatusBar.show();
    }
  } catch {
    // Ignore
  }
}

export function isFullscreenActive() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}
