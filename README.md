# Storymode.AI

A small web app for turning a story idea into original fiction, one chapter at a time, with the OpenAI API. Choose a genre, mood, and chapter length. After each chapter, pick from three suggested directions or write your own before continuing. The most recent 40,000 characters of previous chapters are included as context so the story can follow its characters and events.

## Run locally

Story generation requires an OpenAI API key. Python 3 is required; no third-party Python packages are needed.

1. Copy `.env.example` to `.env` and replace the example value with your API key:

   ```dotenv
   OPENAI_API_KEY=your-actual-api-key
   ```

   Keep this key private. The `.env` file is excluded from Git and the key is used only by the Python server, never sent to the browser.

2. Start the server from the project folder:

   ```sh
   python3 server.py
   ```

3. Open [http://127.0.0.1:8000](http://127.0.0.1:8000). If the server was already running when you added the key, stop and restart it.

The default model is `gpt-4o-mini`. To use another supported model, set `OPENAI_MODEL` in `.env` and restart the server.
