import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import api from './api'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

export async function registerForPushNotifications() {
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices')
    return null
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  let finalStatus = existingStatus

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }

  if (finalStatus !== 'granted') {
    console.warn('Push notification permission denied')
    return null
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('plantwatch', {
      name: 'PlantWatch Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#289665',
    })
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data

  // Register token with backend
  try {
    await api.post('/auth/push-token', { token })
    console.log('Push token registered:', token)
  } catch (e) {
    console.error('Failed to register push token:', e)
  }

  return token
}

export function useNotificationListeners(onReceive, onResponse) {
  const { useEffect } = require('react')

  useEffect(() => {
    const receiveSub = Notifications.addNotificationReceivedListener(onReceive)
    const responseSub = Notifications.addNotificationResponseReceivedListener(onResponse)
    return () => {
      receiveSub.remove()
      responseSub.remove()
    }
  }, [])
}
