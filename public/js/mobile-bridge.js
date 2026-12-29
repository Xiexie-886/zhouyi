// 移动端原生桥接层：澎湃线性马达触感反馈、摇一摇传感器、沉浸式状态栏

const PREFS_KEY = 'zhouyi_mobile_prefs_v1';

const DEFAULT_PREFS = {
  haptics: true,
  shake: true,
  theme: 'light', // 默认始终蓝调极简白，可手动切 dark
};

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return { ...DEFAULT_PREFS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(partial) {
  const next = { ...loadPrefs(), ...partial };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

function getCapPlugin(name) {
  return window.Capacitor?.Plugins?.[name] || null;
}

/**
 * 触感反馈（优先使用 Capacitor Haptics 调起小米 X 轴线性马达，支持用户开关）
 * style: 'light' | 'medium' | 'heavy' | 'success'
 */
export async function triggerHaptic(style = 'light') {
  const prefs = loadPrefs();
  if (!prefs.haptics) return;

  const Haptics = getCapPlugin('Haptics');
  if (Haptics) {
    try {
      if (style === 'success' && Haptics.notification) {
        await Haptics.notification({ type: 'SUCCESS' });
        return;
      }
      const map = { light: 'LIGHT', medium: 'MEDIUM', heavy: 'HEAVY' };
      if (Haptics.impact) {
        await Haptics.impact({ style: map[style] || 'LIGHT' });
        return;
      }
    } catch {
      // fallback below
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    const ms = style === 'heavy' ? 28 : style === 'medium' ? 18 : style === 'success' ? [14, 40, 22] : 10;
    try {
      navigator.vibrate(ms);
    } catch {
      // ignore
    }
  }
}

/**
 * 同步澎湃 OS 状态栏文字/图标颜色（浅色蓝白底用深色图标，深色底用浅色图标）
 */
export async function syncStatusBar(theme) {
  const StatusBar = getCapPlugin('StatusBar');
  if (!StatusBar) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    // Capacitor StatusBar: Style.Light = 深色文字(用于浅色背景), Style.Dark = 浅色文字(用于深色背景)
    await StatusBar.setStyle({ style: theme === 'dark' ? 'DARK' : 'LIGHT' });
  } catch {
    // ignore on web
  }
}

/**
 * iOS 13+ Safari / PWA 运动传感器权限请求（必须在用户手势事件内触发）
 */
export async function requestMotionPermissionIfNeeded() {
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    try {
      const state = await DeviceMotionEvent.requestPermission();
      return state === 'granted';
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * 网页 / iPhone PWA 模式下注册离线 Service Worker（原生 Capacitor 容器内跳过）
 */
export function registerOfflinePwa() {
  const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
  if (isNative || !('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

/**
 * 摇一摇手机监听器（加速度阈值 + 1.4s 防抖冷却）
 */
export function initShakeListener(onShake) {
  let lastX = null;
  let lastY = null;
  let lastZ = null;
  let lastTrigger = 0;

  // iOS 13+ 首次点击页面时自动申请一次运动传感器权限
  let motionPermRequested = false;
  const askOnceOnGesture = () => {
    if (motionPermRequested) return;
    motionPermRequested = true;
    if (loadPrefs().shake) {
      requestMotionPermissionIfNeeded();
    }
    window.removeEventListener('touchend', askOnceOnGesture);
  };
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    window.addEventListener('touchend', askOnceOnGesture, { passive: true });
  }

  const handler = (event) => {
    const prefs = loadPrefs();
    if (!prefs.shake) return;

    const acc = event.accelerationIncludingGravity || event.acceleration;
    if (!acc) return;
    const { x, y, z } = acc;
    if (x == null || y == null || z == null) return;

    if (lastX !== null) {
      const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
      const now = Date.now();
      if (delta > 26 && now - lastTrigger > 1400) {
        lastTrigger = now;
        onShake();
      }
    }
    lastX = x;
    lastY = y;
    lastZ = z;
  };

  window.addEventListener('devicemotion', handler, { passive: true });
  return () => window.removeEventListener('devicemotion', handler);
}
