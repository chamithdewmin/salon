import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

const GuidedTourContext = createContext()

export const useGuidedTour = () => {
  const context = useContext(GuidedTourContext)
  if (!context) {
    throw new Error('useGuidedTour must be used within a GuidedTourProvider')
  }
  return context
}

export const GuidedTourProvider = ({ children }) => {
  const [isActive, setIsActive] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [hasCompletedTour, setHasCompletedTour] = useState(false)

  // Load tour completion status from localStorage
  useEffect(() => {
    const completed = localStorage.getItem('guidedTourCompleted')
    if (completed === 'true') {
      setHasCompletedTour(true)
    }
  }, [])

  // Check if this is first-time user and auto-start tour
  useEffect(() => {
    const completed = localStorage.getItem('guidedTourCompleted')
    const hasSeenWelcome = localStorage.getItem('guidedTourSeen')
    
    if (!completed && !hasSeenWelcome) {
      // Small delay to ensure UI is ready
      setTimeout(() => {
        setIsActive(true)
        localStorage.setItem('guidedTourSeen', 'true')
      }, 1000)
    }
  }, [])

  const startTour = useCallback(() => {
    setCurrentStep(0)
    setIsActive(true)
  }, [])

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => prev + 1)
  }, [])

  const previousStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(0, prev - 1))
  }, [])

  const skipTour = useCallback(() => {
    setIsActive(false)
    setCurrentStep(0)
  }, [])

  const finishTour = useCallback(() => {
    setIsActive(false)
    setCurrentStep(0)
    setHasCompletedTour(true)
    localStorage.setItem('guidedTourCompleted', 'true')
  }, [])

  const resetTour = useCallback(() => {
    setHasCompletedTour(false)
    setCurrentStep(0)
    setIsActive(false)
    localStorage.removeItem('guidedTourCompleted')
    localStorage.removeItem('guidedTourSeen')
  }, [])

  const value = {
    isActive,
    currentStep,
    hasCompletedTour,
    startTour,
    nextStep,
    previousStep,
    skipTour,
    finishTour,
    resetTour,
  }

  return (
    <GuidedTourContext.Provider value={value}>
      {children}
    </GuidedTourContext.Provider>
  )
}
