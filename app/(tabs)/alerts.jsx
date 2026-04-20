import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Alert
} from 'react-native'
import api from '../../src/services/api'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchAlerts = useCallback(async () => {
    try {
      const { data } = await api.get('/alerts/')
      setAlerts(data)
    } catch {
      Alert.alert('Error', 'No se pudieron cargar las alertas')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchAlerts() }, [fetchAlerts])

  const resolveAlert = async (id) => {
    try {
      await api.post(`/alerts/${id}/resolve`)
      setAlerts(prev => prev.filter(a => a._id !== id))
    } catch {
      Alert.alert('Error', 'No se pudo resolver la alerta')
    }
  }

  const renderAlert = ({ item }) => {
    const isCritical = item.alert_type === 'critical_humidity'
    const accent = isCritical ? '#ef4444' : '#c97f28'
    const bg = isCritical ? '#fef2f2' : '#fdf8f0'
    const timeAgo = formatDistanceToNow(new Date(item.created_at), { addSuffix: true, locale: es })

    return (
      <View style={[s.alertCard, { borderLeftColor: accent, backgroundColor: bg }]}>
        <View style={s.alertHeader}>
          <Text style={s.alertEmoji}>{isCritical ? '🚨' : '⚠️'}</Text>
          <View style={s.alertInfo}>
            <Text style={s.alertPlant}>{item.plant_name}</Text>
            <Text style={[s.alertType, { color: accent }]}>
              {isCritical ? 'Humedad crítica' : 'Humedad baja'}
            </Text>
          </View>
          <Text style={[s.alertHumidity, { color: accent }]}>
            {Math.round(item.humidity_at_alert)}%
          </Text>
        </View>
        <Text style={s.alertMessage}>{item.message}</Text>
        <View style={s.alertFooter}>
          <Text style={s.alertTime}>{timeAgo}</Text>
          <TouchableOpacity
            style={[s.resolveBtn, { borderColor: accent }]}
            onPress={() => resolveAlert(item._id)}
          >
            <Text style={[s.resolveBtnText, { color: accent }]}>✓ Resolver</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  if (loading) return (
    <View style={s.center}><ActivityIndicator color="#289665" size="large" /></View>
  )

  return (
    <View style={s.container}>
      <Text style={s.pageTitle}>Alertas</Text>
      <FlatList
        data={alerts}
        renderItem={renderAlert}
        keyExtractor={a => a._id}
        contentContainerStyle={alerts.length === 0 ? s.emptyContainer : { paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchAlerts() }} tintColor="#289665" />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>✅</Text>
            <Text style={s.emptyTitle}>Todo en orden</Text>
            <Text style={s.emptyText}>Tus plantas están bien hidratadas</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0faf4', paddingHorizontal: 16, paddingTop: 56 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0faf4' },
  pageTitle: { fontSize: 26, fontWeight: '700', color: '#103d2b', marginBottom: 16 },
  alertCard: {
    borderRadius: 14, padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderWidth: 1, borderColor: 'transparent',
  },
  alertHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  alertEmoji: { fontSize: 22 },
  alertInfo: { flex: 1 },
  alertPlant: { fontSize: 15, fontWeight: '700', color: '#103d2b' },
  alertType: { fontSize: 12, fontWeight: '600', marginTop: 1 },
  alertHumidity: { fontSize: 20, fontWeight: '700' },
  alertMessage: { fontSize: 13, color: '#5a3318', lineHeight: 18, marginBottom: 10 },
  alertFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertTime: { fontSize: 11, color: '#9ca3af' },
  resolveBtn: {
    borderWidth: 1.5, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  resolveBtnText: { fontSize: 12, fontWeight: '700' },
  emptyContainer: { flex: 1 },
  empty: { alignItems: 'center', paddingTop: 100 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#289665' },
  emptyText: { fontSize: 14, color: '#7dcfa7', marginTop: 6 },
})
