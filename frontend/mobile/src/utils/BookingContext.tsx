'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { BookingItem, EquipmentRentalItem, Field, TimeSlot, Equipment, Facility } from './types'

interface BookingContextType {
  // Selected facility
  selectedFacility: Facility | null
  setSelectedFacility: (facility: Facility | null) => void
  
  // Booking items
  bookingItems: BookingItem[]
  addBookingItem: (field: Field, timeSlots: TimeSlot[], date: string) => void
  removeBookingItem: (fieldId: string, date: string) => void
  clearBookingItems: () => void
  
  // Equipment items
  equipmentItems: EquipmentRentalItem[]
  addEquipmentItem: (equipment: Equipment, quantity: number, timeSlots: TimeSlot[]) => void
  updateEquipmentQuantity: (equipmentId: string, quantity: number) => void
  removeEquipmentItem: (equipmentId: string) => void
  clearEquipmentItems: () => void
  
  // Cart totals
  getBookingTotal: () => number
  getEquipmentTotal: () => number
  getGrandTotal: () => number
  getTotalHours: () => number
  
  // Clear all
  clearCart: () => void
}

const BookingContext = createContext<BookingContextType | undefined>(undefined)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null)
  const [bookingItems, setBookingItems] = useState<BookingItem[]>([])
  const [equipmentItems, setEquipmentItems] = useState<EquipmentRentalItem[]>([])
  
  const addBookingItem = (field: Field, timeSlots: TimeSlot[], date: string) => {
    setBookingItems(prev => {
      // Check if already exists
      const existingIndex = prev.findIndex(
        item => item.field.id === field.id && item.date === date
      )
      
      if (existingIndex >= 0) {
        // Update existing
        const updated = [...prev]
        updated[existingIndex] = { field, timeSlots, date }
        return updated
      }
      
      // Add new
      return [...prev, { field, timeSlots, date }]
    })
  }
  
  const removeBookingItem = (fieldId: string, date: string) => {
    setBookingItems(prev => 
      prev.filter(item => !(item.field.id === fieldId && item.date === date))
    )
  }
  
  const clearBookingItems = () => setBookingItems([])
  
  const addEquipmentItem = (equipment: Equipment, quantity: number, timeSlots: TimeSlot[]) => {
    setEquipmentItems(prev => {
      const existingIndex = prev.findIndex(item => item.equipment.id === equipment.id)
      
      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = { equipment, quantity, timeSlots }
        return updated
      }
      
      return [...prev, { equipment, quantity, timeSlots }]
    })
  }
  
  const updateEquipmentQuantity = (equipmentId: string, quantity: number) => {
    if (quantity <= 0) {
      removeEquipmentItem(equipmentId)
      return
    }
    
    setEquipmentItems(prev =>
      prev.map(item =>
        item.equipment.id === equipmentId
          ? { ...item, quantity }
          : item
      )
    )
  }
  
  const removeEquipmentItem = (equipmentId: string) => {
    setEquipmentItems(prev => prev.filter(item => item.equipment.id !== equipmentId))
  }
  
  const clearEquipmentItems = () => setEquipmentItems([])
  
  const getTotalHours = () => {
    return bookingItems.reduce((total, item) => total + item.timeSlots.length, 0)
  }
  
  const getBookingTotal = () => {
    return bookingItems.reduce((total, item) => {
      return total + (item.field.pricePerHour * item.timeSlots.length)
    }, 0)
  }
  
  const getEquipmentTotal = () => {
    const hours = getTotalHours()
    return equipmentItems.reduce((total, item) => {
      return total + (item.equipment.pricePerHour * item.quantity * hours)
    }, 0)
  }
  
  const getGrandTotal = () => getBookingTotal() + getEquipmentTotal()
  
  const clearCart = () => {
    setBookingItems([])
    setEquipmentItems([])
    setSelectedFacility(null)
  }
  
  return (
    <BookingContext.Provider value={{
      selectedFacility,
      setSelectedFacility,
      bookingItems,
      addBookingItem,
      removeBookingItem,
      clearBookingItems,
      equipmentItems,
      addEquipmentItem,
      updateEquipmentQuantity,
      removeEquipmentItem,
      clearEquipmentItems,
      getBookingTotal,
      getEquipmentTotal,
      getGrandTotal,
      getTotalHours,
      clearCart
    }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider')
  }
  return context
}
