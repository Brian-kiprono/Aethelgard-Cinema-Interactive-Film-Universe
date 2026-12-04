export interface WebGLCapabilitiesReport {
  webgl2Supported: boolean;
  isSoftwareGl: boolean;
  rendererName: string;
}

let cachedReport: WebGLCapabilitiesReport | null = null;

export function detectWebGLCapabilities(): WebGLCapabilitiesReport {
  if (cachedReport) return cachedReport;
  if (typeof document === 'undefined') {
    cachedReport = { webgl2Supported: false, isSoftwareGl: true, rendererName: 'SSR' };
    return cachedReport;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedReport = { webgl2Supported: false, isSoftwareGl: true, rendererName: 'Unavailable' };
      return cachedReport;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || 'Unknown');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    cachedReport = {
      webgl2Supported: true,
      isSoftwareGl,
      rendererName: gpu,
    };
    return cachedReport;
  } catch {
    cachedReport = { webgl2Supported: false, isSoftwareGl: true, rendererName: 'Error' };
    return cachedReport;
  }
}
