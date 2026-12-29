export default function Anleitung({ text }: { text?: string }) {
  if (!text) return null
  return (
    <details className="aufklappen">
      <summary>Anleitung und Tipps</summary>
      <p className="mehrzeilig">{text}</p>
    </details>
  )
}
