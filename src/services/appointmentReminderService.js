// Appointment Reminder Service
// Schedules and sends SMS reminders 2 hours before appointments

import { sendSms, generateReminderMessage } from './smsService'

const REMINDERS_STORAGE_KEY = 'appointment_reminders'

/**
 * Schedule a reminder for an appointment (2 hours before)
 * @param {Object} appointment - Appointment object with id, clientName, phone, date, time, service
 */
export const scheduleReminder = (appointment) => {
  try {
    // Get existing reminders
    const existingReminders = getScheduledReminders()
    
    // Check if reminder already exists for this appointment
    const existingIndex = existingReminders.findIndex(r => r.appointmentId === appointment.id)
    
    // Calculate reminder time (2 hours before appointment)
    const appointmentDateTime = new Date(`${appointment.date}T${appointment.time}`)
    const reminderDateTime = new Date(appointmentDateTime.getTime() - 2 * 60 * 60 * 1000) // 2 hours before
    
    // Only schedule if reminder time is in the future
    if (reminderDateTime > new Date()) {
      const reminder = {
        appointmentId: appointment.id,
        phone: appointment.phone,
        clientName: appointment.clientName,
        date: appointment.date,
        time: appointment.time,
        service: appointment.service,
        reminderTime: reminderDateTime.toISOString(),
        sent: false,
      }
      
      if (existingIndex >= 0) {
        // Update existing reminder
        existingReminders[existingIndex] = reminder
      } else {
        // Add new reminder
        existingReminders.push(reminder)
      }
      
      // Save to localStorage
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(existingReminders))
    }
  } catch (error) {
    console.error('Error scheduling reminder:', error)
  }
}

/**
 * Get all scheduled reminders
 * @returns {Array} Array of reminder objects
 */
export const getScheduledReminders = () => {
  try {
    const reminders = localStorage.getItem(REMINDERS_STORAGE_KEY)
    return reminders ? JSON.parse(reminders) : []
  } catch (error) {
    console.error('Error getting reminders:', error)
    return []
  }
}

/**
 * Remove a reminder for an appointment
 * @param {number|string} appointmentId - Appointment ID
 */
export const removeReminder = (appointmentId) => {
  try {
    const reminders = getScheduledReminders()
    const filtered = reminders.filter(r => r.appointmentId !== appointmentId)
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(filtered))
  } catch (error) {
    console.error('Error removing reminder:', error)
  }
}

/**
 * Check and send due reminders
 * This should be called periodically (e.g., every minute)
 */
export const checkAndSendReminders = async () => {
  try {
    const reminders = getScheduledReminders()
    const now = new Date()
    const dueReminders = reminders.filter(r => {
      const reminderTime = new Date(r.reminderTime)
      return !r.sent && reminderTime <= now
    })
    
    for (const reminder of dueReminders) {
      try {
        const message = generateReminderMessage(
          reminder.clientName,
          reminder.date,
          reminder.time,
          reminder.service
        )
        
        const success = await sendSms(reminder.phone, message)
        
        if (success) {
          // Mark as sent
          reminder.sent = true
          console.log(`Reminder sent successfully to ${reminder.clientName}`)
        } else {
          console.error(`Failed to send reminder to ${reminder.clientName}`)
        }
      } catch (error) {
        console.error(`Error sending reminder to ${reminder.clientName}:`, error)
      }
    }
    
    // Update reminders in storage
    const updatedReminders = reminders.map(r => {
      const due = dueReminders.find(dr => dr.appointmentId === r.appointmentId)
      return due ? { ...r, sent: due.sent } : r
    })
    
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(updatedReminders))
    
    // Clean up old sent reminders (older than 24 hours)
    const cleanedReminders = updatedReminders.filter(r => {
      if (r.sent) {
        const reminderTime = new Date(r.reminderTime)
        const hoursSinceReminder = (now - reminderTime) / (1000 * 60 * 60)
        return hoursSinceReminder < 24 // Keep for 24 hours
      }
      return true
    })
    
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(cleanedReminders))
    
    return dueReminders.length
  } catch (error) {
    console.error('Error checking reminders:', error)
    return 0
  }
}

/**
 * Initialize reminder checking (call this on app start)
 * Sets up an interval to check reminders every minute
 */
export const initializeReminderChecker = () => {
  // Check immediately
  checkAndSendReminders()
  
  // Then check every minute
  setInterval(() => {
    checkAndSendReminders()
  }, 60 * 1000) // 1 minute
}
