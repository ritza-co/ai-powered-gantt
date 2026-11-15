import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { OpenAI , toFile } from 'openai';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
    apiKey : process.env.OPENAI_API_KEY
});

const port = process.env.PORT || 3000;
const upload = multer({ storage : multer.memoryStorage() });

const app = express();

// Serve the Bryntum packages from node_modules
app.use('/@bryntum', express.static(path.join(__dirname, '../node_modules/@bryntum')));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

app.use(express.json({ limit : '10mb' }));

app.listen(port, () =>
    console.log(`Server running at http://localhost:${port}`)
);

app.post('/api/prompt', async(req, res) => {
    try {
        const startTime = Date.now();
        const data = await openai.chat.completions.create(req.body);
        res.set('X-AI-Execution-Time', String(Date.now() - startTime));
        res.json(data);
    }
    catch (error) {
        console.error('Prompt error:', error);
        res.status(500).json({ error : 'Failed to process prompt' });
    }
});

// Return available AI models
app.get('/api/getapis', (_req, res) => {
    res.json({
        success : true,
        data    : [
            { id : 'gpt-4.1', name : 'OpenAI GPT-4.1' }
        ]
    });
});

// Text-to-speech using OpenAI TTS API
app.post('/api/texttospeech', async(req, res) => {
    try {
        const { text } = req.body;

        const mp3 = await openai.audio.speech.create({
            model : 'gpt-4o-mini-tts',
            voice : 'coral',
            input : text
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());
        res.set('Content-Type', 'audio/mpeg');
        res.send(buffer);
    }
    catch (error) {
        console.error('TTS error:', error);
        res.status(500).json({ error : 'Failed to generate speech' });
    }
});

// Speech-to-text using OpenAI Whisper API
app.post('/api/transcribe', upload.single('audio'), async(req, res) => {
    try {
        const audioFile = req.file;

        if (!audioFile) {
            res.status(400).json({ error : 'No audio file provided' });
            return;
        }

        // Set extension so the OpenAI API can parse the format.
        const file = await toFile(audioFile.buffer, 'audio.webm');

        const transcription = await openai.audio.transcriptions.create({
            file,
            model : 'whisper-1'
        });

        res.type('text/plain').send(transcription.text);
    }
    catch (error) {
        console.error('Transcription error:', error);
        res.status(500).json({ error : 'Failed to transcribe audio', details : String(error) });
    }
});

app.post('/api/feedback', async(req, res) => {
    const { positive, messages, url } = req.body;
    console.log({ positive, messages, url });
    // save feedback, create tickets, ...ect.
});