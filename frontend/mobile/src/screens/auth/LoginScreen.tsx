import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  SafeAreaView, StatusBar, KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = () => {
   
    navigation.replace('MainTabs'); 
  };

  const handleRegister = () => {
  
    navigation.navigate('Register'); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Logo Section */}
          <View style={styles.headerSection}>
            <View style={styles.logoWrapper}>
              <Icon name="target" size={35} color="#4ADE80" />
            </View>
            <Text style={styles.welcomeText}>WELCOME BACK</Text>
            <Text style={styles.subText}>Enter your credentials to access the tactical board.</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>USERNAME</Text>
              <View style={styles.inputWrapper}>
                <Icon name="at-sign" size={18} color="#94A3B8" />
                <TextInput 
                  style={styles.input}
                  placeholder="manager.name"
                  placeholderTextColor="#CBD5E1"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>PASSWORD</Text>
                <TouchableOpacity>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.inputWrapper}>
                <Icon name="lock" size={18} color="#94A3B8" />
                <TextInput 
                  style={styles.input}
                  placeholder="........"
                  placeholderTextColor="#CBD5E1"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.signInBtn} onPress={handleSignIn}>
              <Text style={styles.signInBtnText}>SIGN IN</Text>
            </TouchableOpacity>

            {/*REGISTER ĐÃ ĐƯỢC KÍCH HOẠT */}
            <View style={styles.registerRow}>
              <Text style={styles.noAccountText}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text style={styles.registerLink}>Register</Text>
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
  scrollContent: { paddingHorizontal: 25, paddingVertical: 40, alignItems: 'center' },
  headerSection: { alignItems: 'center', marginBottom: 40 },
  logoWrapper: { 
    width: 80, height: 80, backgroundColor: '#FFF', borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
    elevation: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10
  },
  welcomeText: { fontSize: 26, fontWeight: '900', color: '#1E293B', marginTop: 25, letterSpacing: 1 },
  subText: { color: '#64748B', textAlign: 'center', marginTop: 10, lineHeight: 20, paddingHorizontal: 20 },
  formSection: { width: '100%', marginBottom: 30 },
  inputContainer: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  inputLabel: { fontSize: 11, fontWeight: '800', color: '#475569', letterSpacing: 0.5 },
  forgotText: { fontSize: 11, color: '#3B82F6', fontWeight: 'bold' },
  inputWrapper: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E2E8F0', 
    borderRadius: 16, height: 55, paddingHorizontal: 15 
  },
  input: { flex: 1, marginLeft: 12, color: '#1E293B', fontWeight: '500' },
  signInBtn: { 
    backgroundColor: '#E5A5BC', height: 60, borderRadius: 30, 
    justifyContent: 'center', alignItems: 'center', marginTop: 10,
    elevation: 4, shadowColor: '#E5A5BC', shadowOpacity: 0.3, shadowRadius: 10
  },
  signInBtnText: { color: '#FFF', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  noAccountText: { color: '#64748B', fontSize: 13 },
  registerLink: { color: '#3B82F6', fontWeight: 'bold', fontSize: 13 },
  demoContainer: { width: '100%', backgroundColor: '#F1F5F9', borderRadius: 24, padding: 20 },
  demoHeaderText: { textAlign: 'center', fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 15, letterSpacing: 1 },
  demoItem: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', 
    padding: 12, borderRadius: 20, marginBottom: 12 
  },
  demoIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  demoInfo: { flex: 1, marginLeft: 15 },
  demoName: { fontSize: 14, fontWeight: 'bold', color: '#1E293B' },
  demoDesc: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 9, fontWeight: '900' },
  footerCopyright: { marginTop: 40, fontSize: 10, color: '#CBD5E1', fontWeight: 'bold', letterSpacing: 0.5 }
});

export default LoginScreen;