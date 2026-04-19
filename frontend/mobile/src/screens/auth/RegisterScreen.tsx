import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  SafeAreaView, StatusBar, KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

const RegisterScreen = () => {
  const navigation = useNavigation<any>();
  
  // Các Hook quản lý dữ liệu nhập vào
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header với Logo FieldBook */}
          <View style={styles.headerSection}>
            <View style={styles.logoRow}>
              <Icon name="grid" size={24} color="#3B82F6" />
              <Text style={styles.logoText}>FieldBook</Text>
            </View>
            <Text style={styles.titleText}>CREATE ACCOUNT</Text>
            <Text style={styles.subText}>Join the elite tactical network.</Text>
          </View>

          {/* Form Nhập Liệu */}
          <View style={styles.formSection}>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>FULLNAME</Text>
              <TextInput 
                style={styles.input}
                placeholder="Alex Ferguson"
                placeholderTextColor="#CBD5E1"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <TextInput 
                style={styles.input}
                placeholder="manager@fieldbook.com"
                placeholderTextColor="#CBD5E1"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>PHONE NUMBER</Text>
              <TextInput 
                style={styles.input}
                placeholder="+44 20 7946 0958"
                placeholderTextColor="#CBD5E1"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.passwordWrapper}>
                <TextInput 
                  style={styles.inputInner}
                  placeholder="........"
                  placeholderTextColor="#CBD5E1"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                <Icon name="eye" size={18} color="#94A3B8" style={{ marginRight: 15 }} />
              </View>
            </View>

            {/* Nút Register màu Xanh Blue */}
            <TouchableOpacity 
              style={styles.registerBtn} 
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.registerBtnText}>REGISTER</Text>
            </TouchableOpacity>

            <Text style={styles.policyText}>
              By clicking register, you agree to our <Text style={styles.bold}>Terms</Text> and <Text style={styles.bold}>Privacy Policy</Text>
            </Text>

            {/* Nút quay lại Đăng nhập */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.link}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { paddingHorizontal: 25, paddingVertical: 30 },
  headerSection: { alignItems: 'center', marginBottom: 30 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  logoText: { fontSize: 22, fontWeight: 'bold', color: '#1E293B', marginLeft: 8 },
  titleText: { fontSize: 24, fontWeight: '900', color: '#334155' },
  subText: { color: '#64748B', marginTop: 5 },
  formSection: { width: '100%' },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#64748B', marginBottom: 5 },
  input: { 
    backgroundColor: '#FFF', height: 55, borderRadius: 12, paddingHorizontal: 15,
    borderWidth: 1, borderColor: '#F1F5F9', color: '#1E293B'
  },
  passwordWrapper: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', 
    borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' 
  },
  inputInner: { flex: 1, height: 55, paddingHorizontal: 15, color: '#1E293B' },
  registerBtn: { 
    backgroundColor: '#60A5FA', height: 60, borderRadius: 15, 
    justifyContent: 'center', alignItems: 'center', marginTop: 20 
  },
  registerBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  policyText: { textAlign: 'center', color: '#94A3B8', fontSize: 11, marginTop: 20 },
  bold: { fontWeight: 'bold' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerText: { color: '#94A3B8' },
  link: { color: '#3B82F6', fontWeight: 'bold' }
});

export default RegisterScreen;