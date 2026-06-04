import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  ViewStyle,
  TextStyle,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'

type Props = {
  /** Tiêu đề hiển thị (luôn căn giữa) */
  title: string
  /** Hiện nút quay lại (mặc định true; trang chủ truyền false) */
  showBack?: boolean
  /** Ghi đè hành vi nút back; mặc định navigation.goBack() */
  onBack?: () => void
  /** Nội dung tuỳ chọn ở góc phải (vd nút thêm) */
  right?: React.ReactNode
}

/**
 * Header chuẩn cho toàn bộ màn SuperAdmin:
 *  - Né notch giống Trang chủ: Android dùng StatusBar.currentHeight, iOS dùng insets.top
 *  - Nút quay lại (trừ Trang chủ)
 *  - Tiêu đề luôn căn giữa (bố cục 3 phần đối xứng)
 */
export function SuperAdminHeader({ title, showBack = true, onBack, right }: Props) {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<any>()

  const handleBack =
    onBack ??
    (() => {
      if (navigation.canGoBack()) {
        navigation.goBack()
      }
    })

  const topInset =
    Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : insets.top

  return (
    <View>
      <View style={{ height: topInset, backgroundColor: '#59A2FF' }} />
      <View style={styles.header}>
        <View style={styles.side}>
          {showBack ? (
            <TouchableOpacity
              onPress={handleBack}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Icon name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={[styles.side, styles.sideRight]}>{right}</View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
      },
      android: { elevation: 3 },
    }),
  } as ViewStyle,
  side: { width: 32, alignItems: 'flex-start', justifyContent: 'center' },
  sideRight: { alignItems: 'flex-end' },
  title: {
    flex: 1,
    textAlign: 'center',
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
  } as TextStyle,
})

export default SuperAdminHeader
