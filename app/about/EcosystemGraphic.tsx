'use client'

import { useEffect, useState } from 'react'

// Hydrogen aviation ecosystem. Final design approved by Danielle on Dec 20, 2026, from the
// "Ecosystem flyer-style test" artifact (source: ecosystem-artifact/template.html). The aircraft
// in the middle fades through ten hydrogen aircraft; five flat icons sit evenly around it.
// Hover a circle for a short description (computers only). Phones get a simple two-column grid.
// Colors are fixed so it reads the same in light and dark themes.

const AIRCRAFT_IMAGES = Array.from({ length: 10 }, (_, i) => `/ecosystem/aircraft-${i + 1}.webp`)
const AIRCRAFT_NOTE = "The ones developing aircraft that fly with hydrogen, such as fixed-wing, eVTOL, UAV, dirigible, etc."

type EcoNode = { label: string; note: string; left: number; top: number; pos: '' | 'up' | 'low'; svg: string }

// Icon drawings are fixed, trusted SVG from the approved artifact.
const NODES: EcoNode[] = [
  {
    "label": "H2 Producers",
    "note": "The ones making the hydrogen",
    "left": 28.3,
    "top": 20.1,
    "pos": "up",
    "svg": "<svg viewBox=\"0 0 100 100\"><path d=\"M37 45V28a4 4 0 0 1 4-4h30a4 4 0 0 1 4 4v11\" fill=\"none\" stroke=\"#2a2540\" stroke-width=\"1.68\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"50\" y=\"20\" width=\"12\" height=\"8\" rx=\"2\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.26\"/><rect x=\"33\" y=\"44\" width=\"8\" height=\"5\" rx=\"1\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.26\"/><rect x=\"71\" y=\"38\" width=\"8\" height=\"5\" rx=\"1\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.26\"/><path d=\"M14 64a23 16 0 0 1 46 0Z\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.68\" stroke-linejoin=\"round\"/><rect x=\"14\" y=\"64\" width=\"46\" height=\"24\" fill=\"#aecb48\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"/><path d=\"M64 51a11 8 0 0 1 22 0Z\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.68\" stroke-linejoin=\"round\"/><rect x=\"64\" y=\"51\" width=\"22\" height=\"37\" fill=\"#aecb48\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"/><rect x=\"72\" y=\"53\" width=\"6\" height=\"35\" fill=\"#fff\"/><g stroke=\"#6b4fd8\" stroke-width=\"0.84\"><line x1=\"72\" y1=\"60\" x2=\"78\" y2=\"60\"/><line x1=\"72\" y1=\"67\" x2=\"78\" y2=\"67\"/><line x1=\"72\" y1=\"74\" x2=\"78\" y2=\"74\"/><line x1=\"72\" y1=\"81\" x2=\"78\" y2=\"81\"/></g><circle cx=\"17\" cy=\"23\" r=\"16\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.68\"/><text x=\"16\" y=\"30\" text-anchor=\"middle\" font-family=\"Space Grotesk,Arial\" font-weight=\"700\" font-size=\"19\" fill=\"#8aa833\">H<tspan font-size=\"12\" dy=\"3\">2</tspan></text><line x1=\"6\" y1=\"88\" x2=\"94\" y2=\"88\" stroke=\"#2a2540\" stroke-width=\"2.1\" stroke-linecap=\"round\"/></svg>"
  },
  {
    "label": "H2 Fuel Cell",
    "note": "The ones making hydrogen fuel cells or engines",
    "left": 71.7,
    "top": 20.1,
    "pos": "up",
    "svg": "<svg viewBox=\"0 0 100 100\"><rect x=\"32\" y=\"30\" width=\"60\" height=\"60\" rx=\"2\" fill=\"#a99bf0\" stroke=\"#2a2540\" stroke-width=\"1.68\"/><rect x=\"38\" y=\"36\" width=\"48\" height=\"48\" rx=\"3\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.26\"/><path d=\"M44 74V46a3.5 3.5 0 0 1 7 0v28a3.5 3.5 0 0 0 7 0V46a3.5 3.5 0 0 1 7 0v28a3.5 3.5 0 0 0 7 0V46a3.5 3.5 0 0 1 7 0v28\" fill=\"none\" stroke=\"#6b4fd8\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g stroke=\"#2a2540\" stroke-width=\"1.68\" stroke-linecap=\"round\"><line x1=\"8\" y1=\"74\" x2=\"44\" y2=\"74\"/><line x1=\"8\" y1=\"80\" x2=\"32\" y2=\"80\"/><line x1=\"8\" y1=\"86\" x2=\"32\" y2=\"86\"/></g><circle cx=\"23\" cy=\"23\" r=\"15\" fill=\"#fff\" stroke=\"#2a2540\" stroke-width=\"1.68\"/><path d=\"M26 12 17 25h6l-3 10 10-14h-6Z\" fill=\"#aecb48\" stroke=\"#2a2540\" stroke-width=\"1.26\" stroke-linejoin=\"round\"/></svg>"
  },
  {
    "label": "H2 Logistics",
    "note": "The ones moving hydrogen from A to B, like to an airport or vertiport",
    "left": 14.8,
    "top": 61.4,
    "pos": "",
    "svg": "<svg viewBox=\"0 0 100 100\"><rect x=\"8\" y=\"34\" width=\"56\" height=\"30\" rx=\"15\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"/><text x=\"34\" y=\"54\" text-anchor=\"middle\" font-family=\"Space Grotesk,Arial\" font-weight=\"700\" font-size=\"20\" fill=\"#8aa833\">H<tspan font-size=\"12\" dy=\"3\">2</tspan></text><path d=\"M66 40h14l10 12v12H66Z\" fill=\"#a99bf0\" stroke=\"#6b4fd8\" stroke-width=\"1.68\" stroke-linejoin=\"round\"/><rect x=\"71\" y=\"45\" width=\"8\" height=\"7\" rx=\"1.5\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.26\"/><line x1=\"6\" y1=\"66\" x2=\"92\" y2=\"66\" stroke=\"#6b4fd8\" stroke-width=\"2.1\" stroke-linecap=\"round\"/><g fill=\"#2a2540\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"><circle cx=\"22\" cy=\"72\" r=\"8\"/><circle cx=\"50\" cy=\"72\" r=\"8\"/><circle cx=\"80\" cy=\"72\" r=\"8\"/></g><g fill=\"#fff\"><circle cx=\"22\" cy=\"72\" r=\"3\"/><circle cx=\"50\" cy=\"72\" r=\"3\"/><circle cx=\"80\" cy=\"72\" r=\"3\"/></g></svg>"
  },
  {
    "label": "Onboard H2 Storage",
    "note": "The ones making cryogenic and compressed tanks for aircraft",
    "left": 85.2,
    "top": 61.4,
    "pos": "",
    "svg": "<svg viewBox=\"0 0 100 100\"><rect x=\"10\" y=\"30\" width=\"80\" height=\"40\" rx=\"20\" fill=\"#2a2540\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"/><g stroke=\"#a99bf0\" stroke-width=\"1.68\"><line x1=\"30\" y1=\"31\" x2=\"30\" y2=\"69\"/><line x1=\"70\" y1=\"31\" x2=\"70\" y2=\"69\"/></g><g stroke=\"#fff\" stroke-width=\"1.68\" stroke-linecap=\"round\"><line x1=\"50\" y1=\"38\" x2=\"50\" y2=\"62\"/><line x1=\"40\" y1=\"44\" x2=\"60\" y2=\"56\"/><line x1=\"40\" y1=\"56\" x2=\"60\" y2=\"44\"/></g><rect x=\"44\" y=\"20\" width=\"12\" height=\"10\" rx=\"2\" fill=\"#2a2540\" stroke=\"#6b4fd8\" stroke-width=\"1.26\"/></svg>"
  },
  {
    "label": "H2 Refueling",
    "note": "The ones working on infrastructure, ground storage and refueling at airports and vertiports",
    "left": 50.0,
    "top": 87.0,
    "pos": "low",
    "svg": "<svg viewBox=\"0 0 100 100\"><rect x=\"18\" y=\"16\" width=\"44\" height=\"70\" rx=\"8\" fill=\"#a99bf0\" stroke=\"#6b4fd8\" stroke-width=\"1.68\"/><rect x=\"23\" y=\"22\" width=\"34\" height=\"30\" rx=\"5\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.26\"/><text x=\"38\" y=\"44\" text-anchor=\"middle\" font-family=\"Space Grotesk,Arial\" font-weight=\"700\" font-size=\"22\" fill=\"#8aa833\">H<tspan font-size=\"14\" dy=\"4\">2</tspan></text><rect x=\"12\" y=\"84\" width=\"56\" height=\"5\" rx=\"2.5\" fill=\"#2a2540\"/><path d=\"M62 34h10a8 8 0 0 1 8 8v26a6 6 0 0 0 12 0V44\" fill=\"none\" stroke=\"#2a2540\" stroke-width=\"2.1\" stroke-linecap=\"round\"/><path d=\"M86 30h12l-2 14h-8Z\" fill=\"#fff\" stroke=\"#6b4fd8\" stroke-width=\"1.26\" stroke-linejoin=\"round\"/></svg>"
  }
]

