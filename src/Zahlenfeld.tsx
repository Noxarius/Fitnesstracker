type Props = {
  label: string
  einheit: string
  min: number
  max: number
  step?: number
  name?: string
  required?: boolean
  value?: string
  onChange?: (wert: string) => void
}

export default function Zahlenfeld({ label, einheit, step = 1, onChange, ...rest }: Props) {
  return (
    <label className="zahlenfeld">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        onChange={onChange && ((event) => onChange(event.target.value))}
        {...rest}
      />
      <span>{einheit}</span>
    </label>
  )
}
