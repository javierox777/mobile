import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { io } from 'socket.io-client'
import api from '../../src/services/api'
import useAuthStore from '../../src/store/authStore'

const SOCKET_URL = 'http://TU_IP_LOCAL:5000'

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const { token } = useAuthStore()
  const [plant, setPlant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [socket, setSocket] = useState(null)

  const fetchPlant = useCallback(async () => {
    try {
      const { data } = await api.get(`/plants/${id}`)
      setPlant(data)
    } catch {
      Alert.alert('Error', 'No se pudo cargar la planta')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchPlant()
  }, [fetchPlant])

  // WebSocket real-time
  useEffect(() => {
    const s = io(SOCKET_URL, { auth: { token }, transports: ['websocket'] })
    s.on('humidity_update', (update) => {
      if (update.plant_id === id) {
        setPlant(prev => prev ? { ...prev, current_humidity: update.humidity, status: update.status } : prev)
        if (update.alert) Alert.alert('🚨 Alerta', update.alert.message)
      }
    })
    setSocket(s)
    return () => s.disconnect()
  }, [id, token])

  const waterPlant = async () => {
    try {
      await api.post(`/plants/${id}/water`)
      Alert.alert('💧', 'Riego registrado correctamente')
      fetchPlant()
    } catch {
      Alert.alert('Error', 'No se pudo registrar el riego')
    }
  }

  const getColor = (status) => ({
    normal: '#289665', baja: '#c97f28', critica: '#ef4444', sin_datos: '#9ca3af'
  }[status] || '#9ca3af')

  if (loading) return (
    <View style={s.center}><ActivityIndicator color="#289665" size="large" /></View>
  )
  if (!plant) return null

  const color = getColor(plant.status)

  return (
    <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
      {/* Back */}
      <TouchableOpacity onPress={() => router.back()} style={s.back}>
        <Text style={s.backText}>← Mis plantas</Text>
      </TouchableOpacity>

      {/* Hero card */}
      <View style={[s.heroCard, { borderTopColor: color }]}>
        <Text style={s.plantName}>{plant.name}</Text>
        {plant.scientific_name ? <Text style={s.sciName}>{plant.scientific_name}</Text> : null}

        <View style={s.humidityRow}>
          <View style={[s.humidityBig, { borderColor: color }]}>
            <Text style={[s.humidityBigValue, { color }]}>
              {plant.current_humidity != null ? `${Math.round(plant.current_humidity)}%` : '—'}
            </Text>
            <Text style={s.humidityBigLabel}>humedad actual</Text>
          </View>
          <View style={s.statusInfo}>
            <View style={[s.statusDot, { backgroundColor: color }]} />
            <Text style={[s.statusLabel, { color }]}>
              {{ normal: 'Normal', baja: 'Humedad baja', critica: 'Crítica', sin_datos: 'Sin datos' }[plant.status]}
            </Text>
          </View>
        </View>
      </View>

      {/* Info grid */}
      <View style={s.infoGrid}>
        {[
          { label: 'Humedad ideal', value: `${plant.ideal_humidity_min}–${plant.ideal_humidity_max}%` },
          { label: 'Tipo', value: plant.plant_type || '—' },
          { label: 'Riego cada', value: `${plant.watering_frequency_days} días` },
          { label: 'Sensor ID', value: plant.sensor_id || 'Sin sensor' },
          { label: 'Ubicación', value: plant.location || '—' },
          { label: 'Último riego', value: plant.last_watered ? new Date(plant.last_watered).toLocaleDateString('es') : 'No registrado' },
        ].map(({ label, value }) => (
          <View key={label} style={s.infoItem}>
            <Text style={s.infoLabel}>{label}</Text>
            <Text style={s.infoValue}>{value}</Text>
          </View>
        ))}
      </View>

      {/* History summary */}
      {plant.history?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Últimas lecturas</Text>
          {plant.history.slice(-5).reverse().map((r, i) => (
            <View key={i} style={s.readingRow}>
              <Text style={s.readingTime}>
                {new Date(r.timestamp).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <View style={[s.readingBar, { width: `${r.humidity}%`, backgroundColor: getColor(plant.status) + '66' }]} />
              <Text style={s.readingValue}>{Math.round(r.humidity)}%</Text>
            </View>
          ))}
        </View>
      )}

      {/* Water button */}
      <TouchableOpacity style={s.waterBtn} onPress={waterPlant}>
        <Text style={s.waterBtnText}>💧 Registrar riego</Text>
      </TouchableOpacity>

      {/* Notes */}
      {plant.notes ? (
        <View style={s.notesCard}>
          <Text style={s.notesTitle}>Notas</Text>
          <Text style={s.notesText}>{plant.notes}</Text>
        </View>
      ) : null}

      <View style={{ height: 40 }} />
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0faf4', paddingHorizontal: 16, paddingTop: 52 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0faf4' },
  back: { marginBottom: 12 },
  backText: { color: '#289665', fontSize: 14, fontWeight: '500' },
  heroCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20,
    marginBottom: 14, borderTopWidth: 4,
    shadowColor: '#289665', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
  },
  plantName: { fontSize: 24, fontWeight: '700', color: '#103d2b' },
  sciName: { fontSize: 13, color: '#7dcfa7', fontStyle: 'italic', marginTop: 2, marginBottom: 16 },
  humidityRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  humidityBig: {
    width: 80, height: 80, borderRadius: 40, borderWidth: 4,
    alignItems: 'center', justifyContent: 'center',
  },
  humidityBigValue: { fontSize: 18, fontWeight: '700' },
  humidityBigLabel: { fontSize: 9, color: '#7dcfa7' },
  statusInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { fontSize: 15, fontWeight: '600' },
  infoGrid: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    marginBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 0,
    borderWidth: 1, borderColor: '#e8f5ee',
  },
  infoItem: { width: '50%', paddingVertical: 10, paddingHorizontal: 8 },
  infoLabel: { fontSize: 11, color: '#7dcfa7', marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#103d2b' },
  section: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    marginBottom: 14, borderWidth: 1, borderColor: '#e8f5ee',
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#103d2b', marginBottom: 12 },
  readingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  readingTime: { fontSize: 12, color: '#7dcfa7', width: 44 },
  readingBar: { height: 8, borderRadius: 4, flex: 1, maxWidth: '60%' },
  readingValue: { fontSize: 12, fontWeight: '600', color: '#289665', width: 35, textAlign: 'right' },
  waterBtn: {
    backgroundColor: '#289665', borderRadius: 16, paddingVertical: 16,
    alignItems: 'center', marginBottom: 14,
  },
  waterBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  notesCard: {
    backgroundColor: '#fdf8f0', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#f2d8b0',
  },
  notesTitle: { fontSize: 13, fontWeight: '700', color: '#6e3e1a', marginBottom: 6 },
  notesText: { fontSize: 14, color: '#5a3318', lineHeight: 20 },
})