const CONNECTORS = "<g stroke=\"#6b4fd8\" stroke-width=\".9\" stroke-linecap=\"round\" stroke-dasharray=\"0 2\" fill=\"none\"><line x1=\"38.01\" y1=\"33.50\" x2=\"34.95\" y2=\"29.29\"/><line x1=\"61.99\" y1=\"33.50\" x2=\"65.05\" y2=\"29.29\"/><line x1=\"30.60\" y1=\"56.30\" x2=\"25.65\" y2=\"57.91\"/><line x1=\"69.40\" y1=\"56.30\" x2=\"74.35\" y2=\"57.91\"/><line x1=\"50.00\" y1=\"70.40\" x2=\"50.00\" y2=\"75.60\"/></g>"

// Renders "H2" with a subscript 2 (H₂).
function H2Text({ text }: { text: string }) {
  const parts = text.split(/H2/)
  return <>{parts.map((part, i) => <span key={i}>{i > 0 && <>H<sub>2</sub></>}{part}</span>)}</>
}

const CSS = `
.eco{--mist:#e4e7fa;--ink:#2a2540;--violet:#6b4fd8;--deep:#453b5f;--hi:#fff;--lo:#c3c7e6;color:var(--ink)}
.eco sub{font-size:.7em}
.eco-map{position:relative;aspect-ratio:1;max-width:760px;margin:8px auto 16px;container-type:inline-size}
.eco-lines{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
.eco-node{position:absolute;transform:translate(-50%,-50%)}
.eco-disc{border-radius:50%;background:var(--mist);box-shadow:1.2cqw 1.2cqw 2.6cqw var(--lo),-1.2cqw -1.2cqw 2.6cqw var(--hi);display:grid;place-items:center;aspect-ratio:1}
.eco-sm .eco-disc{width:20cqw}
.eco-sm .eco-disc svg{width:72%;height:72%}
.eco-big .eco-disc{width:38cqw;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1.4cqw}
.eco-fade{position:relative;width:90%;aspect-ratio:2.6;margin-bottom:2cqw}
.eco-fade img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity 1.2s ease}
.eco-fade img.on{opacity:1}
@media(prefers-reduced-motion:reduce){.eco-fade img{transition:none}}
.eco-in{font-weight:700;font-size:max(12px,2.5cqw);letter-spacing:.06em;text-transform:uppercase;color:var(--violet)}
.eco-lbl{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:24cqw;margin-top:2cqw;font-weight:700;font-size:max(10px,1.75cqw);line-height:1.2;letter-spacing:.05em;text-transform:uppercase;text-align:center}
.eco-up .eco-lbl{top:auto;bottom:100%;margin:0 0 2cqw}
.eco-card{display:none}
@media (hover:hover) and (pointer:fine) and (min-width:561px){
 .eco-node{z-index:1}.eco-node:hover{z-index:5}
 .eco-node .eco-disc{transition:transform .2s ease}
 .eco-node:hover .eco-disc{transform:scale(1.05)}
 .eco-card{position:absolute;left:50%;top:-1.5cqw;transform:translateX(-50%);min-height:calc(100% + 4cqw + max(20px,3cqw));width:max(220px,30cqw);padding:16px 18px;border-radius:18px;background:#fff;color:var(--ink);font-size:15px;line-height:1.45;text-align:left;box-shadow:0 14px 36px rgba(69,59,95,.22);pointer-events:none}
 .eco-card b{display:block;color:var(--violet);font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}
 .eco-up .eco-card{top:auto;bottom:-1.5cqw}
 .eco-big .eco-card{top:50%;transform:translate(-50%,-50%);width:48cqw;min-height:40cqw;padding:3cqw 4cqw}
 .eco-node:hover .eco-card{display:flex;flex-direction:column;justify-content:center}
}
@media(max-width:560px){
 .eco-map{aspect-ratio:auto;display:grid;grid-template-columns:1fr 1fr;gap:28px 12px;container-type:normal}
 .eco-lines{display:none}
 .eco-node{position:static;transform:none;display:flex;flex-direction:column;align-items:center}
 .eco-big,.eco-node:last-of-type{grid-column:1/-1}
 .eco-sm .eco-disc{width:min(144px,38vw)}.eco-big .eco-disc{width:240px;gap:8px}.eco-in{font-size:13px}
 .eco-disc{box-shadow:7px 7px 16px var(--lo),-7px -7px 16px var(--hi)}
 .eco-lbl,.eco-up .eco-lbl{position:static;transform:none;width:auto;margin:12px 0 0;font-size:12px}
}
`

