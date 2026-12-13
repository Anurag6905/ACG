import { CONTENT, type CountryCode } from '../config/site'
import { track } from '../lib/analytics'
import { useStore } from '../lib/store'

export function CountrySwitch({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { country, setCountry } = useStore()
  const pad = size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-3.5 py-2'
  return (
    <div role="group" aria-label="Choose country" className="flex rounded-full bg-[#F2F4F7] p-1">
      {(Object.keys(CONTENT) as CountryCode[]).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={country === c}
          onClick={() => {
            setCountry(c)
            track('country_switched', { country: c })
          }}
          className={`min-h-9 rounded-full font-medium ${pad} ${
            country === c ? 'bg-white font-semibold text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {CONTENT[c].label}
        </button>
      ))}
    </div>
  )
}
