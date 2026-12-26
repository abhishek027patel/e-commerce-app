"use client"
import { useId, useRef, useState, type ReactNode } from "react"
import { isHex } from "@/lib/content/color"
import { api } from "@/lib/client-api"
import { Photo } from "../photo"

interface FieldProps {
  label: string
  value: string
  onChange(value: string): void
  error?: string
}

function Wrap({ label, error, note, children }: { label: string; error?: string; note?: string; children: (id: string, describedBy?: string) => ReactNode }) {
  const id = useId()
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm"><label htmlFor={id} className="font-medium">{label}</label>{note && <span className="text-quiet">{note}</span>}</div>
      <div className="mt-1.5">{children(id, error ? `${id}-error` : undefined)}</div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-700">{error}</p>}
    </div>
  )
}

export function TextField({ label, value, onChange, error, max, long }: FieldProps & { max: number; long?: boolean }) {
  return (
    <Wrap label={label} error={error} note={`${value.length}/${max}`}>
      {(id, describedBy) => {
        const props = { id, value, maxLength: max, "aria-invalid": Boolean(error), "aria-describedby": describedBy, className: "field" }
        return long
          ? <textarea {...props} rows={3} onChange={(e) => onChange(e.target.value)} />
          : <input {...props} onChange={(e) => onChange(e.target.value)} />
      }}
    </Wrap>
  )
}

export function ColorField({ label, value, onChange, error }: FieldProps) {
  return (
    <Wrap label={label} error={error}>
      {(id, describedBy) => (
        <div className="flex gap-2">
          <input type="color" aria-label={`${label} picker`} value={isHex(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} className="h-11 w-12 shrink-0 cursor-pointer rounded-md border bg-transparent p-1" />
          <input id={id} value={value} maxLength={7} spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value.trim())} className="field" />
        </div>
      )}
    </Wrap>
  )
}

export function SelectField({ label, value, onChange, error, options }: FieldProps & { options: Record<string, string> }) {
  return (
    <Wrap label={label} error={error}>
      {(id) => <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field">{Object.entries(options).map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>}
    </Wrap>
  )
}

export function PhotoField({ label, value, onChange, error }: FieldProps) {
  const file = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({})

  async function upload(photo: File) {
    setState({ busy: true })
    const form = new FormData()
    form.append("photo", photo)
    try {
      onChange((await api<{ url: string }>("/admin/uploads", "POST", form)).url)
      setState({})
    } catch (e) {
      setState({ error: (e as Error).message })
    }
  }

  return (
    <Wrap label={label} error={state.error ?? error}>
      {(id, describedBy) => (
        <div className="flex gap-3">
          <div className="h-24 w-32 shrink-0 overflow-hidden rounded-md bg-surface"><Photo src={value} alt="" sizes="128px" className="size-full object-cover" /></div>
          <div className="grid flex-1 content-start gap-2">
            <input id={id} value={value} spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value.trim())} className="field text-sm" />
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const photo = e.target.files?.[0]; if (photo) upload(photo); e.target.value = "" }} />
            <button type="button" className="justify-self-start text-sm font-medium underline underline-offset-4" disabled={state.busy} onClick={() => file.current?.click()}>{state.busy ? "Uploading" : "Upload a photo"}</button>
          </div>
        </div>
      )}
    </Wrap>
  )
}
