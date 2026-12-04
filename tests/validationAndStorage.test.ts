import { describe, expect, it } from 'vitest';
import { validateAssetFile } from '@/src/backend/services/storageService';
import { WorldDefinitionSchema } from '@/src/types/world';

describe('Validation & Asset Upload Security Guards', () => {
  it('accepts valid optimized GLB and image assets under 25 MB', () => {
    const glbFile = new File([new Uint8Array(1024)], 'sanctuary_pillar.glb', {
      type: 'model/gltf-binary',
    });
    const texFile = new File([new Uint8Array(2048)], 'wet_asphalt.png', {
      type: 'image/png',
    });

    expect(validateAssetFile(glbFile)).toEqual({ valid: true });
    expect(validateAssetFile(texFile)).toEqual({ valid: true });
  });

  it('rejects unsupported executable files and oversized payloads', () => {
    const scriptFile = new File(['alert(1)'], 'payload.exe', {
      type: 'application/x-msdownload',
    });
    expect(validateAssetFile(scriptFile).valid).toBe(false);

    const oversized = {
      name: 'huge.glb',
      type: 'model/gltf-binary',
      size: 26 * 1024 * 1024,
    } as File;
    expect(validateAssetFile(oversized).valid).toBe(false);
  });

  it('rejects malformed world definitions with unsafe IDs or bad colors', () => {
    const badResult = WorldDefinitionSchema.safeParse({
      id: '../bad path',
      title: 'Broken',
      accentColor: 'not-a-hex',
    });
    expect(badResult.success).toBe(false);
  });
});
