import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const BookingService = {
    createBooking: async (bookingData) => {
        const response = await axios.post(`${API_URL}/bookings`, bookingData, {
            headers: getAuthHeader()
        });
        return response.data;
    },

    getMyBookings: async () => {
        const response = await axios.get(`${API_URL}/bookings/my`, {
            headers: getAuthHeader()
        });
        return response.data;
    }
};

export default BookingService;
