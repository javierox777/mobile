import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator
} from 'react-native'
import { useRouter } from 'expo-router'
import useAuthStore from '../../src/store/authStore'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const router = useRouter()

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Error', 'Completa todos los campos')
    setLoading(true)
    try {
      await login(email.trim().toLowerCase(), password)
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Credenciales inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={s.inner}>
        <View style={s.logo}>
          <Text style={s.logoEmoji}>🌿</Text>
        </View>
        <Text style={s.title}>PlantWatch</Text>
        <Text style={s.subtitle}>Monitoreo inteligente de plantas</Text>

        <View style={s.form}>
          <TextInput style={s.input} placeholder="Email" placeholderTextColor="#7dcfa7"
            value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" />
          <TextInput style={s.input} placeholder="Contraseña" placeholderTextColor="#7dcfa7"
            value={password} onChangeText={setPassword} secureTextEntry />
          <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnText}>Ingresar</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text style={s.link}>¿Sin cuenta? <Text style={s.linkBold}>Regístrate</Text></Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0faf4' },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  logo: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: '#289665', alignItems: 'center',
    justifyContent: 'center', alignSelf: 'center', marginBottom: 16,
  },
  logoEmoji: { fontSize: 36 },
  title: { fontSize: 30, fontWeight: '700', color: '#103d2b', textAlign: 'center', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#7dcfa7', textAlign: 'center', marginBottom: 36, marginTop: 4 },
  form: { gap: 12 },
  input: {
    backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#103d2b', borderWidth: 1.5, borderColor: '#b2e5c8',
  },
  btn: {
    backgroundColor: '#289665', borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 4,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { textAlign: 'center', color: '#48b483', marginTop: 24, fontSize: 14 },
  linkBold: { fontWeight: '700', color: '#1a7850' },
})
