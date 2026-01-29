/**
 * Performance monitoring utilities for DataGrid
 */

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage?: number;
  interactionLatency?: number;
}

export class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = performance.now();
  private fpsHistory: number[] = [];
  private frameTimeHistory: number[] = [];
  private maxHistorySize = 60; // Keep last 60 frames

  measureFrame(): void {
    const now = performance.now();
    const frameTime = now - this.lastTime;
    const fps = 1000 / frameTime;

    this.frameTimeHistory.push(frameTime);
    this.fpsHistory.push(fps);

    if (this.frameTimeHistory.length > this.maxHistorySize) {
      this.frameTimeHistory.shift();
      this.fpsHistory.shift();
    }

    this.lastTime = now;
    this.frameCount++;
  }

  getMetrics(): PerformanceMetrics {
    const avgFps =
      this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
    const avgFrameTime =
      this.frameTimeHistory.reduce((a, b) => a + b, 0) /
      this.frameTimeHistory.length;

    return {
      fps: avgFps || 0,
      frameTime: avgFrameTime || 0,
      memoryUsage:
        (performance as unknown as { memory?: { usedJSHeapSize?: number } })
          .memory?.usedJSHeapSize,
    };
  }

  reset(): void {
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fpsHistory = [];
    this.frameTimeHistory = [];
  }
}

export function measureInteractionLatency<T>(
  fn: () => T
): { result: T; latency: number } {
  const start = performance.now();
  const result = fn();
  const latency = performance.now() - start;
  return { result, latency };
}

export async function measureAsyncInteractionLatency<T>(
  fn: () => Promise<T>
): Promise<{ result: T; latency: number }> {
  const start = performance.now();
  const result = await fn();
  const latency = performance.now() - start;
  return { result, latency };
}
