import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView
} from 'react-native'
import { useRouter } from 'expo-router'
import useAuthStore from '../../src/store/authStore'

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuthStore()
  const router = useRouter()

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password)
      return Alert.alert('Error', 'Completa todos los campos')
    if (form.password.length < 8)
      return Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres')
    setLoading(true)
    try {
      await register(form.name, form.email.toLowerCase(), form.password)
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'No se pudo crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.logo}><Text style={s.logoEmoji}>🌱</Text></View>
        <Text style={s.title}>Crear cuenta</Text>
        <Text style={s.subtitle}>Únete a PlantWatch</Text>

        <View style={s.form}>
          {[
            { key: 'name', placeholder: 'Tu nombre', type: 'default' },
            { key: 'email', placeholder: 'Email', type: 'email-address' },
            { key: 'password', placeholder: 'Contraseña (8+ caracteres)', type: 'default', secure: true },
          ].map(({ key, placeholder, type, secure }) => (
            <TextInput key={key} style={s.input}
              placeholder={placeholder} placeholderTextColor="#7dcfa7"
              value={form[key]} onChangeText={v => setForm(f => ({ ...f, [key]: v }))}
              keyboardType={type} autoCapitalize={key === 'name' ? 'words' : 'none'}
              secureTextEntry={!!secure} />
          ))}
          <TouchableOpacity style={s.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Crear cuenta</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.link}>¿Ya tienes cuenta? <Text style={s.linkBold}>Inicia sesión</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, backgroundColor: '#f0faf4', paddingVertical: 40 },
  logo: { width: 72, height: 72, borderRadius: 20, backgroundColor: '#289665', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 16 },
  logoEmoji: { fontSize: 36 },
  title: { fontSize: 28, fontWeight: '700', color: '#103d2b', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#7dcfa7', textAlign: 'center', marginBottom: 32, marginTop: 4 },
  form: { gap: 12 },
  input: { backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#103d2b', borderWidth: 1.5, borderColor: '#b2e5c8' },
  btn: { backgroundColor: '#289665', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { textAlign: 'center', color: '#48b483', marginTop: 24, fontSize: 14 },
  linkBold: { fontWeight: '700', color: '#1a7850' },
})
