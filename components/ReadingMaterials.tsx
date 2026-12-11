import type { ReadingMaterial } from '@/lib/courses'

// Bulleted reading list. Items with a url open the doc/PDF in a new tab.
export default function ReadingMaterials({ items }: { items: ReadingMaterial[] }) {
  const linkClass = 'text-[#6b4fd8] underline decoration-[#a99bf0] underline-offset-2 hover:text-[#5a3fb0]'
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
      <h2 className="font-bold text-xl mb-5">Reading Material, Guides & Templates</h2>
      <ul className="space-y-2 list-disc pl-5 marker:text-[#6b4fd8] text-sm">
        {items.map((item) => (
          <li key={item.label}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{item.label}</a>
            ) : (
              <span className="text-white/70">{item.label}</span>
            )}
            {item.children && (
              <ul className="mt-1 space-y-1 list-[circle] pl-5">
                {item.children.map((child) => (
                  <li key={child.label}>
                    {child.url ? (
                      <a href={child.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{child.label}</a>
                    ) : (
                      <span className="text-white/70">{child.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
