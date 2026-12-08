import axios from "axios";

const api=axios.create({
    baseURL:import.meta.env.VITE_SERVER_URL,
    withCredentials:true
})
api.interceptors.request.use((config) => {
    const guestId = sessionStorage.getItem('cortex_guest_id')
    if (guestId) config.headers['x-guest-id'] = guestId
    return config
})

export default api

