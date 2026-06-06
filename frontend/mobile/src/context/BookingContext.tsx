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
  masan?: string
}

export type BookingPayment = {
  provider: string
  orderCode: number
  paymentLinkId: string | null
  checkoutUrl: string
  qrCode: string
  amount: number
  status: string
  accountNumber: string | null
  accountName: string | null
  bin: string | null
  expiresAt: string | null
  paidAt: string | null
  canceledAt: string | null
  cancelReason: string | null
}

export type BookingData = {
  macs: string
  fieldName: string
  fieldAddress: string
  date: string
  slots: BookingSlot[]
  equipment: EquipmentItem[]
  customerName: string
  customerPhone: string
  note: string
  orderId: string
  payment: BookingPayment | null
  courtTotal: number
  equipmentTotal: number
  grandTotal: number
  discountAmount: number
  discountRate: number
  discountRankName: string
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
  setPayment: (payment: BookingPayment | null) => void
  resetBooking: () => void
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
  payment: null,
  courtTotal: 0,
  equipmentTotal: 0,
  grandTotal: 0,
  discountAmount: 0,
  discountRate: 0,
  discountRankName: '',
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
  setPayment: () => {},
  resetBooking: () => {},
  setBooking: () => {},
})

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [booking, setBooking] = useState<BookingData>({ ...defaultBooking })

  const recalculate = (slots: BookingSlot[], equipment: EquipmentItem[]) => {
    const courtTotal = slots.reduce((sum, slot) => sum + slot.price, 0)
    const equipmentTotal = equipment.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return { courtTotal, equipmentTotal, grandTotal: courtTotal + equipmentTotal }
  }

  const clearPaymentDraft = (draft: BookingData) => ({
    ...draft,
    orderId: '',
    payment: null,
    discountAmount: 0,
    discountRate: 0,
    discountRankName: '',
  })

  const setField = (macs: string, name: string, address: string) => {
    setBooking(prev => clearPaymentDraft({ ...prev, macs, fieldName: name, fieldAddress: address }))
  }

  const setDate = (date: string) => {
    setBooking(prev => clearPaymentDraft({ ...prev, date }))
  }

  const setSlots = (slots: BookingSlot[]) => {
    setBooking(prev => {
      const totals = recalculate(slots, prev.equipment)
      return clearPaymentDraft({ ...prev, slots, ...totals })
    })
  }

  const setEquipment = (items: EquipmentItem[]) => {
    setBooking(prev => {
      const totals = recalculate(prev.slots, items)
      return clearPaymentDraft({ ...prev, equipment: items, ...totals })
    })
  }

  const setCustomer = (name: string, phone: string) => {
    setBooking(prev => clearPaymentDraft({ ...prev, customerName: name, customerPhone: phone }))
  }

  const setNote = (note: string) => {
    setBooking(prev => clearPaymentDraft({ ...prev, note }))
  }

  const setOrderId = (id: string) => {
    setBooking(prev => ({ ...prev, orderId: id }))
  }

  const setPayment = (payment: BookingPayment | null) => {
    setBooking(prev => ({ ...prev, payment }))
  }

  const resetBooking = () => {
    setBooking({ ...defaultBooking })
  }

  return (
    <BookingContext.Provider
      value={{
        booking,
        setField,
        setDate,
        setSlots,
        setEquipment,
        setCustomer,
        setNote,
        setOrderId,
        setPayment,
        resetBooking,
        setBooking,
      }}>
      {children}
    </BookingContext.Provider>
  )
}

export const useBooking = () => useContext(BookingContext)
