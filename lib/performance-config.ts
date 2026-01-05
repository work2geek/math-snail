/**
 * 性能优化配置
 * 针对vivo X Fold5折叠屏手机的性能优化
 */

export const PERFORMANCE_CONFIG = {
  // 动画配置
  animation: {
    // 降低动画帧率以减少CPU使用
    useNativeDriver: true,
    // 禁用复杂动画
    disableComplexAnimations: true,
    // 动画持续时间(ms)
    duration: 200,
    // 使用简化的动画
    useSimplifiedAnimations: true,
  },

  // 渲染配置
  rendering: {
    // 启用虚拟化列表
    enableVirtualization: true,
    // 列表项高度(用于虚拟化)
    listItemHeight: 100,
    // 初始渲染项数
    initialNumToRender: 10,
    // 最大渲染项数
    maxToRenderPerBatch: 10,
    // 更新间隔(ms)
    updateCellsBatchingPeriod: 50,
    // 启用removeClippedSubviews优化
    removeClippedSubviews: true,
  },

  // 内存配置
  memory: {
    // 启用内存缓存
    enableMemoryCache: true,
    // 缓存大小限制(MB)
    maxCacheSize: 50,
    // 启用垃圾回收
    enableGarbageCollection: true,
    // 垃圾回收间隔(ms)
    gcInterval: 30000,
  },

  // 图片配置
  image: {
    // 启用图片缓存
    enableImageCache: true,
    // 图片缓存大小(MB)
    imageCacheSize: 30,
    // 启用图片压缩
    enableImageCompression: true,
    // 图片质量(0-1)
    imageQuality: 0.8,
  },

  // 状态管理配置
  state: {
    // 批量更新状态
    batchUpdates: true,
    // 防抖延迟(ms)
    debounceDelay: 100,
    // 节流延迟(ms)
    throttleDelay: 100,
  },

  // 设备特定配置
  device: {
    // vivo X Fold5特定优化
    isVivoPad: true,
    // 折叠屏处理
    isFoldableDevice: true,
    // 高分辨率处理
    isHighResolution: true,
    // 禁用某些特效
    disableEffects: true,
  },

  // 调试配置
  debug: {
    // 启用性能监测
    enablePerformanceMonitoring: false,
    // 启用内存监测
    enableMemoryMonitoring: false,
    // 启用渲染监测
    enableRenderMonitoring: false,
  },
};

/**
 * 性能优化工具函数
 */
export const performanceUtils = {
  /**
   * 防抖函数
   */
  debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        func(...args);
        timeoutId = null;
      }, delay);
    };
  },

  /**
   * 节流函数
   */
  throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let lastCallTime = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
      const now = Date.now();
      const timeSinceLastCall = now - lastCallTime;

      if (timeSinceLastCall >= delay) {
        func(...args);
        lastCallTime = now;
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      } else {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(() => {
          func(...args);
          lastCallTime = Date.now();
          timeoutId = null;
        }, delay - timeSinceLastCall);
      }
    };
  },

  /**
   * 批量更新
   */
  batchUpdate(updates: (() => void)[]): void {
    updates.forEach(update => update());
  },

  /**
   * 延迟执行
   */
  scheduleCallback(callback: () => void, delay: number = 0): void {
    if (delay === 0) {
      requestAnimationFrame(callback);
    } else {
      setTimeout(callback, delay);
    }
  },
};

/**
 * 内存管理工具
 */
export const memoryUtils = {
  /**
   * 清理内存
   */
  clearMemory(): void {
    if (global.gc) {
      global.gc();
    }
  },

  /**
   * 获取内存使用情况
   */
  getMemoryUsage(): { used: number; total: number } {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      return {
        used: Math.round(usage.heapUsed / 1024 / 1024),
        total: Math.round(usage.heapTotal / 1024 / 1024),
      };
    }
    return { used: 0, total: 0 };
  },

  /**
   * 监测内存泄漏
   */
  monitorMemoryLeaks(threshold: number = 100): void {
    if (PERFORMANCE_CONFIG.debug.enableMemoryMonitoring) {
      const checkMemory = () => {
        const { used } = memoryUtils.getMemoryUsage();
        if (used > threshold) {
          console.warn(`⚠️ 内存使用过高: ${used}MB`);
        }
      };

      setInterval(checkMemory, 5000);
    }
  },
};
