import React, { createContext, useContext, useState } from 'react'
import { EquipmentItem } from '../navigation/customer/types'

export type BookingSlot = {
  courtId: string
  courtName: string
  time: string
  price: number
}

export type BookingData = {
  // Field info
  fieldName: string
  fieldAddress: string
  // Date & slots
  date: string
  slots: BookingSlot[]
  // Equipment
  equipment: EquipmentItem[]
  // Customer
  customerName: string
  customerPhone: string
  orderId: string
  // Totals
  courtTotal: number
  equipmentTotal: number
  grandTotal: number
}

type BookingContextType = {
  booking: BookingData
  setField: (name: string, address: string) => void
  setDate: (date: string) => void
  setSlots: (slots: BookingSlot[]) => void
  setEquipment: (items: EquipmentItem[]) => void
  resetBooking: () => void
}

const defaultBooking: BookingData = {
  fieldName: 'Sân Bóng Chảo Lửa',
  fieldAddress: '30 Phan Thúc Duyện, P.4, Tân Bình, TP.HCM',
  date: '',
  slots: [],
  equipment: [],
  customerName: 'Nguyễn Văn A',
  customerPhone: '090 123 4567',
  orderId: '36421',
  courtTotal: 0,
  equipmentTotal: 0,
  grandTotal: 0,
}

const BookingContext = createContext<BookingContextType>({
  booking: defaultBooking,
  setField: () => {},
  setDate: () => {},
  setSlots: () => {},
  setEquipment: () => {},
  resetBooking: () => {},
})

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [booking, setBooking] = useState<BookingData>({ ...defaultBooking })

  const recalculate = (slots: BookingSlot[], equipment: EquipmentItem[]) => {
    const courtTotal = slots.reduce((sum, s) => sum + s.price, 0)
    const equipmentTotal = equipment.reduce((sum, e) => sum + e.price * e.quantity, 0)
    return { courtTotal, equipmentTotal, grandTotal: courtTotal + equipmentTotal }
  }

  const setField = (name: string, address: string) => {
    setBooking(prev => ({ ...prev, fieldName: name, fieldAddress: address }))
  }

  const setDate = (date: string) => {
    setBooking(prev => ({ ...prev, date }))
  }

  const setSlots = (slots: BookingSlot[]) => {
    setBooking(prev => {
      const totals = recalculate(slots, prev.equipment)
      return { ...prev, slots, ...totals }
    })
  }

  const setEquipment = (items: EquipmentItem[]) => {
    setBooking(prev => {
      const totals = recalculate(prev.slots, items)
      return { ...prev, equipment: items, ...totals }
    })
  }

  const resetBooking = () => {
    setBooking({ ...defaultBooking })
  }

  return (
    <BookingContext.Provider value={{ booking, setField, setDate, setSlots, setEquipment, resetBooking }}>
      {children}
    </BookingContext.Provider>
  )
}

export const useBooking = () => useContext(BookingContext)
