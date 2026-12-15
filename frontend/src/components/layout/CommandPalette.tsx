import React, { useEffect, useState } from "react"
import { Command } from "cmdk"
import { useNavigate } from "react-router-dom"
import {
  Search,
  Briefcase,
  UserCheck,
  FileText,
  CheckSquare,
  X,
} from "lucide-react"
import { useAppStore } from "@/store/useQuizStore"
import {
  useBlogsQuery,
  useQuizzesQuery,
  useVacanciesQuery,
} from "@/services/api"
import { getSavedCvs, type SavedCvRecord } from "@/services/cvDatabaseService"

export const CommandPalette: React.FC = () => {
  const { isCommandOpen, setCommandOpen } = useAppStore()
  const [search, setSearch] = useState("")
  const [cvs, setCvs] = useState<SavedCvRecord[]>([])
  const navigate = useNavigate()

  const { data: vacanciesPayload } = useVacanciesQuery()
  const vacancies = vacanciesPayload?.vacancies ?? []
  const { data: blogs = [] } = useBlogsQuery()
  const { data: quizzes = [] } = useQuizzesQuery()

  useEffect(() => {
    if (isCommandOpen) {
      setCvs(getSavedCvs())
    }
  }, [isCommandOpen])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCommandOpen(!isCommandOpen)
      }
      if (e.key === "Escape" && isCommandOpen) {
        setCommandOpen(false)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [isCommandOpen, setCommandOpen])

  if (!isCommandOpen) return null

  return (
    <div
      onClick={() => setCommandOpen(false)}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-20 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] shadow-2xl"
      >
        <Command className="w-full" shouldFilter={true}>
          <div className="flex items-center border-b border-[#D8C8AC] px-4">
            <Search className="mr-3 h-5 w-5 text-[#B87D3B]" />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder="Vakansiyalar, CV-lər, testlər və ya bloqlar axtar..."
              className="h-13 w-full bg-transparent text-sm text-[#262019] placeholder:text-[#8C7B65] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setCommandOpen(false)}
              className="rounded-lg p-1 text-[#6B5E4C] hover:bg-[#EFE8DA] hover:text-[#262019]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Command.List
            data-lenis-prevent
            className="max-h-[420px] overflow-y-auto overscroll-contain p-3 space-y-4 custom-gold-scroll"
          >
            <Command.Empty className="py-10 text-center text-sm text-[#6B5E4C]">
              Axtarışınıza uyğun nəticə tapılmadı.
            </Command.Empty>

            {/* 1. Vacancies */}
            {vacancies.length > 0 && (
              <Command.Group
                heading="Vakansiyalar"
                className="text-xs font-bold uppercase tracking-wider text-[#8C7B65] px-2"
              >
                {vacancies.map((v) => (
                  <Command.Item
                    key={v.id}
                    value={`vakansiya ${v.title} ${v.company} ${v.location} ${v.category} ${v.salary}`}
                    onSelect={() => {
                      setCommandOpen(false)
                      navigate("/vakansiyalar")
                    }}
                    className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm text-[#262019] hover:bg-[#EFE8DA] aria-selected:bg-[#EFE8DA]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Briefcase className="h-4 w-4 text-[#B87D3B] shrink-0" />
                      <div className="min-w-0">
                        <span className="truncate block font-medium">
                          {v.title}
                        </span>
                        <span className="truncate block text-[11px] text-[#6B5E4C]">
                          <span data-proper-name>{v.company}</span> • {v.location}
                        </span>
                      </div>
                    </div>
                    {v.salary && (
                      <span className="text-xs font-semibold text-[#9A6324] shrink-0 ml-2">
                        {v.salary}
                      </span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* 2. CVs */}
            {cvs.length > 0 && (
              <Command.Group
                heading="CV-lər"
                className="text-xs font-bold uppercase tracking-wider text-[#8C7B65] px-2"
              >
                {cvs.map((cv) => {
                  const fullName =
                    `${cv.form.firstName} ${cv.form.lastName}`.trim() ||
                    "Namizəd"
                  return (
                    <Command.Item
                      key={cv.id}
                      value={`cv ${fullName} ${cv.form.position} ${cv.form.city} ${cv.form.summary} ${cv.form.softwares.map((s) => s.name).join(" ")}`}
                      onSelect={() => {
                        setCommandOpen(false)
                        navigate("/cv-bazasi")
                      }}
                      className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm text-[#262019] hover:bg-[#EFE8DA] aria-selected:bg-[#EFE8DA]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserCheck className="h-4 w-4 text-indigo-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="truncate block font-medium">
                            {fullName}
                          </span>
                          <span className="truncate block text-[11px] text-[#6B5E4C]">
                            {cv.form.position}
                            {cv.form.city ? ` • ${cv.form.city}` : ""}
                          </span>
                        </div>
                      </div>
                      {cv.form.expectedSalary && (
                        <span className="text-xs font-semibold text-[#9A6324] shrink-0 ml-2">
                          {cv.form.expectedSalary} ₼
                        </span>
                      )}
                    </Command.Item>
                  )
                })}
              </Command.Group>
            )}

            {/* 3. Quizzes / Tests */}
            <Command.Group
              heading="Testlər"
              className="text-xs font-bold uppercase tracking-wider text-[#8C7B65] px-2"
            >
              {quizzes.map((q) => (
                <Command.Item
                  key={q.id}
                  value={`test ${q.title} ${q.category}`}
                  onSelect={() => {
                    setCommandOpen(false)
                    navigate(`/testler?quiz=${q.id}`)
                  }}
                  className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm text-[#262019] hover:bg-[#EFE8DA] aria-selected:bg-[#EFE8DA]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckSquare className="h-4 w-4 text-purple-600 shrink-0" />
                    <span className="truncate font-medium">{q.title}</span>
                  </div>
                  <span className="text-xs text-[#9A6324] font-semibold shrink-0 ml-2">
                    {q.questions.length} sual
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            {/* 4. Blogs */}
            <Command.Group
              heading="Bloqlar"
              className="text-xs font-bold uppercase tracking-wider text-[#8C7B65] px-2"
            >
              {blogs.map((b) => (
                <Command.Item
                  key={b.id}
                  value={`bloq ${b.title} ${b.category} ${b.tags.join(" ")}`}
                  onSelect={() => {
                    setCommandOpen(false)
                    navigate(`/bloqlar/${b.slug}`)
                  }}
                  className="mt-1 flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm text-[#262019] hover:bg-[#EFE8DA] aria-selected:bg-[#EFE8DA]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span className="truncate font-medium">{b.title}</span>
                  </div>
                  <span className="text-xs text-[#6B5E4C] shrink-0 ml-2">
                    {b.badge}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  )
}
