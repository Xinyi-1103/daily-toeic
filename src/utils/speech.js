export function speakEnglish(text, rate = 0.94) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false
  }

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = rate
    utterance.pitch = 1

    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find((v) => v.lang === 'en-US' && /Google|Samantha|Natural|Aria/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en'))

    if (preferred) {
      utterance.voice = preferred
    }

    window.speechSynthesis.speak(utterance)
    return true
  } catch {
    return false
  }
}
