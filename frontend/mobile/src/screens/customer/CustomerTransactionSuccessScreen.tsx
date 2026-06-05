import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, CommonActions, useRoute } from '@react-navigation/native';
import { useBooking } from '../../context/BookingContext';

export function CustomerTransactionSuccessScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { booking, resetBooking } = useBooking();
  const resolvedBookingId = route.params?.bookingId || booking.orderId;

  const handleReturnHome = () => {
    // Reset the stack to CustomerHome so user can't "back" into success screen
    resetBooking();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'CustomerHome' }],
      }),
    );
  };

  const handleViewSchedule = () => {
    const bookingId = resolvedBookingId;
    resetBooking();
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          { name: 'CustomerHome' },
          { name: 'CustomerWaitingConfirmBookingDetail', params: { bookingId } },
        ],
      })
    );
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleReturnHome}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>HOÀN TẤT THANH TOÁN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <View style={styles.container}>
        {/* Decorative Blurred Backgrounds (Simulated with absolute positions and opacity) */}
        <View style={styles.blurBlue} />
        <View style={styles.blurPink} />

        {/* Content Wrapper */}
        <View style={styles.contentWrapper}>
          <View style={styles.cardContainer}>
            {/* Illustration Container */}
            <View style={styles.illustrationContainer}>
              <View style={styles.illustrationBackground}>
                <Icon name="calendar" size={50} color="#59A2FF" />

                {/* Green Checkmark Badge */}
                <View style={styles.checkBadge}>
                  <Icon name="check" size={16} color="#FFFFFF" />
                </View>
              </View>
            </View>

            {/* Success Message Section */}
            <View style={styles.messageContainer}>
              <View style={styles.orderIdTag}>
                <Text style={styles.orderIdText}>
                  Mã đơn: #{resolvedBookingId}
                </Text>
              </View>
              <Text style={styles.successTitle}>Đặt lịch thành công</Text>
              <Text style={styles.successSubtitle}>
                Cảm ơn bạn đã đặt sân! Chúc bạn có những giờ vận động thật vui,
                khỏe khoắn và tràn đầy năng lượng.
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleViewSchedule}
              >
                <Text style={styles.primaryButtonText}>XEM LỊCH ĐẶT</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleReturnHome}
              >
                <Text style={styles.secondaryButtonText}>TRỞ VỀ HOME</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#59A2FF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    overflow: 'hidden',
  },
  blurBlue: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(89, 162, 255, 0.15)',
  },
  blurPink: {
    position: 'absolute',
    bottom: 100,
    left: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(255, 211, 205, 0.3)',
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  illustrationContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationBackground: {
    width: 120,
    height: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    position: 'relative',
  },
  checkBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 32,
    height: 32,
    backgroundColor: '#22C55E',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  orderIdTag: {
    backgroundColor: '#FFEBEE', // Simulating rgba(255, 211, 205, 1.00)
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    marginBottom: 16,
  },
  orderIdText: {
    color: '#7A5955', // Simulating rgba(122, 89, 85, 1.00)
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#191C21',
    marginBottom: 16,
    fontFamily: 'Space Grotesk',
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 14,
    color: '#414752',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Lexend',
    paddingHorizontal: 16,
  },
  actionSection: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  secondaryButton: {
    backgroundColor: '#C1C6D4',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  secondaryButtonText: {
    color: '#2D2F2F',
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
});
