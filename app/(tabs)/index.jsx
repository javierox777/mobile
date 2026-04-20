import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Alert
} from 'react-native'
import { useRouter } from 'expo-router'
import api from '../../src/services/api'

export default function PlantsScreen() {
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  const fetchPlants = useCallback(async () => {
    try {
      const { data } = await api.get('/plants/')
      setPlants(data)
    } catch {
      Alert.alert('Error', 'No se pudieron cargar las plantas')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchPlants() }, [fetchPlants])

  const waterPlant = async (id, name) => {
    try {
      await api.post(`/plants/${id}/water`)
      Alert.alert('✅', `Riego registrado para ${name}`)
      fetchPlants()
    } catch {
      Alert.alert('Error', 'No se pudo registrar el riego')
    }
  }

  const getStatusColor = (status) => ({
    normal:    '#289665',
    baja:      '#c97f28',
    critica:   '#ef4444',
    sin_datos: '#9ca3af',
  }[status] || '#9ca3af')

  const getStatusLabel = (status) => ({
    normal:    '✓ Normal',
    baja:      '⚠ Humedad baja',
    critica:   '🚨 Crítica',
    sin_datos: '— Sin datos',
  }[status] || '—')

  const renderPlant = ({ item }) => (
    <TouchableOpacity style={s.card} onPress={() => router.push(`/plant/${item._id}`)}>
      <View style={s.cardHeader}>
        <View style={s.cardInfo}>
          <Text style={s.plantName}>{item.name}</Text>
          {item.scientific_name ? <Text style={s.scientificName}>{item.scientific_name}</Text> : null}
          <View style={[s.statusBadge, { backgroundColor: getStatusColor(item.status) + '22' }]}>
            <Text style={[s.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
        <View style={s.humidityCircle}>
          <Text style={[s.humidityValue, { color: getStatusColor(item.status) }]}>
            {item.current_humidity != null ? `${Math.round(item.current_humidity)}%` : '—'}
          </Text>
          <Text style={s.humidityLabel}>humedad</Text>
        </View>
      </View>
      <View style={s.cardFooter}>
        <Text style={s.footerText}>{item.location || 'Sin ubicación'}</Text>
        <TouchableOpacity style={s.waterBtn} onPress={() => waterPlant(item._id, item.name)}>
          <Text style={s.waterBtnText}>💧 Regar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator color="#289665" size="large" />
    </View>
  )

  return (
    <View style={s.container}>
      <Text style={s.pageTitle}>Mis Plantas</Text>
      <FlatList
        data={plants}
        renderItem={renderPlant}
        keyExtractor={p => p._id}
        contentContainerStyle={plants.length === 0 ? s.emptyContainer : { paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchPlants() }} tintColor="#289665" />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>🌱</Text>
            <Text style={s.emptyText}>Aún no tienes plantas registradas</Text>
            <Text style={s.emptySubtext}>Agrégalas desde la versión web</Text>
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
  pageTitle: { fontSize: 26, fontWeight: '700', color: '#103d2b', marginBottom: 16, letterSpacing: -0.5 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: '#e8f5ee',
    shadowColor: '#289665', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardInfo: { flex: 1, marginRight: 12 },
  plantName: { fontSize: 16, fontWeight: '600', color: '#103d2b' },
  scientificName: { fontSize: 12, color: '#7dcfa7', fontStyle: 'italic', marginTop: 2 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginTop: 6 },
  statusText: { fontSize: 11, fontWeight: '600' },
  humidityCircle: {
    width: 60, height: 60, borderRadius: 30,
    borderWidth: 3, borderColor: '#e8f5ee',
    alignItems: 'center', justifyContent: 'center',
  },
  humidityValue: { fontSize: 15, fontWeight: '700' },
  humidityLabel: { fontSize: 9, color: '#7dcfa7', marginTop: 1 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0faf4' },
  footerText: { fontSize: 12, color: '#7dcfa7' },
  waterBtn: { backgroundColor: '#e8f5ee', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 10 },
  waterBtnText: { fontSize: 12, fontWeight: '600', color: '#1a7850' },
  emptyContainer: { flex: 1 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#289665' },
  emptySubtext: { fontSize: 13, color: '#7dcfa7', marginTop: 6 },
})
