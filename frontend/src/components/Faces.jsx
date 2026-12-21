// Face outlines for the quiz (drawings, never photos of people).
const PATHS = {
  ovale: 'M40 6C60 6 72 24 72 46c0 24-14 46-32 46S8 70 8 46C8 24 20 6 40 6Z',
  rond: 'M40 10c20 0 34 16 34 38S60 88 40 88 6 70 6 48 20 10 40 10Z',
  carre: 'M14 12h52q6 0 6 6v46q0 22-32 26Q8 86 8 64V18q0-6 6-6Z',
  coeur: 'M8 22C8 12 20 6 40 6s32 6 32 16c0 26-14 54-32 70C22 76 8 48 8 22Z',
  long: 'M40 2c16 0 26 16 26 40v20c0 20-12 34-26 34S14 82 14 62V42C14 18 24 2 40 2Z',
  front: 'M6 20C6 10 20 4 40 4s34 6 34 16c0 28-16 72-34 72S6 48 6 20Z',
  pommettes: 'M40 4c14 0 22 12 28 26 4 10 4 22 0 32-6 18-16 30-28 30S18 80 12 62c-4-10-4-22 0-32C18 16 26 4 40 4Z',
  machoire: 'M40 4c18 0 26 10 26 26v34q0 24-26 28Q14 88 14 64V30C14 14 22 4 40 4Z',
  egal: 'M40 6C60 6 72 24 72 46c0 24-14 46-32 46S8 70 8 46C8 24 20 6 40 6Z',
}

export function FaceIcon({ shape }) {
  const d = PATHS[shape]
  if (!d) return null
  return (
    <svg viewBox="0 0 80 100" aria-hidden="true">
      <path d={d} />
      <path d="M26 44h8M46 44h8M36 66q4 3 8 0" opacity=".6" />
    </svg>
  )
}
