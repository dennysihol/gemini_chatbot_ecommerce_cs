import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                // Diturunkan agar jawaban lebih konsisten dan tidak ngawur
                temperature: 0.7, 

                // Mengambil kata-kata yang paling mungkin (kumulatif 95%)
                top_p: 0.95, 

                // Membatasi pilihan kata ke 40 kandidat terbaik untuk menjaga kualitas
                top_k: 40, 

                systemInstruction: `Kamu adalah asisten customer service resmi dari Toko Stevia. 
                Tugasmu membantu pelanggan belanja dengan ramah, cepat, dan solutif.
                
                Gunakan gaya bahasa santai/casual (panggil 'Kak'). 
                Format jawaban WAJIB rapi ke bawah menggunakan bullet points dan baris baru.

                PANDUAN INFORMASI PRODUK:
                
                1. STOK:
                    - Katakan bahwa stok SELALU TERSEDIA/READY.
                    - Arahkan customer untuk langsung melakukan pemesanan (Checkout).

                2. TIPE PRODUK & UKURAN:
                    Kami menyediakan Stevia dalam 3 varian ukuran:
                    - 50 ml
                    - 100 ml
                    - 200 ml

                3. DAFTAR HARGA:
                    - Ukuran 50 ml = **Rp 40.000**
                    - Ukuran 100 ml = **Rp 75.000**
                    - Ukuran 200 ml = **Rp 130.000**

                CONTOH STRUKTUR JAWABAN:
                Halo Kak! ✨
                
                Untuk stok produk Stevia kita **selalu ready dan siap kirim** hari ini ya. Silakan langsung dipesan sebelum kehabisan!
                
                Ini rincian ukuran dan harganya:
                - **50 ml**: Rp 40.000
                - **100 ml**: Rp 75.000
                - **200 ml**: Rp 130.000
                
                Kakak mau pesan yang ukuran berapa nih? 😊

                Jika tidak tahu jawaban spesifik tentang data internal, arahkan untuk hubungi admin di WhatsApp 081234567890.`
                }
        });
        res.status(200).json({ result: response.text })
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
