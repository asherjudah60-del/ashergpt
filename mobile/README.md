## AsherGPT (Expo) — Chat UI Shell

This is a minimal **React Native (Expo)** app that provides a chat interface shell with:

- Splash screen → chat screen navigation (stack)
- FlatList-based message list
- User/assistant message bubbles (dark theme)
- Hugging Face Inference API via a simple service layer
- Typing indicator + auto-scroll

### Run it

From `mobile/`:

```bash
npm install
npm run start
```

### Environment variables

Create `mobile/.env` (see `mobile/.env.example`) and set:

- `EXPO_PUBLIC_HF_TOKEN`: your Hugging Face access token
- `EXPO_PUBLIC_HF_MODEL` (optional): model id (defaults to `mistralai/Mistral-7B-Instruct-v0.2`)

Then **restart** Expo so it reloads environment variables.

### Project structure

- `components/`: reusable UI pieces (`MessageBubble`, `TypingIndicator`)
- `screens/`: `SplashScreen`, `ChatScreen`
- `services/`: `sendToAI(prompt)` Hugging Face Inference API call
- `constants/`: theme colors

