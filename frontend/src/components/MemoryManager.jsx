import { useEffect, useState } from "react"
import { Brain, LoaderCircle, Plus, Trash2, X } from "lucide-react"
import api from "../../utils/axios"

export default function MemoryManager({ onClose }) {
  const [memories, setMemories] = useState([])
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const loadMemories = async () => {
    setLoading(true)
    setError("")
    try {
      const { data } = await api.get("/api/chat/memories")
      setMemories(data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load memories.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadMemories() }, [])

  const addMemory = async (event) => {
    event.preventDefault()
    const value = content.trim()
    if (!value || saving) return
    setSaving(true)
    setError("")
    try {
      const { data } = await api.post("/api/chat/memories", { content: value })
      setMemories((items) => [data, ...items])
      setContent("")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save this memory.")
    } finally {
      setSaving(false)
    }
  }

  const removeMemory = async (id) => {
    try {
      await api.delete(`/api/chat/memories/${id}`)
      setMemories((items) => items.filter((item) => item._id !== id))
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete this memory.")
    }
  }

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="memory-title" className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#11131a] p-5 text-slate-100 shadow-2xl sm:p-6">
      <div className="mb-2 flex items-start justify-between gap-4">
        <div>
          <h2 id="memory-title" className="flex items-center gap-2 text-lg font-semibold"><Brain size={19} className="text-indigo-400"/>Saved memories</h2>
          <p className="mt-1 text-sm text-slate-400">Chat can use these details in future conversations.</p>
        </div>
        <button onClick={onClose} aria-label="Close memories" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X size={18}/></button>
      </div>
      <form onSubmit={addMemory} className="mt-5">
          <label htmlFor="memory-content" className="mb-2 block text-sm font-medium text-slate-300">What should Chat remember?</label>
        <div className="flex gap-2">
          <input id="memory-content" value={content} onChange={(event) => setContent(event.target.value)} maxLength={500} placeholder="I prefer short, simple explanations" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm outline-none placeholder:text-slate-600 focus:border-indigo-500/60" />
          <button disabled={!content.trim() || saving} className="flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"><Plus size={16}/>{saving ? "Saving" : "Save"}</button>
        </div>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
      <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
        {loading ? <p className="flex items-center gap-2 py-4 text-sm text-slate-400"><LoaderCircle size={16} className="animate-spin"/>Loading memories…</p> : memories.length === 0 ? <p className="py-4 text-sm text-slate-500">No saved memories yet.</p> : memories.map((memory) => <div key={memory._id} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
          <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-slate-300">{memory.content}</p>
          <button onClick={() => removeMemory(memory._id)} aria-label={`Delete memory: ${memory.content}`} title="Delete memory" className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={15}/></button>
        </div>)}
      </div>
    </section>
  </div>
}
