import axios from "axios";
export const ai_api = axios.create({
    baseURL : 'https://cms-campusflow-chatbot.onrender.com'
})