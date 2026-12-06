import { useState } from 'react'

const storageKey = 'chancelab:offline-probe:count'

function readCounter() {
  try {
    const count = Number(window.localStorage.getItem(storageKey) ?? '0')
    if (!Number.isSafeInteger(count) || count < 0) {
      return { count: 0, error: 'Сохранённое значение счётчика некорректно.' }
    }
    return { count, error: null }
  } catch {
    return { count: 0, error: 'Не удалось прочитать localStorage.' }
  }
}

export default function App() {
  const [{ count, error }, setCounter] = useState(readCounter)

  function increment() {
    const next = count + 1
    try {
      window.localStorage.setItem(storageKey, String(next))
      setCounter({ count: next, error: null })
    } catch {
      setCounter({ count, error: 'Не удалось записать значение в localStorage.' })
    }
  }

  return (
    <main>
      <h1>ChanceLab — проверка автономности</h1>
      <p>Протокол: <code>{window.location.protocol}</code></p>
      <p aria-live="polite">Счётчик: <output>{count}</output></p>
      <button type="button" onClick={increment}>Увеличить</button>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
