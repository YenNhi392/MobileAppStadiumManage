import React, { createContext, useContext, useState } from 'react'
import { EquipmentItem } from '../navigation/customer/types'

export type BookingSlot = {
  courtId: string
  courtName: string
  time: string
  price: number
  giobd?: string
  giokt?: string
  maloaithethao?: string
}

export type BookingData = {
  // Cơ sở
  macs: string
  fieldName: string
  fieldAddress: string
  // Ngày & slots
  date: string
  slots: BookingSlot[]
  // Dụng cụ
  equipment: EquipmentItem[]
  // Thông tin khách hàng thật (load từ profile API)
  customerName: string
  customerPhone: string
  // Ghi chú
  note: string
  // Mã phiếu thuê (sau khi tạo thành công)
  orderId: string
  // Tổng tiền
  courtTotal: number
  equipmentTotal: number
  grandTotal: number
}

type BookingContextType = {
  booking: BookingData
  setField: (macs: string, name: string, address: string) => void
  setDate: (date: string) => void
  setSlots: (slots: BookingSlot[]) => void
  setEquipment: (items: EquipmentItem[]) => void
  setCustomer: (name: string, phone: string) => void
  setNote: (note: string) => void
  setOrderId: (id: string) => void
  resetBooking: () => void
  // Chuẩn hóa type của setBooking theo đúng useState của React
  setBooking: React.Dispatch<React.SetStateAction<BookingData>>
}

const defaultBooking: BookingData = {
  macs: '',
  fieldName: '',
  fieldAddress: '',
  date: '',
  slots: [],
  equipment: [],
  customerName: '',
  customerPhone: '',
  note: '',
  orderId: '',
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
  setCustomer: () => {},
  setNote: () => {},
  setOrderId: () => {},
  resetBooking: () => {},
  // 👉 1. FIX LỖI THIẾU Ở ĐÂY (Default Value)
  setBooking: () => {}, 
})

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [booking, setBooking] = useState<BookingData>({ ...defaultBooking })

  const recalculate = (slots: BookingSlot[], equipment: EquipmentItem[]) => {
    const courtTotal = slots.reduce((sum, s) => sum + s.price, 0)
    const equipmentTotal = equipment.reduce((sum, e) => sum + e.price * e.quantity, 0)
    return { courtTotal, equipmentTotal, grandTotal: courtTotal + equipmentTotal }
  }

  const setField = (macs: string, name: string, address: string) => {
    setBooking(prev => ({ ...prev, macs, fieldName: name, fieldAddress: address }))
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

  const setCustomer = (name: string, phone: string) => {
    setBooking(prev => ({ ...prev, customerName: name, customerPhone: phone }))
  }

  const setNote = (note: string) => {
    setBooking(prev => ({ ...prev, note }))
  }

  const setOrderId = (id: string) => {
    setBooking(prev => ({ ...prev, orderId: id }))
  }

  const resetBooking = () => {
    setBooking({ ...defaultBooking })
  }

  return (
    <BookingContext.Provider value={{
      booking,
      setField,
      setDate,
      setSlots,
      setEquipment,
      setCustomer,
      setNote,
      setOrderId,
      resetBooking,
      setBooking, 
    }}>
      {children}
    </BookingContext.Provider>
  )
}

export const useBooking = () => useContext(BookingContext)