const paths = {
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z M12 7v10 M7 12h10',
  dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M8 8h.01 M12 12h.01 M16 16h.01',
  sound: 'M3 9h4l5-4v14l-5-4H3Z M16 9l5 6m0-6-5 6',
  audio: 'M3 9h4l5-4v14l-5-4H3Z M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  down: 'M5 9l7 7 7-7',
  play: 'm8 4 12 8-12 8Z',
  history: 'M3 12a9 9 0 1 1 2 6 M3 6v6h6 M12 7v5l3 2',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}
