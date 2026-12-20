// Text-to-speech for Limah using the browser's built-in voices (no cost, no API key).
// We look for a natural-sounding female English voice; which voices exist depends on the visitor's device.
const FEMALE = /(female|woman|ezinne|zira|hazel|susan|samantha|victoria|karen|moira|tessa|fiona|serena|allison|ava\b|aria|jenny|sonia|libby|natasha|clara|emily|michelle|joanna|salli|kendra|kimberly|ivy|amy|emma|nicole|catherine|heather|google uk english female|google us english)/i;
const MALE = /(\bmale\b|\bman\b|david|mark|george|james|daniel|richard|guy|ryan|alex|fred|thomas|abeo|liam|brian|google uk english male)/i;

export const voiceSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const have = window.speechSynthesis.getVoices();
    if (have.length) return resolve(have);
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1200); // some browsers never fire the event
  });
}

function pick(voices: SpeechSynthesisVoice[]) {
  const en = voices.filter((v) => /^en/i.test(v.lang));
  const female = en.filter((v) => FEMALE.test(v.name) && !MALE.test(v.name));
  const rank = (v: SpeechSynthesisVoice) => (/en[-_]NG/i.test(v.lang) ? 0 : /en[-_]GB/i.test(v.lang) ? 1 : /en[-_]US/i.test(v.lang) ? 2 : 3) + (/natural|online|neural/i.test(v.name) ? -0.5 : 0);
  return [...female].sort((a, b) => rank(a) - rank(b))[0] || en.find((v) => !MALE.test(v.name)) || en[0] || null;
}

let current = 0;
export function stopSpeaking() { if (voiceSupported) { current++; window.speechSynthesis.cancel(); } }

/** Speaks the text sentence by sentence (long utterances get cut off by some browsers). Resolves when finished. */
export async function speak(text: string, onStart?: () => void): Promise<void> {
  if (!voiceSupported) return;
  const id = ++current;
  window.speechSynthesis.cancel();
  const voice = pick(await voicesReady());
  const parts = text.replace(/https?:\/\/\S+/g, '').replace(/[*_#`]/g, '').match(/[^.!?\n]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  await new Promise<void>((resolve) => {
    let n = 0;
    const next = () => {
      if (id !== current || n >= parts.length) return resolve();
      const u = new SpeechSynthesisUtterance(parts[n++]);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
      u.pitch = 1.12; u.rate = 0.97; u.volume = 1;
      if (n === 1) u.onstart = () => onStart?.();
      u.onend = next; u.onerror = () => resolve();
      window.speechSynthesis.speak(u);
    };
    setTimeout(next, 60); // Chrome needs a tick after cancel()
  });
}
