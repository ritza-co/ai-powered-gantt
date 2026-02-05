# AI-powered Bryntum Gantt

Bryntum Gantt with Bryntum's AI assistant feature.

## Requirements

- Node.js version 18+
- An OpenAI API key for text generation, text to speech, and speech to text APIs

If you use a different AI provider or want to give users multiple AI provider options, you'll need to adjust the Express APIs.

## Add environment variables

Add the following environmental variables to the `.env` file:

```
PORT=3000
OPENAI_API_KEY=your_api_key_here
```

Add your Open AI API key to the `OPENAI_API_KEY` variable.

## Install the dependencies

Run the following command to install the project dependencies:

```bash
npm install
```

⚠️ You need a Bryntum licence to install the Bryntum dependencies. If you don't have one, install the [trial packages](https://bryntum.com/products/gantt/docs/guide/Gantt/integration/javascript/multiple-products).


## Run the development server

Run the Express development server:

```bash
npm run dev
```

The server will start on `http://localhost:3000`.