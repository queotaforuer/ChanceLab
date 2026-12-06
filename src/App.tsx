import { useEffect } from 'react'
import { prepareSound } from './audio/throwSound'
import { useAppStore } from './store/useAppStore'
import { HistoryPanel } from './components/history/HistoryPanel'
import { LabPanel } from './components/lab/LabPanel'
import { Footer, Header, Hero } from './components/layout/SiteChrome'
import { TheorySection } from './components/theory/TheorySection'

export default function App() {
  useEffect(() => {
    function unlock(event: Event) {
      if (!event.isTrusted) return
      prepareSound(useAppStore.getState().soundEnabled)
      cleanup()
    }
    function cleanup() {
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('click', unlock)
    window.addEventListener('keydown', unlock)
    return cleanup
  }, [])

  return <>
    <div id="top" aria-hidden="true" />
    <Header />
    <main className="frame">
      <Hero />
      <LabPanel />
      <HistoryPanel />
      <TheorySection />
    </main>
    <Footer />
  </>
}
