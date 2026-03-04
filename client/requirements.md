## Packages
(none needed beyond base stack)

## Notes
- Audio/TTS in Sala de Espera relies on standard Web APIs (`AudioContext` and `SpeechSynthesis`).
- Browsers require user interaction before playing audio, so the `/sala-espera` screen includes an "Activar Sistema" overlay.
- Tailwind config should extend fontFamily to include 'Outfit' (display) and 'Plus Jakarta Sans' (sans).
