const VN_ADDRESS_DATA_URL =
  'https://raw.githubusercontent.com/sunshine-tech/VietnamProvinces/main/vietnam_provinces/data/nested-divisions.json'

export interface VnWard {
  code: number
  name: string
  division_type: string
}

export interface VnProvince {
  code: number
  name: string
  division_type: string
  wards: VnWard[]
}

interface ParsedAddress {
  detailAddress: string
  wardName: string
  provinceName: string
}

let provincesCache: VnProvince[] | null = null
let provincesPromise: Promise<VnProvince[]> | null = null

const normalizeText = (value?: string) =>
  (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/^(tinh|thanh pho|phuong|xa)\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim()

async function fetchProvinces() {
  const response = await fetch(VN_ADDRESS_DATA_URL)
  if (!response.ok) {
    throw new Error('Không tải được dữ liệu địa giới Việt Nam.')
  }

  const data = (await response.json()) as VnProvince[]
  return data
}

export const vnAddressService = {
  async getProvinces(): Promise<VnProvince[]> {
    if (provincesCache) {
      return provincesCache
    }

    if (!provincesPromise) {
      provincesPromise = fetchProvinces()
        .then(data => {
          provincesCache = data
          return data
        })
        .finally(() => {
          provincesPromise = null
        })
    }

    return provincesPromise
  },

  async getWardsByProvinceCode(provinceCode?: number | null): Promise<VnWard[]> {
    if (!provinceCode) {
      return []
    }

    const provinces = await this.getProvinces()
    return provinces.find(item => item.code === provinceCode)?.wards ?? []
  },

  parseAddress(address?: string): ParsedAddress {
    const parts = (address ?? '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    if (parts.length >= 3) {
      return {
        detailAddress: parts.slice(0, -2).join(', '),
        wardName: parts[parts.length - 2],
        provinceName: parts[parts.length - 1],
      }
    }

    return {
      detailAddress: address?.trim() ?? '',
      wardName: '',
      provinceName: '',
    }
  },

  findProvinceByName(provinces: VnProvince[], provinceName?: string) {
    const normalizedProvinceName = normalizeText(provinceName)
    return provinces.find(item => normalizeText(item.name) === normalizedProvinceName) ?? null
  },

  findWardByName(wards: VnWard[], wardName?: string) {
    const normalizedWardName = normalizeText(wardName)
    return wards.find(item => normalizeText(item.name) === normalizedWardName) ?? null
  },
}
