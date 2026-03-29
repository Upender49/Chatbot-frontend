import axios from 'axios';

const API_URL = 'https://cms-campusflow-chatbot.onrender.com/ai/chat/college';

export const sendChatStream = async (payload, callbacks) => {
    const { onData, onError, onComplete } = callbacks;
    let seenBytes = 0;
    let buffer = "";

    try {
        await axios.post(API_URL, payload, {
            headers: { 'Content-Type': 'application/json' },
            responseType: 'text',
            onDownloadProgress: (progressEvent) => {
                const responseText = progressEvent.event.target.responseText;
                const newChunk = responseText.substring(seenBytes);
                seenBytes = responseText.length;

                buffer += newChunk;
                const lines = buffer.split('\n');
                
                buffer = lines.pop();

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.slice(6).trim();
                        if (!dataStr) continue;
                        
                        try {
                            const data = JSON.parse(dataStr);
                            onData(data); // Send the parsed JSON back to the UI
                        } catch (e) {
                            console.error("Error parsing SSE JSON:", e, dataStr);
                        }
                    }
                }
            }
        });
        
        if (onComplete) onComplete();

    } catch (error) {
        console.error("Axios Connection Error:", error);
        if (onError) onError(error);
    }
};