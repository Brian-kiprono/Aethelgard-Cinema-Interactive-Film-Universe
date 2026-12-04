import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { isFirebaseConfigured, storage } from '@/src/backend/firebase/client';
import { adminRegisterAsset } from '@/src/backend/services/databaseService';
import type { WorldAsset } from '@/src/types/user';

const MAX_ASSET_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME_PREFIXES = ['image/', 'audio/', 'model/gltf-binary', 'application/octet-stream'];

export function validateAssetFile(file: File): { valid: boolean; reason?: string } {
  if (file.size > MAX_ASSET_BYTES) {
    return { valid: false, reason: 'File exceeds the 25 MB asset optimization limit.' };
  }
  const hasAllowedType = ALLOWED_MIME_PREFIXES.some((prefix) => file.type.startsWith(prefix)) ||
    file.name.toLowerCase().endsWith('.glb') ||
    file.name.toLowerCase().endsWith('.ktx2');
  if (!hasAllowedType) {
    return { valid: false, reason: 'Unsupported asset format. Allowed: GLB, KTX2, image, or audio.' };
  }
  return { valid: true };
}

export async function uploadWorldAsset(
  worldId: string,
  title: string,
  assetType: WorldAsset['assetType'],
  file: File,
): Promise<WorldAsset> {
  const check = validateAssetFile(file);
  if (!check.valid) {
    throw new Error(check.reason || 'Invalid asset file.');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const assetId = `${worldId}_${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, '_');

  if (!storage || !isFirebaseConfigured) {
    throw new Error('Firebase Storage is not configured in this environment.');
  }

  const storageRef = ref(storage, `worlds/${worldId}/${assetId}_${sanitizedName}`);
  await uploadBytes(storageRef, file, {
    contentType: file.type || 'application/octet-stream',
  });
  const downloadUrl = await getDownloadURL(storageRef);

  const record: WorldAsset = {
    id: assetId,
    worldId,
    title: title.trim().slice(0, 160),
    assetType,
    storageLocation: downloadUrl,
    optimizationPreset: assetType === 'glb' ? 'Draco Meshopt' : assetType === 'texture' ? 'KTX2 BasisU' : 'Web Audio',
    sizeKb: Math.round(file.size / 1024),
    createdAt: new Date().toISOString(),
  };

  await adminRegisterAsset(record);
  return record;
}