export default function EcosystemGraphic() {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setShown((s) => (s + 1) % AIRCRAFT_IMAGES.length), 3200)
    return () => window.clearInterval(id)
  }, [])

  return (
    <figure aria-label="Hydrogen aviation ecosystem" className="eco px-5 pb-10 pt-0 sm:px-10 sm:pb-12">
      <style>{CSS}</style>

      <div className="eco-map">
        <svg className="eco-lines" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CONNECTORS }} />

        <div className="eco-node eco-big" style={{ left: '50%', top: '50%' }}>
          <div className="eco-disc">
            <div className="eco-in">H<sub>2</sub> Aircraft</div>
            <div className="eco-fade" role="img" aria-label="Hydrogen aircraft: eVTOL, helicopter, drone, small plane and commuter plane">
              {AIRCRAFT_IMAGES.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" loading={i === 0 ? 'eager' : 'lazy'} className={i === shown ? 'on' : undefined} />
              ))}
            </div>
          </div>
          <div className="eco-card"><b>H<sub>2</sub> Aircraft</b>{AIRCRAFT_NOTE}</div>
        </div>

        {NODES.map((n) => (
          <div key={n.label} className={`eco-node eco-sm${n.pos ? ` eco-${n.pos}` : ''}`} style={{ left: `${n.left}%`, top: `${n.top}%` }}>
            <div className="eco-disc" aria-hidden="true" dangerouslySetInnerHTML={{ __html: n.svg }} />
            <div className="eco-lbl"><H2Text text={n.label} /></div>
            <div className="eco-card"><b><H2Text text={n.label} /></b>{n.note}</div>
          </div>
        ))}
      </div>
    </figure>
  )
}
