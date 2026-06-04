import { launchImageLibrary, launchCamera, ImagePickerResponse, Asset } from 'react-native-image-picker'
import { Platform } from 'react-native'
import { http } from './http'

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
  try {
    const formData = new FormData()

    const file = {
      uri: Platform.OS === 'android' ? asset.uri : asset.uri?.replace('file://', ''),
      type: asset.type || 'image/jpeg',
      name: asset.fileName || `photo_${Date.now()}.jpg`,
    }

    formData.append('image', file as any)

    const response = await http.post(`/upload/${type}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30s for upload
    })

    return {
      url: response.data.url,
      success: true,
    }
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || 'Lỗi upload ảnh'
    console.error('Upload error:', message)
    return {
      url: '',
      success: false,
      error: message,
    }
  }
}
