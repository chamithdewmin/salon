// SMS Service - Direct API integration with smslenz.lk
// Based on Java implementation

const USER_ID = "75"
const API_KEY = "13ca3f2f-c58e-45c4-b985-b41483e5a81c"
const SENDER_ID = "MAGICAL"
const SMS_API_URL = "https://smslenz.lk/api/send-sms"

/**
 * Send SMS to a phone number
 * @param {string} number - Phone number (e.g., "0771234567")
 * @param {string} message - Message to send
 * @returns {Promise<boolean>} - Returns true if SMS sent successfully, false otherwise
 */
export const sendSms = async (number, message) => {
  try {
    // Prepare form data
    const params = new URLSearchParams()
    params.append('user_id', USER_ID)
    params.append('api_key', API_KEY)
    params.append('sender_id', SENDER_ID)
    params.append('contact', number)
    params.append('message', message)

    // Send POST request
    const response = await fetch(SMS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    })

    return response.ok
  } catch (error) {
    console.error('SMS Service Error:', error)
    return false
  }
}

/**
 * Format date for SMS message
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} - Formatted date
 */
export const formatDateForSMS = (dateString) => {
  const date = new Date(dateString)
  const day = date.getDate()
  const month = date.toLocaleString('default', { month: 'long' })
  const year = date.getFullYear()
  return `${day} ${month} ${year}`
}

/**
 * Format time for SMS message
 * @param {string} timeString - Time string (HH:MM)
 * @returns {string} - Formatted time (12-hour format)
 */
export const formatTimeForSMS = (timeString) => {
  const [hours, minutes] = timeString.split(':')
  const hour = parseInt(hours)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

/**
 * Generate appointment confirmation message
 * @param {string} clientName - Client name
 * @param {string} date - Appointment date (YYYY-MM-DD)
 * @param {string} time - Appointment time (HH:MM)
 * @param {string} service - Service name
 * @returns {string} - Formatted message
 */
export const generateConfirmationMessage = (clientName, date, time, service) => {
  const formattedDate = formatDateForSMS(date)
  const formattedTime = formatTimeForSMS(time)
  return `Dear ${clientName}, your appointment has been confirmed for ${formattedDate} at ${formattedTime} for ${service}. Thank you! - Salon Magical`
}

/**
 * Generate appointment cancellation message
 * @param {string} clientName - Client name
 * @param {string} date - Appointment date (YYYY-MM-DD)
 * @param {string} time - Appointment time (HH:MM)
 * @returns {string} - Formatted message
 */
export const generateCancellationMessage = (clientName, date, time) => {
  const formattedDate = formatDateForSMS(date)
  const formattedTime = formatTimeForSMS(time)
  return `Dear ${clientName}, your appointment scheduled for ${formattedDate} at ${formattedTime} has been cancelled. Please contact us to reschedule. - Salon Magical`
}

/**
 * Generate appointment update message
 * @param {string} clientName - Client name
 * @param {string} date - Appointment date (YYYY-MM-DD)
 * @param {string} time - Appointment time (HH:MM)
 * @param {string} service - Service name
 * @returns {string} - Formatted message
 */
export const generateUpdateMessage = (clientName, date, time, service) => {
  const formattedDate = formatDateForSMS(date)
  const formattedTime = formatTimeForSMS(time)
  return `Dear ${clientName}, your appointment has been updated to ${formattedDate} at ${formattedTime} for ${service}. - Salon Magical`
}

/**
 * Generate appointment reminder message (2 hours before)
 * @param {string} clientName - Client name
 * @param {string} date - Appointment date (YYYY-MM-DD)
 * @param {string} time - Appointment time (HH:MM)
 * @param {string} service - Service name
 * @returns {string} - Formatted message
 */
export const generateReminderMessage = (clientName, date, time, service) => {
  const formattedDate = formatDateForSMS(date)
  const formattedTime = formatTimeForSMS(time)
  return `Dear ${clientName}, your appointment is today at ${formattedTime} for ${service}. If you are not coming, your appointment will be cancelled. Please confirm your attendance. - Salon Magical`
}
