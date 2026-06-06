export type EquipmentItem = {
    id: string;
    name: string;
    equipmentId?: string;
    sportId?: string;
    sportName?: string;
    slotIds?: string[];
    price: number;
    unit: string;
    quantity: number;
    dongiachothue: number;
};

export type CustomerHomeStackParamList = {
    CustomerHome: undefined;
    CustomerProfile: undefined;
    CustomerHistory: undefined;
    BookingDetail: { bookingId: string };
    CustomerBooking: undefined;
    CustomerBookingConfirm: { equipment?: EquipmentItem[] } | undefined;
    CustomerTransaction: undefined;
    CustomerTransactionSuccess: undefined;
    CustomerWaitingConfirmBookingDetail: { bookingId?: string } | undefined;
    CustomerSearch: undefined;
    CustomerSearchTuning: undefined;
    CustomerSearchResult: undefined;
    CustomerEquipmentAdding: undefined;
    CustomerInformationEditing: undefined;
    // Add other customer screens here later, e.g.:
};
