import { useLayoutEffect, useRef } from 'react'
import { prepareSound } from '../../audio/throwSound'
import { useAppStore } from '../../store/useAppStore'
import { Icon } from '../ui/Icon'
import styles from './SiteChrome.module.css'

export function Header() {
  const sound = useAppStore((state) => state.soundEnabled)
  const toggle = useAppStore((state) => state.toggleSound)
  const header = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const node = header.current
    if (!node) return
    const root = document.documentElement
    const measure = () => root.style.setProperty('--header-height', `${node.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => { observer.disconnect(); root.style.removeProperty('--header-height') }
  }, [])
  return <header className={styles.header} ref={header}>
    <div className={`frame ${styles.headerInner}`}>
      <a className={styles.brand} href="#top"><span aria-hidden="true" className={styles.brandMark}>✳</span>ChanceLab</a>
      <nav aria-label="Разделы" className={styles.nav}>
        <a href="#lab">Лаборатория</a><a href="#history">История</a><a href="#theory">Теория</a>
      </nav>
      <button type="button" className={styles.sound} aria-label="Звуковые эффекты" aria-pressed={sound} onClick={() => { toggle(); prepareSound(useAppStore.getState().soundEnabled) }}>
        <Icon name={sound ? 'audio' : 'sound'} /><span>Звук {sound ? 'вкл.' : 'выкл.'}</span>
      </button>
    </div>
  </header>
}

export function Hero() {
  return <section className={styles.hero} aria-labelledby="hero-title">
    <p className={`label ${styles.kicker}`}><span /> Интерактивная лаборатория вероятностей</p>
    <div className={styles.heroGrid}>
      <h1 id="hero-title">Как ведёт себя<br /><em>случайность?</em></h1>
      <p className={styles.intro}>Подбрасывайте монету, бросайте кубик и наблюдайте, как результаты эксперимента соотносятся с теорией.</p>
    </div>
  </section>
}

export function Footer() {
  return <footer className={`frame ${styles.footer}`}><a href="#top" className={styles.brand}>ChanceLab<span className={styles.dot}>.</span></a><span className="label">Лаборатория вероятностей</span><a href="#top">Наверх ↑</a></footer>
}
