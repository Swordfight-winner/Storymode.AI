# Storymode.AI

Storymode runs a small language model in your browser using your device's CPU or GPU. Story ideas and generated chapters stay in the page and are not sent to an AI service. Stories are cleared when you close, reload, or start a new story; use **Save story** to download a text file you want to keep.

## Open the app

Visit [Storymode](https://swordfight-winner.github.io/Storymode.AI/) on your phone or computer. The GitHub Pages site only serves the app files; story generation runs in your browser.

The first generation downloads the Transformers.js runtime and about 500–800 MB of quantized model weights from public CDNs, depending on device acceleration. Keep the page open while it loads. The browser caches the model for later use, but offline availability depends on the browser retaining its cache. No API key or paid credits are required.

The app tries WebGPU when available and falls back to WebAssembly on the CPU. Generation may be slow on phones, and the small model can produce less polished stories than a hosted model.

## Run from a local checkout

Requires Python 3; no Python packages or API keys are needed.

```sh
python3 server.py
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). An internet connection is needed the first time to download the runtime and model. Your prompts and stories are not uploaded.
