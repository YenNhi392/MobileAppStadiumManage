import { launchImageLibrary, launchCamera, ImagePickerResponse, Asset } from 'react-native-image-picker'
import { Platform } from 'react-native'
import { http } from './http'
import { getAuthSession } from './auth-session'

export type UploadType = 'coso' | 'san' | 'dungcu' | 'cccd' | 'huhong'

interface UploadResult {
  url: string
  success: boolean
  error?: string
}

/**
 * Open the device image gallery and let the user pick one image.
 * Returns the selected asset or null if cancelled.
 */
export async function pickImageFromGallery(): Promise<Asset | null> {
  const result: ImagePickerResponse = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1200,
    maxHeight: 1200,
    selectionLimit: 1,
  })

  if (result.didCancel || !result.assets || result.assets.length === 0) {
    return null
  }

  return result.assets[0]
}

/**
 * Open the device camera and take a photo.
 * Returns the captured asset or null if cancelled.
 */
export async function pickImageFromCamera(): Promise<Asset | null> {
  const result: ImagePickerResponse = await launchCamera({
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1200,
    maxHeight: 1200,
  })

  if (result.didCancel || !result.assets || result.assets.length === 0) {
    return null
  }

  return result.assets[0]
}

/**
 * Upload an image asset to the backend, which then stores it in Supabase Storage.
 *
 * @param type  - The upload type: "coso", "san", or "dungcu"
 * @param asset - The image asset from react-native-image-picker
 * @returns     - { url, success, error? }
 */
export async function uploadImage(type: UploadType, asset: Asset): Promise<UploadResult> {
  const fileUri = Platform.OS === 'android' ? asset.uri : asset.uri?.replace('file://', '')
  try {
    if (!fileUri) {
      return { url: '', success: false, error: 'Ảnh không có đường dẫn (uri rỗng). Chọn lại ảnh.' }
    }

    const formData = new FormData()

    const file = {
      uri: fileUri,
      type: asset.type || 'image/jpeg',
      name: asset.fileName || `photo_${Date.now()}.jpg`,
    }

    formData.append('image', file as any)

    const baseURL = http.defaults.baseURL || ''
    const session = getAuthSession()
    const headers: Record<string, string> = {}
    if (session.userId) headers['x-user-id'] = session.userId
    // KHÔNG set Content-Type -> React Native tự thêm multipart/form-data + boundary

    console.log('[Upload] Starting upload (fetch):', { type, fileName: file.name, fileType: file.type, size: asset.fileSize, uri: fileUri })

    // Dùng fetch thay axios: cách upload file chuẩn & ổn định nhất của React Native
    const response = await fetch(`${baseURL}/upload/${type}`, {
      method: 'POST',
      headers,
      body: formData,
    })

    const text = await response.text()
    let data: any = {}
    try { data = text ? JSON.parse(text) : {} } catch { /* body không phải JSON */ }

    if (!response.ok) {
      console.error('[Upload] Server error:', response.status, text)
      return { url: '', success: false, error: data?.message || `Lỗi server (${response.status})` }
    }

    console.log('[Upload] Success:', data?.url)
    return { url: data.url, success: true }
  } catch (error: any) {
    // fetch ném lỗi khi không gửi được (network/transport)
    console.error('[Upload] Failed (fetch):', { message: error?.message, uri: fileUri, size: asset.fileSize })
    return {
      url: '',
      success: false,
      error: `Không gửi được ảnh tới server (network/fetch): ${error?.message ?? 'unknown'}\n[chẩn đoán] size=${asset.fileSize ?? '?'}B\nuri=${fileUri}`,
    }
  }
}
