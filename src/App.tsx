import { useState, useEffect, useRef, useCallback } from 'react'

type SectionType = 'standard' | 'buttonholes'

interface ButtonholeData {
  totalStitches: number
  stitchesBetween: number
}

interface Section {
  id: string
  name: string
  type: SectionType
  currentRow: number
  targetRows: number
  buttonholeData?: ButtonholeData
}

const SECTION_TYPES: { value: SectionType; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'buttonholes', label: 'Buttonholes (Front Placket)' },
]

function App() {
  const [sections, setSections] = useState<Section[]>(() => {
    const saved = localStorage.getItem('knitting-sections')
    return saved ? JSON.parse(saved) : []
  })
  const [newSectionName, setNewSectionName] = useState('')
  const [sectionType, setSectionType] = useState<SectionType>('standard')

  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  useEffect(() => {
    localStorage.setItem('knitting-sections', JSON.stringify(sections))
  }, [sections])

  const scrollToSection = useCallback((id: string) => {
    const el = sectionRefs.current.get(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [])

  const addSection = () => {
    if (!newSectionName.trim()) return
    const newSection: Section = {
      id: Date.now().toString(),
      name: newSectionName.trim(),
      type: sectionType,
      currentRow: 0,
      targetRows: 0,
      buttonholeData:
        sectionType === 'buttonholes' ? { totalStitches: 0, stitchesBetween: 0 } : undefined,
    }
    setSections([...sections, newSection])
    setNewSectionName('')
    setSectionType('standard')
  }

  const deleteSection = (id: string) => {
    setSections(sections.filter((s) => s.id !== id))
    sectionRefs.current.delete(id)
  }

  const incrementRow = (id: string) => {
    setSections(
      sections.map((s) =>
        s.id === id ? { ...s, currentRow: s.currentRow + 1 } : s
      )
    )
  }

  const decrementRow = (id: string) => {
    setSections(
      sections.map((s) =>
        s.id === id && s.currentRow > 0
          ? { ...s, currentRow: s.currentRow - 1 }
          : s
      )
    )
  }

  const updateTarget = (id: string, target: number) => {
    setSections(
      sections.map((s) => (s.id === id ? { ...s, targetRows: target } : s))
    )
  }

  const updateButtonholeData = (id: string, field: keyof ButtonholeData, value: number) => {
    setSections(
      sections.map((s) => {
        if (s.id === id && s.type === 'buttonholes' && s.buttonholeData) {
          return { ...s, buttonholeData: { ...s.buttonholeData, [field]: value } }
        }
        return s
      })
    )
  }

  const registerSection = (id: string, el: HTMLDivElement | null) => {
    if (el) {
      sectionRefs.current.set(id, el)
    } else {
      sectionRefs.current.delete(id)
    }
  }

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        {sections.length > 0 && (
          <aside className="hidden md:block sticky top-6 h-fit">
            <h2 className="text-sm font-semibold text-amber-950 uppercase tracking-wide mb-3">
              Navigation
            </h2>
            <nav className="space-y-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full text-left p-3 rounded border-2 transition-all ${
                    section.type === 'buttonholes'
                      ? 'bg-orange-50 border-orange-950 hover:bg-orange-100'
                      : 'bg-amber-50 border-amber-950 hover:bg-amber-100'
                  }`}
                >
                  <p className="text-sm font-semibold text-amber-950 truncate">
                    {section.name}
                  </p>
                  <p className="text-xs text-amber-800/70 mt-1">
                    {section.currentRow} rows
                  </p>
                  {section.type === 'buttonholes' && section.buttonholeData && (
                    <p className="text-xs text-orange-800/70 mt-1">
                      {section.buttonholeData.totalStitches} sts ×{' '}
                      {section.buttonholeData.stitchesBetween} spc
                    </p>
                  )}
                </button>
              ))}
            </nav>
          </aside>
        )}

        <main>
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-amber-950">
              🧶 Knit Counter
            </h1>
            <p className="mt-3 text-amber-800/70">
              Track your rows, section by section
            </p>
          </header>

          <section className="bg-white rounded-lg border-2 border-amber-950 p-5 mb-6 shadow-[4px_4px_0px_0px_rgba(180,83,9,0.15)]">
            <h2 className="text-sm font-semibold text-amber-950 uppercase tracking-wide mb-4">
              + New Section
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSection()}
                placeholder="e.g., Front Left, Back Neck..."
                className="w-full px-4 py-3 rounded border-2 border-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-900/30 bg-amber-50/50"
              />

              <div>
                <label className="text-xs text-amber-800 block mb-2">Section Type:</label>
                <select
                  value={sectionType}
                  onChange={(e) => setSectionType(e.target.value as SectionType)}
                  className="w-full px-4 py-3 rounded border-2 border-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-900/30 bg-white"
                >
                  {SECTION_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={addSection}
                className="w-full px-6 py-3 bg-amber-950 text-amber-50 font-semibold rounded border-2 border-amber-950 hover:bg-amber-800 hover:border-amber-800 transition-all shadow-[4px_4px_0px_0px_rgba(180,83,9,0.15)] hover:shadow-[2px_2px_0px_0px_rgba(180,83,9,0.15)] hover:translate-x-[2px] hover:translate-y-[2px]"
              >
                Add Section
              </button>
            </div>
          </section>

          {sections.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border-2 border-amber-950 shadow-[4px_4px_0px_0px_rgba(180,83,9,0.15)]">
              <p className="text-6xl mb-4">🧵</p>
              <p className="text-amber-800/70 text-lg">
                Add a section to start tracking your rows
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section) => (
                <article
                  key={section.id}
                  ref={(el) => registerSection(section.id, el)}
                  className={`bg-white rounded-lg border-2 p-5 shadow-[4px_4px_0px_0px] ${
                    section.type === 'buttonholes'
                      ? 'border-orange-950 shadow-orange-900/15'
                      : 'border-amber-950 shadow-amber-950/15'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-amber-950 flex items-center gap-2">
                        {section.name}
                        {section.type === 'buttonholes' && (
                          <span className="text-sm font-normal text-orange-800">(Buttonholes)</span>
                        )}
                      </h3>
                      {section.targetRows > 0 && (
                        <p className="text-sm text-amber-800/70 mt-1">
                          Goal: {section.targetRows} rows
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteSection(section.id)}
                      className="text-amber-950/40 hover:text-red-600 text-xl transition-colors"
                      aria-label="Delete section"
                    >
                      ×
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 mb-4">
                    <button
                      onClick={() => decrementRow(section.id)}
                      className="w-14 h-14 flex items-center justify-center bg-amber-50 hover:bg-amber-100 text-2xl font-semibold rounded border-2 border-amber-950 transition-colors"
                      aria-label="Decrease row count"
                    >
                      −
                    </button>

                    <div className="text-center">
                      <p className="text-5xl font-bold text-amber-950 tabular-nums">
                        {section.currentRow}
                      </p>
                      <p className="text-sm text-amber-800/70">rows</p>
                    </div>

                    <button
                      onClick={() => incrementRow(section.id)}
                      className={`w-14 h-14 flex items-center justify-center text-white text-2xl font-semibold rounded border-2 transition-all ${
                        section.type === 'buttonholes'
                          ? 'bg-orange-700 border-orange-950 hover:bg-orange-600'
                          : 'bg-amber-800 border-amber-950 hover:bg-amber-700'
                      }`}
                      aria-label="Increase row count"
                    >
                      +
                    </button>
                  </div>

                  {section.type === 'buttonholes' && section.buttonholeData && (
                    <div className="mb-4 p-4 bg-orange-50 rounded border-2 border-orange-950">
                      <h4 className="text-sm font-semibold text-orange-950 mb-3 flex items-center gap-1">
                        <span>🔘</span> Buttonhole Info
                      </h4>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-orange-800/80 block mb-1">
                            Total Stitches:
                          </label>
                          <input
                            type="number"
                            value={section.buttonholeData.totalStitches || ''}
                            onChange={(e) =>
                              updateButtonholeData(
                                section.id,
                                'totalStitches',
                                parseInt(e.target.value) || 0
                              )
                            }
                            placeholder="# of sts"
                            className="w-full px-3 py-2 rounded border-2 border-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-900/30 bg-white"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-orange-800/80 block mb-1">
                            Spacing:
                          </label>
                          <input
                            type="number"
                            value={section.buttonholeData.stitchesBetween || ''}
                            onChange={(e) =>
                              updateButtonholeData(
                                section.id,
                                'stitchesBetween',
                                parseInt(e.target.value) || 0
                              )
                            }
                            placeholder="# of spc"
                            className="w-full px-3 py-2 rounded border-2 border-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-900/30 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t-2 border-amber-950/10">
                    <label className="text-xs text-amber-800/70 block mb-2">
                      Target rows (optional):
                    </label>
                    <input
                      type="number"
                      value={section.targetRows || ''}
                      onChange={(e) =>
                        updateTarget(section.id, parseInt(e.target.value) || 0)
                      }
                      placeholder="#"
                      className="w-full px-3 py-2 rounded border-2 border-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-900/30 bg-amber-50/50"
                    />
                  </div>
                </article>
              ))}
            </div>
          )}

          <footer className="text-center mt-8 text-amber-800/60 text-sm">
            For knitters, by knitters 🧶
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
