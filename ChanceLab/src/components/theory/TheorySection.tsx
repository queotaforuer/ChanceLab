import { useAppStore } from '../../store/useAppStore'
import styles from './TheorySection.module.css'

export function TheorySection() {
  const hasGraph = useAppStore((state) => state.status === 'idle' || state.currentResult !== null)
  return <section id="theory" className={styles.theory} aria-labelledby="theory-title">
    <div><p className="label muted">Коротко о вероятности</p><h2 id="theory-title">От опыта к теории</h2></div>
    <div className={styles.cards}>
      <article><span className="label">01 / Частота</span><h3>Экспериментальная вероятность</h3><p><strong>P<sub>эксп</sub> = k / n</strong>, где <var>k</var> — сколько раз выпал выбранный исход, а <var>n</var> — сколько испытаний выполнено. Например, 54 орла из 100 бросков дают 54%.</p></article>
      <article><span className="label">02 / Ожидание</span><h3>Теоретическая вероятность</h3><p>Если все исходы равновероятны, <strong>P<sub>теор</sub> = m / s</strong>, где <var>m</var> — число подходящих исходов, а <var>s</var> — число всех исходов. Для одного исхода честной монеты это 1/2, для грани честного кубика — 1/6.</p></article>
      <article><span className="label">03 / Большие числа</span><h3>Что меняется с числом бросков</h3><p>При большом числе независимых бросков доля исхода обычно становится ближе к его теоретической вероятности. После отдельного броска она всё ещё может отдалиться от неё.</p>{hasGraph && <p className={styles.graphLink}><a href="#probability-dynamics">Посмотрите на графике</a>, как линии исходов колеблются относительно пунктирной линии теории.</p>}</article>
    </div>
  </section>
}
