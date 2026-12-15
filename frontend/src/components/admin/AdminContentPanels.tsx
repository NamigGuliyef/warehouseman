import React, { useEffect, useRef, useState } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import Placeholder from "@tiptap/extension-placeholder"
import {
  AlertTriangle,
  Award,
  Bold,
  Download,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Link2,
  List,
  ListOrdered,
  Paperclip,
  Quote,
  Plus,
  Edit3,
  GraduationCap,
  CheckSquare,
  FileText,
  FileSpreadsheet,
  Phone,
  Search,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Video,
  Image as ImageIcon,
  X,
} from "lucide-react"
import {
  extractCleanHtmlFromClipboard,
  isRichHtmlContent,
  parseDocxFileToHtml,
  plainTextToRichHtml,
  sanitizeRichHtml,
  splitDocxHtmlIntoLessonFields,
} from "@/lib/docxAndRichHtml"
import {
  downloadQuizXlsxTemplate,
  parseQuizSpreadsheetFile,
} from "@/lib/xlsxQuizHelper"
import type { Course, CourseCategory, CourseLesson } from "@/data/courses"
import { BLOG_CATEGORIES } from "@/data/initialData"
import type {
  BlogCategory,
  BlogPost,
  Quiz,
  QuizQuestion,
} from "@/types"
import {
  DEFAULT_XP_CONFIG,
  saveXpSystemConfig,
  type CourseApplicationRecord,
  type AdminEntityType,
  type XpSystemConfig,
} from "@/services/adminPanelService"
import { apiClient, generateAiQuizScenario } from "@/services/api"
import {
  apiAdminCreateCourse,
  apiAdminGetCourseApplications,
  apiAdminGetCourseById,
  apiAdminGetCourses,
  apiAdminGetQuizzes,
  apiAdminUpdateCourse,
  apiAdminUpdateCourseApplicationStatus,
  apiAdminUpdateXpConfig,
  apiUploadCourseFile,
  apiUploadImage,
  apiUploadVideo,
} from "@/services/backendApi"
import {
  ActiveToggle,
  AdminCard,
  AdminSectionHeader,
  AdminSelect,
} from "@/components/admin/AdminUiPrimitives"
import {
  ACHIEVEMENT_COLOR_OPTIONS,
  ACHIEVEMENT_ICON_OPTIONS,
  AchievementBadge,
} from "@/components/common/AchievementBadge"
import { cn } from "@/lib/utils"

interface SharedPanelProps {
  isActive: (type: AdminEntityType, id: string) => boolean
  onToggleActive: (type: AdminEntityType, id: string, next: boolean) => void
  onNotify: (msg: string) => void
}

const inputCls =
  "w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#262019] placeholder:text-[#9A8B74] focus:border-[#B87D3B] focus:outline-none"
const labelCls =
  "block text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C] mb-1.5"

const ImageUploadField: React.FC<{
  label: string
  value: string
  onChange: (val: string) => void
  folder?: "avatars" | "logos" | "courses" | "blogs"
  placeholder?: string
}> = ({
  label,
  value,
  onChange,
  folder = "courses",
  placeholder = "/assets/courses/...",
}) => {
    const [uploading, setUploading] = useState(false)
    const [uploadError, setUploadError] = useState<string | null>(null)

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      setUploading(true)
      setUploadError(null)
      try {
        const savedPath = await apiUploadImage(file, folder)
        onChange(savedPath)
      } catch (err: any) {
        const msg = err?.response?.data?.message
        setUploadError(
          typeof msg === "string"
            ? msg
            : "Şəkil serverə yüklənə bilmədi. Yenidən cəhd edin."
        )
      } finally {
        setUploading(false)
        e.target.value = ""
      }
  }

      return (
        <div>
          <label className={labelCls}>{label}</label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-3">
            <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-[#D8C8AC] bg-[#EDE5D0] flex items-center justify-center">
              {value ? (
                <img
                  src={value}
                  alt="Önizləmə"
                  className="h-full w-full object-contain"
                />
              ) : (
                <ImageIcon className="h-5 w-5 text-[#9A8B74]" />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Yüklənir..." : "Şəkil yüklə"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-3 py-1.5 text-xs font-semibold text-[#262019] placeholder:text-[#9A8B74] focus:border-[#B87D3B] focus:outline-none"
              />
              {uploadError && (
                <p className="text-[11px] font-bold text-rose-700">{uploadError}</p>
              )}
            </div>
          </div>
        </div>
      )
    }

    const VideoUploadField: React.FC<{
      label: string
      value: string
      onChange: (val: string) => void
    }> = ({ label, value, onChange }) => {
      const [fileName, setFileName] = useState<string>("")
      const [uploading, setUploading] = useState(false)

      const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setUploading(true)
        setFileName(file.name)
        try {
          const savedPath = await apiUploadVideo(file)
          onChange(savedPath)
        } catch {
          setFileName("Yükləmə xətası")
        } finally {
          setUploading(false)
          e.target.value = ""
        }
      }

      return (
        <div>
          <label className={labelCls}>
            {label}{" "}
            <span className="normal-case font-semibold text-[#9A8B74]">
              (istəyə bağlı)
            </span>
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-3">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8C8AC] bg-[#262019] flex items-center justify-center">
              {value ? (
                <video
                  src={value}
                  muted
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Video className="h-5 w-5 text-[#C8B9A2]" />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Yüklənir..." : "Video yüklə (MP4)"}</span>
                  <input
                    type="file"
                    accept="video/mp4,video/*"
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("")
                      setFileName("")
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-[11px] font-bold text-[#6B5E4C] hover:text-[#262019] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    Təmizlə
                  </button>
                )}
                {fileName && (
                  <span className="truncate text-[11px] font-bold text-[#87541B]">
                    {fileName}
                  </span>
                )}
              </div>
              <input
                type="text"
                value={value}
                onChange={(e) => {
                  setFileName("")
                  onChange(e.target.value)
                }}
                placeholder="/assets/courses/kurs2.mp4 (boş qala bilər)"
                className="w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-3 py-1.5 text-xs font-semibold text-[#262019] placeholder:text-[#9A8B74] focus:border-[#B87D3B] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )
    }

    /* ============================================================================
       RICH LESSON EDITOR (TABLE COPY-PASTE + WORD .DOCX UPLOAD + TOOLBAR)
    ============================================================================ */
    const LessonRichEditor: React.FC<{
      label: string
      value: string
      onChange: (html: string) => void
      placeholder?: string
      minHeightClass?: string
      onNotify?: (msg: string) => void
    }> = ({
      label,
      value,
      onChange,
      placeholder = "Mətni və ya cədvəli bura yapışdırın (Ctrl+V) və ya Word (.docx) faylı yükləyin...",
      minHeightClass = "min-h-[120px]",
      onNotify,
    }) => {
      const editorRef = useRef<HTMLDivElement | null>(null)
      const lastEmittedRef = useRef<string>("")
      const [importingDocx, setImportingDocx] = useState(false)

      useEffect(() => {
        const el = editorRef.current
        if (!el) return
        const normalized = value ? plainTextToRichHtml(value) : ""
        if (value !== lastEmittedRef.current && el.innerHTML !== normalized) {
          el.innerHTML = normalized
          lastEmittedRef.current = value
        }
      }, [value])

      const syncFromDom = () => {
        const el = editorRef.current
        if (!el) return
        const rawHtml = el.innerHTML.trim()
        const isEmpty =
          !rawHtml ||
          rawHtml === "<br>" ||
          rawHtml === "<p><br></p>" ||
          (!el.textContent?.trim() && !/<table\b/i.test(rawHtml))
        const nextVal = isEmpty ? "" : rawHtml
        lastEmittedRef.current = nextVal
        onChange(nextVal)
      }

      const execCmd = (cmd: string, arg?: string) => {
        const el = editorRef.current
        if (!el) return
        el.focus()
        document.execCommand(cmd, false, arg)
        syncFromDom()
      }

      const insertHtmlAtCursor = (htmlToInsert: string) => {
        const el = editorRef.current
        if (!el) return
        el.focus()
        const sel = window.getSelection()
        if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
          document.execCommand("insertHTML", false, htmlToInsert)
        } else {
          el.innerHTML = (el.innerHTML ? el.innerHTML + "<p></p>" : "") + htmlToInsert
        }
        syncFromDom()
      }

      const handleInsertSampleTable = () => {
        const sampleTable =
          "<table><thead><tr><th>Sütun 1</th><th>Sütun 2</th><th>Sütun 3</th></tr></thead><tbody><tr><td>Məlumat 1</td><td>Məlumat 2</td><td>Məlumat 3</td></tr><tr><td>Məlumat 4</td><td>Məlumat 5</td><td>Məlumat 6</td></tr></tbody></table><p><br/></p>"
        insertHtmlAtCursor(sampleTable)
      }

      const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault()
        const cleanHtml = extractCleanHtmlFromClipboard(e.clipboardData)
        if (!cleanHtml) return
        insertHtmlAtCursor(cleanHtml)
      }

      const handleDocxFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setImportingDocx(true)
        try {
          const parsedHtml = await parseDocxFileToHtml(file)
          if (parsedHtml) {
            const el = editorRef.current
            const nextHtml =
              el && el.innerHTML.trim()
                ? `${el.innerHTML}<p></p>${parsedHtml}`
                : parsedHtml
            if (el) el.innerHTML = nextHtml
            lastEmittedRef.current = nextHtml
            onChange(nextHtml)
            onNotify?.(
              `"${file.name}" Word faylı cədvəl və formatları ilə əlavə olundu.`
            )
          } else {
            onNotify?.("Word faylında mətn və ya cədvəl tapılmadı.")
          }
        } catch (err: any) {
          onNotify?.(
            err?.message || "Word (.docx) faylı oxunarkən xəta baş verdi."
          )
        } finally {
          setImportingDocx(false)
          e.target.value = ""
        }
      }

      return (
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C]">
              {label}
            </label>
            <span className="text-[10px] font-semibold text-emerald-800">
              Cədvəl Copy–Paste (Ctrl+V) və Word (.docx) dəstəklənir
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] focus-within:border-[#B87D3B]">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#E5DCCB] bg-[#F3ECE0] px-2.5 py-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => execCmd("bold")}
                  title="Qalın (Bold)"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execCmd("italic")}
                  title="Kursiv (Italic)"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execCmd("underline")}
                  title="Alt xətt (Underline)"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <UnderlineIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execCmd("formatBlock", "H3")}
                  title="Alt başlıq (H3)"
                  className="inline-flex h-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] px-2 text-[11px] font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <Heading2 className="h-3.5 w-3.5 mr-0.5" />
                  Başlıq
                </button>
                <button
                  type="button"
                  onClick={() => execCmd("insertUnorderedList")}
                  title="Siyahı"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execCmd("insertOrderedList")}
                  title="Nömrəli siyahı"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleInsertSampleTable}
                  title="Yeni cədvəl əlavə et"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] px-2 text-[11px] font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#9A6324]" />
                  <span>+ Cədvəl</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-2.5 text-[11px] font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer">
                  <Upload className="h-3 w-3" />
                  <span>{importingDocx ? "Oxunur..." : "Word (.docx) Yüklə"}</span>
                  <input
                    type="file"
                    accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleDocxFile}
                    className="hidden"
                  />
                </label>
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      if (editorRef.current) editorRef.current.innerHTML = ""
                      lastEmittedRef.current = ""
                      onChange("")
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] px-2 text-[10px] font-bold text-[#6B5E4C] hover:text-[#262019] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    Təmizlə
                  </button>
                )}
              </div>
            </div>

            {/* Editable Rich HTML Canvas */}
            <div className="relative">
              {!value && (
                <div className="pointer-events-none absolute left-3.5 top-2.5 right-3.5 text-xs font-semibold text-[#9A8B74]">
                  {placeholder}
                </div>
              )}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncFromDom}
                onBlur={syncFromDom}
                onPaste={handlePaste}
                className={cn(
                  "course-rich-content w-full overflow-x-auto px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#262019] focus:outline-none",
                  minHeightClass
                )}
              />
            </div>
          </div>
        </div>
      )
    }

    /* ============================================================================
       1. COURSES & COURSE APPLICATIONS PANEL (NO DELETE — AKTİV / DEAKTİV ONLY)
    ============================================================================ */
    export const AdminCoursesPanel: React.FC<SharedPanelProps> = ({
      isActive,
      onToggleActive,
      onNotify,
    }) => {
      const [courses, setCourses] = useState<Course[]>([])
      const [loadingCourses, setLoadingCourses] = useState(true)
      const [loadingEditCourse, setLoadingEditCourse] = useState(false)
      const [applications, setApplications] = useState<CourseApplicationRecord[]>([])
      const [availableQuizzes, setAvailableQuizzes] = useState<
        { id: string; title: string; questionsCount: number; isActive: boolean }[]
      >([])

      useEffect(() => {
        setLoadingCourses(true)
        apiAdminGetCourses()
          .then(setCourses)
          .catch(() => { })
          .finally(() => setLoadingCourses(false))
        apiAdminGetQuizzes()
          .then((list) =>
            setAvailableQuizzes(
              list.map((q: any) => ({
                id: String(q._id || q.id),
                title: q.title || "Adsız test",
                questionsCount: Array.isArray(q.questions) ? q.questions.length : 0,
                isActive: q.isActive !== false,
              }))
            )
          )
          .catch(() => { })
        apiAdminGetCourseApplications()
          .then((list) =>
            setApplications(
              list.map((a: any) => ({
                id: String(a._id || a.id),
                courseSlug: a.courseSlug || "",
                courseTitle: a.courseTitle || a.courseSlug || "",
                firstName: a.firstName || "",
                lastName: a.lastName || "",
                phone: a.phone || "",
                format: a.format || "eyani",
                price: Number(a.price ?? 0),
                createdAt: a.createdAt || new Date().toISOString(),
                status: a.status || "Yeni",
              }))
            )
          )
          .catch(() => { })
      }, [])
      const [subTab, setSubTab] = useState<"courses" | "applications">("courses")
      const [editingSlug, setEditingSlug] = useState<string | null>(null)

      const [title, setTitle] = useState("")
      const [subtitle, setSubtitle] = useState("")
      const [category, setCategory] = useState<CourseCategory>("Anbar İdarəetməsi")
      const [isFree, setIsFree] = useState(false)
      const [instructor, setInstructor] = useState("")
      const [instructorExp, setInstructorExp] = useState("")
      const [address, setAddress] = useState("")
      const [whatsapp, setWhatsapp] = useState("")
      const [image, setImage] = useState("")
      const [video, setVideo] = useState("")
      const [eyaniPrice, setEyaniPrice] = useState("")
      const [onlinePrice, setOnlinePrice] = useState("")
      const [totalHours, setTotalHours] = useState("")
      const [lessonDuration, setLessonDuration] = useState("")
      const [lessonDurationMode, setLessonDurationMode] = useState<"exact" | "average">("exact")
      const [goalText, setGoalText] = useState("")

      const parseDurationToMinutes = (raw?: string): number | null => {
        if (!raw || !raw.trim()) return null
        const s = raw.trim().toLowerCase()
        // Format mm:ss
        const mmss = s.match(/^(\d{1,3}):(\d{1,2})$/)
        if (mmss) {
          const mins = Number(mmss[1]) + Math.round(Number(mmss[2]) / 60)
          return mins > 0 ? mins : 1
        }
        let total = 0
        let matched = false
        const hrMatch = s.match(/(\d+(?:[.,]\d+)?)\s*saat/)
        if (hrMatch) {
          total += parseFloat(hrMatch[1].replace(",", ".")) * 60
          matched = true
        }
        const minMatch = s.match(/(\d+(?:[.,]\d+)?)\s*(?:dəq|deq|min)/)
        if (minMatch) {
          total += parseFloat(minMatch[1].replace(",", "."))
          matched = true
        }
        if (matched && total > 0) return Math.round(total)
        const plainNum = s.match(/^(\d+(?:[.,]\d+)?)$/)
        if (plainNum) {
          const n = Math.round(parseFloat(plainNum[1].replace(",", ".")))
          return n > 0 ? n : null
        }
        return null
      }

      const applyAutoDurationFromLessons = (list: CourseLesson[]) => {
        const mins = list
          .map((l) => parseDurationToMinutes(l.duration))
          .filter((v): v is number => v !== null && v > 0)
        if (mins.length === 0) return
        const minVal = Math.min(...mins)
        const maxVal = Math.max(...mins)
        const sumVal = mins.reduce((a, b) => a + b, 0)
        const avgVal = Math.round(sumVal / mins.length)

        if (minVal === maxVal) {
          setLessonDurationMode("exact")
          setLessonDuration(`${minVal} dəqiqə`)
        } else {
          setLessonDurationMode("average")
          setLessonDuration(`Ortalama ${avgVal} dəqiqə (${minVal}–${maxVal} dəq)`)
        }
      }
      const [topicsText, setTopicsText] = useState("")
      const [practicalsText, setPracticalsText] = useState("")
      const [finalQuizId, setFinalQuizId] = useState("")

      // Course Modules & Lessons builder (supports both Free and Paid courses)
      const [moduleNames, setModuleNames] = useState<string[]>([])
      const [newModuleName, setNewModuleName] = useState("")
      const [moduleQuizMap, setModuleQuizMap] = useState<Record<string, string>>({})
      const [lessons, setLessons] = useState<CourseLesson[]>([])
      const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
      const [lessonTitle, setLessonTitle] = useState("")
      const [lessonModuleTitle, setLessonModuleTitle] = useState("")
      const [lessonIsPreview, setLessonIsPreview] = useState(false)
      const [lessonDurationInput, setLessonDurationInput] = useState("")
      const [lessonVideoUrl, setLessonVideoUrl] = useState("")
      const [lessonSubtitles, setLessonSubtitles] = useState("")
      const [lessonContent, setLessonContent] = useState("")
      const [lessonPracticals, setLessonPracticals] = useState("")
      const [lessonAttachmentUrl, setLessonAttachmentUrl] = useState("")
      const [lessonAttachmentNote, setLessonAttachmentNote] = useState("")
      const [uploadingLessonVideo, setUploadingLessonVideo] = useState(false)
      const [uploadingLessonFile, setUploadingLessonFile] = useState(false)

      const resetLessonDraft = () => {
        setEditingLessonId(null)
        setLessonTitle("")
        setLessonModuleTitle("")
        setLessonIsPreview(false)
        setLessonDurationInput("")
        setLessonVideoUrl("")
        setLessonSubtitles("")
        setLessonContent("")
        setLessonPracticals("")
        setLessonAttachmentUrl("")
        setLessonAttachmentNote("")
      }

      const handleAddModule = () => {
        const clean = newModuleName.trim()
        if (!clean) return
        if (!moduleNames.includes(clean)) {
          setModuleNames((prev) => [...prev, clean])
        }
        setLessonModuleTitle(clean)
        setNewModuleName("")
      }

      const [editingModuleOldName, setEditingModuleOldName] = useState<string | null>(null)
      const [editingModuleNewName, setEditingModuleNewName] = useState("")

      const handleRenameModule = (oldName: string, nextNameRaw: string) => {
        const nextName = nextNameRaw.trim()
        setEditingModuleOldName(null)
        setEditingModuleNewName("")
        if (!nextName || nextName === oldName) return

        setModuleNames((prev) => {
          const replaced = prev.map((m) => (m === oldName ? nextName : m))
          return Array.from(new Set(replaced))
        })
        setModuleQuizMap((prev) => {
          const next = { ...prev }
          if (oldName in next) {
            next[nextName] = next[oldName]
            delete next[oldName]
          }
          return next
        })
        setLessons((prev) =>
          prev.map((l) =>
            l.moduleTitle === oldName ? { ...l, moduleTitle: nextName } : l
          )
        )
        if (lessonModuleTitle === oldName) setLessonModuleTitle(nextName)
        onNotify(`Modul adı "${nextName}" olaraq yeniləndi (bütün dərslərdə tətbiq olundu).`)
      }

      const handleAddOrUpdateLesson = () => {
        if (!lessonTitle.trim()) return
        const trimmedPracticals = lessonPracticals.trim()
        const parsedLessonPracticals = !trimmedPracticals
          ? []
          : isRichHtmlContent(trimmedPracticals)
            ? [trimmedPracticals]
            : trimmedPracticals
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean)
        const trimmedMod = lessonModuleTitle.trim()
        if (trimmedMod && !moduleNames.includes(trimmedMod)) {
          setModuleNames((prev) => [...prev, trimmedMod])
        }
        const item: CourseLesson = {
          id: editingLessonId || `les-${Date.now()}`,
          title: lessonTitle.trim(),
          duration: lessonDurationInput.trim(),
          videoUrl: lessonVideoUrl.trim(),
          subtitles: lessonSubtitles.trim(),
          content: lessonContent.trim(),
          practicals: parsedLessonPracticals,
          attachmentUrl: lessonAttachmentUrl.trim() || undefined,
          attachmentNote: lessonAttachmentUrl.trim()
            ? lessonAttachmentNote.trim() || undefined
            : undefined,
          moduleTitle: trimmedMod || undefined,
          isPreview: isFree ? true : lessonIsPreview,
        }
        setLessons((prev) => {
          const nextList = editingLessonId
            ? prev.map((l) => (l.id === editingLessonId ? item : l))
            : [...prev, item]
          applyAutoDurationFromLessons(nextList)
          return nextList
        })
        resetLessonDraft()
      }

      const resetForm = () => {
        setEditingSlug(null)
        setTitle("")
        setSubtitle("")
        setCategory("Anbar İdarəetməsi")
        setIsFree(false)
        setInstructor("")
        setInstructorExp("")
        setAddress("")
        setWhatsapp("")
        setImage("")
        setVideo("")
        setEyaniPrice("")
        setOnlinePrice("")
        setTotalHours("")
        setLessonDuration("")
        setLessonDurationMode("exact")
        setGoalText("")
        setTopicsText("")
        setPracticalsText("")
        setFinalQuizId("")
        setModuleNames([])
        setNewModuleName("")
        setModuleQuizMap({})
        setLessons([])
        resetLessonDraft()
      }

      const startEdit = async (summaryCourse: Course) => {
        let c: Course = summaryCourse
        const courseId = (summaryCourse as any)._id
        if (courseId) {
          setLoadingEditCourse(true)
          try {
            const full = await apiAdminGetCourseById(String(courseId))
            if (full) c = full
          } catch {
            // fallback to summary if request fails
          } finally {
            setLoadingEditCourse(false)
          }
        }
        setEditingSlug(c.slug)
        setTitle(c.title)
        setSubtitle(c.subtitle)
        setCategory(c.category)
        setIsFree(Boolean(c.isFree))
        setInstructor(c.instructor)
        setInstructorExp(c.instructorExperience)
        setAddress(c.address)
        setWhatsapp(c.whatsapp)
        setImage(c.image)
        setVideo(c.video || "")
        setEyaniPrice(
          String(c.prices.find((p) => p.id === "eyani")?.price ?? 250)
        )
        setOnlinePrice(
          String(c.prices.find((p) => p.id === "online")?.price ?? 200)
        )
        setTotalHours(
          c.duration.find((d) => d.label === "Ümumi tədris müddəti")?.value || "18 saat"
        )
        const avgDurationRow = c.duration.find(
          (d) =>
            d.label === "Bir dərsin ortalama müddəti" ||
            d.label === "Bir dərsin müddəti (ortalama)"
        )
        const exactDurationRow = c.duration.find(
          (d) => d.label === "Bir dərsin müddəti"
        )
        if (avgDurationRow) {
          setLessonDurationMode("average")
          setLessonDuration(avgDurationRow.value)
        } else if (exactDurationRow) {
          const looksAverage = /ortalama|[~–-]/i.test(exactDurationRow.value)
          setLessonDurationMode(looksAverage ? "average" : "exact")
          setLessonDuration(exactDurationRow.value)
        } else {
          setLessonDurationMode("exact")
          setLessonDuration("90 dəqiqə")
        }
        setGoalText(c.goal.join("\n"))
        setTopicsText(c.topics.join("\n"))
        setPracticalsText(c.practicals.join("\n"))
        setFinalQuizId(c.finalQuizId ? String(c.finalQuizId) : "")
        const loadedLessons = Array.isArray(c.lessons) ? c.lessons : []
        setLessons(loadedLessons)
        const extractedMods: string[] = []
        loadedLessons.forEach((l) => {
          const m = (l.moduleTitle || "").trim()
          if (m && !extractedMods.includes(m)) extractedMods.push(m)
        })
        const nextModQuizMap: Record<string, string> = {}
        ;(c.moduleQuizzes || []).forEach((mq) => {
          const m = (mq.moduleTitle || "").trim()
          if (m) {
            if (!extractedMods.includes(m)) extractedMods.push(m)
            if (mq.quizId) nextModQuizMap[m] = String(mq.quizId)
          }
        })
        setModuleNames(extractedMods)
        setModuleQuizMap(nextModQuizMap)
        setNewModuleName("")
        resetLessonDraft()
        setSubTab("courses")
      }

      const handleSaveCourse = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) return
        const slug =
          editingSlug ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9əöüğçşı\s-]/gi, "")
            .replace(/\s+/g, "-") + `-${Date.now().toString().slice(-3)}`

        const existing = courses.find((c) => c.slug === editingSlug)
        const parsedTopics = topicsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
        const finalTopics =
          lessons.length > 0 && parsedTopics.length === 0
            ? lessons.map((l) => l.title)
            : isFree && lessons.length > 0
              ? lessons.map((l) => l.title)
              : parsedTopics

        const durationRows: { label: string; value: string }[] = []
        if (totalHours.trim()) {
          durationRows.push({ label: "Ümumi tədris müddəti", value: totalHours.trim() })
        }
        const lessonsCount = lessons.length > 0 ? lessons.length : finalTopics.length
        if (lessonsCount > 0) {
          durationRows.push({ label: "Dərslərin sayı", value: `${lessonsCount} dərs` })
        }
        if (lessonDuration.trim()) {
          const val = lessonDuration.trim()
          const finalValue =
            lessonDurationMode === "average" && !/ortalama/i.test(val)
              ? `Ortalama ${val}`
              : val
          durationRows.push({
            label:
              lessonDurationMode === "average"
                ? "Bir dərsin ortalama müddəti"
                : "Bir dərsin müddəti",
            value: finalValue,
          })
        }
        durationRows.push({
          label: "Tədris forması",
          value: isFree ? "Online (Ödənişsiz)" : "Online və Offline",
        })
        durationRows.push({ label: "Tədris dili", value: "Azərbaycan dili" })

        const paidPrices: Course["prices"] = []
        if (!isFree) {
          if (eyaniPrice.trim() !== "") {
            paidPrices.push({ id: "eyani", label: "Əyani", price: Number(eyaniPrice) || 0 })
          }
          if (onlinePrice.trim() !== "") {
            paidPrices.push({ id: "online", label: "Online", price: Number(onlinePrice) || 0 })
          }
        }

        const moduleQuizzesPayload = Object.entries(moduleQuizMap)
          .filter(([modTitle, qId]) => modTitle.trim() && qId.trim())
          .map(([modTitle, qId]) => ({
            moduleTitle: modTitle.trim(),
            quizId: qId.trim(),
          }))

        const course: Course = {
          slug,
          code: existing?.code || `KURS-0${courses.length + 1}`,
          category,
          title: title.trim(),
          subtitle: subtitle.trim(),
          shortTitle: title.trim(),
          image: image.trim(),
          video: isFree ? undefined : video.trim() || undefined,
          isFree,
          lessons,
          moduleQuizzes: moduleQuizzesPayload,
          instructor: instructor.trim(),
          instructorExperience: instructorExp.trim(),
          certificate: !isFree,
          address: address.trim(),
          whatsapp: whatsapp.trim(),
          goal: goalText
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean),
          duration: durationRows,
          topics: finalTopics,
          practicals: isFree
            ? lessons.flatMap((l) => l.practicals || [])
            : practicalsText
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean),
          prices: paidPrices,
          paymentNote: isFree
            ? "Tamamilə ödənişsiz açıq kursdur."
            : existing?.paymentNote || "",
          paymentUrl: isFree ? "" : existing?.paymentUrl || "",
          finalQuizId: finalQuizId || "",
        }

        try {
          const existingWithId = existing as any
          if (editingSlug && existingWithId?._id) {
            await apiAdminUpdateCourse(existingWithId._id, course)
          } else {
            await apiAdminCreateCourse(course)
          }
          const updated = await apiAdminGetCourses()
          setCourses(updated)
          onNotify(editingSlug ? "Kurs məlumatları yeniləndi." : "Yeni kurs əlavə edildi.")
          resetForm()
        } catch {
          onNotify("Kurs saxlanılarkən server xətası baş verdi.")
        }
      }

      return (
        <div className="space-y-6">
          <AdminSectionHeader
            title="Kurslar və Qeydiyyat Müraciətləri"
            subtitle="Kursları redaktə edin, yenisini əlavə edin və aktiv/deaktiv edin. Məlumatlar bazadan silinmir."
            action={
              <div className="inline-flex rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-1">
                <button
                  type="button"
                  onClick={() => setSubTab("courses")}
                  className={cn(
                    "rounded-xl px-4 py-1.5 text-xs font-extrabold transition cursor-pointer",
                    subTab === "courses"
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                      : "text-[#5C5040] hover:text-[#262019]"
                  )}
                >
                  Kurslar ({courses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab("applications")}
                  className={cn(
                    "rounded-xl px-4 py-1.5 text-xs font-extrabold transition cursor-pointer",
                    subTab === "applications"
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                      : "text-[#5C5040] hover:text-[#262019]"
                  )}
                >
                  Müraciətlər ({applications.length})
                </button>
              </div>
            }
          />

          {subTab === "courses" ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Course List */}
              <div className="xl:col-span-5 space-y-3">
                {loadingCourses ? (
                  [1, 2, 3].map((n) => (
                    <AdminCard key={n} className="p-4 animate-pulse">
                      <div className="flex items-start gap-3.5">
                        <div className="aspect-[16/9] w-28 shrink-0 rounded-xl bg-[#E5DCCB]" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-2/3 rounded bg-[#E5DCCB]" />
                          <div className="h-3 w-1/2 rounded bg-[#EDE5D0]" />
                          <div className="h-3 w-1/3 rounded bg-[#EDE5D0]" />
                        </div>
                      </div>
                    </AdminCard>
                  ))
                ) : (
                  courses.map((course) => {
                  const active = isActive("courses", course.slug)
                  const courseModCount = new Set(
                    (course.lessons || [])
                      .map((l) => (l.moduleTitle || "").trim())
                      .filter(Boolean)
                  ).size
                  return (
                    <AdminCard
                      key={course.slug}
                      className={cn("p-4 transition", !active && "opacity-65")}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="aspect-[16/9] w-28 shrink-0 overflow-hidden rounded-xl border border-[#D8C8AC] bg-[#EDE5D0]">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-extrabold text-[#262019]">
                                {course.title}
                              </h4>
                              <p className="text-[11px] font-semibold text-[#87541B]">
                                {course.instructor} • {course.category}
                              </p>
                            </div>
                            <ActiveToggle
                              active={active}
                              onChange={(next) => {
                                onToggleActive("courses", course.slug, next)
                                onNotify(
                                  next
                                    ? `"${course.title}" aktiv edildi.`
                                    : `"${course.title}" deaktiv edildi.`
                                )
                              }}
                            />
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5DCCB] pt-2.5">
                            {course.isFree ? (
                              <span className="inline-flex min-w-0 truncate items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                                Ödənişsiz
                                {courseModCount > 0 ? ` • ${courseModCount} modul` : ""} •{" "}
                                {(course.lessons || []).length} açıq dərs
                              </span>
                            ) : (
                              <span className="font-mono-tech min-w-0 truncate text-xs font-extrabold text-[#9A6324]">
                                {course.prices
                                  .map((p) => `${p.label}: ${p.price} ₼`)
                                  .join(" • ")}
                                {courseModCount > 0 ? ` • ${courseModCount} modul` : ""}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => startEdit(course)}
                              className="ml-auto shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1 text-[11px] font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer transition"
                            >
                              <Edit3 className="h-3 w-3" />
                              Redaktə et
                            </button>
                          </div>
                        </div>
                      </div>
                    </AdminCard>
                  )
                })
                )}
              </div>

              {/* Create / Edit Course Form */}
              <AdminCard className="xl:col-span-7">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-[#9A6324]" />
                    <h3 className="text-base font-extrabold text-[#262019]">
                      {loadingEditCourse
                        ? "Kurs məlumatları yüklənir..."
                        : editingSlug
                          ? "Kursu Redaktə Et"
                          : "Yeni Kurs Əlavə Et"}
                    </h3>
                  </div>
                  {editingSlug && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs font-bold text-[#9A6324] hover:underline cursor-pointer"
                    >
                      Ləğv et
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveCourse} className="space-y-4">
                  {/* Paid vs Free Course Type Selector */}
                  <div>
                    <label className={labelCls}>Kursun növü *</label>
                    <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-1.5">
                      <button
                        type="button"
                        onClick={() => setIsFree(false)}
                        className={cn(
                          "rounded-xl px-3 py-2 text-xs font-extrabold transition cursor-pointer",
                          !isFree
                            ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                            : "text-[#5C5040] hover:text-[#262019]"
                        )}
                      >
                        Ödənişli Kurs
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsFree(true)}
                        className={cn(
                          "rounded-xl px-3 py-2 text-xs font-extrabold transition cursor-pointer",
                          isFree
                            ? "bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xs"
                            : "text-[#5C5040] hover:text-[#262019]"
                        )}
                      >
                        Ödənişsiz Kurs (Açıq Dərsliklər)
                      </button>
                    </div>
                  </div>

                  <ImageUploadField
                    label="Kursun şəkli (Üzlük)"
                    value={image}
                    onChange={setImage}
                    folder="courses"
                    placeholder="/assets/courses/kurs.webp"
                  />

                  {!isFree && (
                    <VideoUploadField
                      label="Kursun tanıtım videosu"
                      value={video}
                      onChange={setVideo}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Kursun kateqoriyası *</label>
                      <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Məs: Excel & Analitika"
                        required
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Kursun adı *</label>
                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Məs: Başlanğıc Excel"
                        required
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Alt başlıq</label>
                      <input
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder="Warehouse Management"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Təlimçi</label>
                      <input
                        value={instructor}
                        onChange={(e) => setInstructor(e.target.value)}
                        placeholder="Nizami Məmmədov"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Təcrübə</label>
                      <input
                        value={instructorExp}
                        onChange={(e) => setInstructorExp(e.target.value)}
                        placeholder="20 illik təcrübə"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex h-6 items-center justify-between">
                        <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C]">
                          Ümumi tədris müddəti
                        </label>
                      </div>
                      <input
                        value={totalHours}
                        onChange={(e) => setTotalHours(e.target.value)}
                        placeholder="Məs: 6 saat"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex h-6 items-center justify-between gap-1.5">
                        <label className="truncate text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C]">
                          Bir dərsin müddəti
                        </label>
                        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setLessonDurationMode("exact")
                              setLessonDuration((prev) =>
                                prev.replace(/^Ortalama\s+/i, "").trim()
                              )
                            }}
                            className={cn(
                              "rounded-md px-1.5 py-0.5 text-[10px] leading-none font-extrabold transition cursor-pointer",
                              lessonDurationMode === "exact"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                                : "text-[#6B5E4C] hover:text-[#262019]"
                            )}
                          >
                            Dəqiq
                          </button>
                          <button
                            type="button"
                            onClick={() => setLessonDurationMode("average")}
                            className={cn(
                              "rounded-md px-1.5 py-0.5 text-[10px] leading-none font-extrabold transition cursor-pointer",
                              lessonDurationMode === "average"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                                : "text-[#6B5E4C] hover:text-[#262019]"
                            )}
                          >
                            Ortalama
                          </button>
                          {isFree && lessons.length > 0 && (
                            <button
                              type="button"
                              onClick={() => applyAutoDurationFromLessons(lessons)}
                              title="Əlavə edilmiş dərslərin müddətinə görə avtomatik hesabla"
                              className="rounded-md bg-emerald-700 px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-white hover:brightness-105 cursor-pointer"
                            >
                              Avto
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        value={lessonDuration}
                        onChange={(e) => setLessonDuration(e.target.value)}
                        placeholder={
                          lessonDurationMode === "average"
                            ? "Məs: Ortalama 20 dəqiqə və ya 15–25 dəqiqə"
                            : "Məs: 90 dəqiqə"
                        }
                        className={inputCls}
                      />
                    </div>
                    {!isFree && (
                      <>
                        <div>
                          <label className={labelCls}>Əyani qiymət (₼)</label>
                          <input
                            type="number"
                            value={eyaniPrice}
                            onChange={(e) => setEyaniPrice(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Online qiymət (₼)</label>
                          <input
                            type="number"
                            value={onlinePrice}
                            onChange={(e) => setOnlinePrice(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </>
                    )}
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Ünvan (Location)</label>
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={
                          isFree
                            ? "Online (Açıq Platforma)"
                            : "RST Global Business & Logistics Center"
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>
                      Təlimin məqsədi (hər abzas yeni sətirdə)
                    </label>
                    <textarea
                      rows={3}
                      value={goalText}
                      onChange={(e) => setGoalText(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  {/* MODULES & LESSONS BUILDER (BOTH PAID & FREE COURSES) */}
                  <div className="rounded-2xl border-2 border-emerald-600/35 bg-emerald-50/40 p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            Modullar və Dərslər ({moduleNames.length} modul • {lessons.length} dərs)
                          </div>
                          <p className="text-[11px] font-semibold text-[#5C5040]">
                            Kursu daxili modullara bölün (məs: Başlanğıc, Orta, İrəli), hər modula ayrıca test bağlayın və dərsləri əlavə edin.
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer">
                          <FileText className="h-3.5 w-3.5" />
                          <span>Word (.docx) İlə Dərsi Doldur</span>
                          <input
                            type="file"
                            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              try {
                                const html = await parseDocxFileToHtml(file)
                                if (!html) {
                                  onNotify("Word faylında mətn və ya cədvəl tapılmadı.")
                                  return
                                }
                                if (!lessonTitle.trim()) {
                                  const cleanName = file.name.replace(/\.docx$/i, "").trim()
                                  if (cleanName) setLessonTitle(cleanName)
                                }
                                const sections = splitDocxHtmlIntoLessonFields(html)
                                if (sections.subtitles) {
                                  setLessonSubtitles(sections.subtitles)
                                }
                                if (sections.content) {
                                  setLessonContent(sections.content)
                                }
                                if (sections.practicalsHtml) {
                                  setLessonPracticals(sections.practicalsHtml)
                                }
                                onNotify(
                                  `"${file.name}" Word faylından cədvəl və mövzular uyğun dərs bölmələrinə yerləşdirildi.`
                                )
                              } catch (err: any) {
                                onNotify(
                                  err?.message || "Word (.docx) faylı oxunarkən xəta baş verdi."
                                )
                              } finally {
                                e.target.value = ""
                              }
                            }}
                          />
                        </label>
                      </div>

                      {/* Modules Manager + Per-Module Quiz Binding */}
                      <div className="rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] p-3.5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#87541B]">
                            Kursun Modulları və Modul Testləri
                          </span>
                          <span className="text-[10px] font-semibold text-[#6B5E4C]">
                            İstəyə bağlı — modulsız dərslər adi siyahıda görünür
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={newModuleName}
                            onChange={(e) => setNewModuleName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                handleAddModule()
                              }
                            }}
                            placeholder="Məs: Modul 1: Başlanğıc səviyyə"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={handleAddModule}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Modul Əlavə Et</span>
                          </button>
                        </div>

                        {moduleNames.length > 0 && (
                          <div className="space-y-2">
                            {moduleNames.map((modName, mIdx) => {
                              const modLessonCount = lessons.filter(
                                (l) => (l.moduleTitle || "") === modName
                              ).length
                              const isRenamingThis = editingModuleOldName === modName
                              return (
                                <div
                                  key={modName}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#E5DCCB] bg-[#F6F1E6] px-3 py-2"
                                >
                                  <div className="min-w-0 flex-1">
                                    {isRenamingThis ? (
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <input
                                          value={editingModuleNewName}
                                          onChange={(e) =>
                                            setEditingModuleNewName(e.target.value)
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                              e.preventDefault()
                                              handleRenameModule(
                                                modName,
                                                editingModuleNewName
                                              )
                                            } else if (e.key === "Escape") {
                                              setEditingModuleOldName(null)
                                              setEditingModuleNewName("")
                                            }
                                          }}
                                          autoFocus
                                          className="flex-1 min-w-[160px] rounded-lg border border-[#B87D3B] bg-[#FAF6EE] px-2.5 py-1 text-xs font-extrabold text-[#262019] focus:outline-none"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleRenameModule(
                                              modName,
                                              editingModuleNewName
                                            )
                                          }
                                          className="rounded-lg bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer hover:brightness-105"
                                        >
                                          Yadda saxla
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingModuleOldName(null)
                                            setEditingModuleNewName("")
                                          }}
                                          className="rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] px-2 py-1 text-[11px] font-bold text-[#6B5E4C] hover:text-[#262019] cursor-pointer"
                                        >
                                          Ləğv et
                                        </button>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="truncate text-xs font-extrabold text-[#262019]">
                                          <span className="font-mono-tech text-[#9A6324] mr-1.5">
                                            {String(mIdx + 1).padStart(2, "0")}.
                                          </span>
                                          {modName}
                                        </div>
                                        <div className="text-[10px] font-semibold text-[#6B5E4C]">
                                          {modLessonCount} dərs bu modulda
                                        </div>
                                      </>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <div className="w-52">
                                      <AdminSelect
                                        size="sm"
                                        value={moduleQuizMap[modName] || ""}
                                        onChange={(val) =>
                                          setModuleQuizMap((prev) => ({
                                            ...prev,
                                            [modName]: val,
                                          }))
                                        }
                                        options={[
                                          { value: "", label: "Modul testi yoxdur" },
                                          ...availableQuizzes.map((q) => ({
                                            value: q.id,
                                            label: `${q.title} (${q.questionsCount} sual${q.isActive ? "" : " • Deaktiv"})`,
                                          })),
                                        ]}
                                      />
                                    </div>
                                    {!isRenamingThis && (
                                      <button
                                        type="button"
                                        title="Modulun adını redaktə et"
                                        onClick={() => {
                                          setEditingModuleOldName(modName)
                                          setEditingModuleNewName(modName)
                                        }}
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#87541B] hover:border-[#B87D3B] hover:bg-[#F2EAD9] cursor-pointer transition"
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>

                      {lessons.length > 0 && (
                        <div className="space-y-2">
                          {lessons.map((l, idx) => (
                            <div
                              key={l.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-2"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="truncate text-xs font-extrabold text-[#262019]">
                                    {String(idx + 1).padStart(2, "0")}. {l.title}
                                  </span>
                                  {l.moduleTitle && (
                                    <span className="rounded-full bg-[#EFE6D2] border border-[#D8C8AC] px-2 py-0.5 text-[10px] font-extrabold text-[#87541B]">
                                      {l.moduleTitle}
                                    </span>
                                  )}
                                  {!isFree && l.isPreview && (
                                    <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                      Ödənişsiz önizləmə
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-semibold text-[#6B5E4C]">
                                  {l.duration || "—"} • {l.videoUrl ? "Video var" : "Videosuz"} •{" "}
                                  {l.subtitles ? "Alt yazı var" : "Alt yazısız"} •{" "}
                                  {(l.practicals || []).length > 0
                                    ? "Praktiki məşğələ var"
                                    : "Praktiki məşğələsiz"}
                                  {l.attachmentUrl ? " • Fayl əlavə olunub" : ""}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingLessonId(l.id)
                                  setLessonTitle(l.title)
                                  setLessonModuleTitle(l.moduleTitle || "")
                                  setLessonIsPreview(Boolean(l.isPreview))
                                  setLessonDurationInput(l.duration || "15 dəq")
                                  setLessonVideoUrl(l.videoUrl || "")
                                  setLessonSubtitles(l.subtitles || "")
                                  setLessonContent(l.content || "")
                                  setLessonPracticals((l.practicals || []).join("\n"))
                                  setLessonAttachmentUrl(l.attachmentUrl || "")
                                  setLessonAttachmentNote(l.attachmentNote || "")
                                }}
                                className="shrink-0 rounded-lg border border-[#D8C8AC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#87541B] hover:border-[#B87D3B] cursor-pointer"
                              >
                                Redaktə
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Dərsin başlığı *</label>
                          <input
                            value={lessonTitle}
                            onChange={(e) => setLessonTitle(e.target.value)}
                            placeholder="Məs: Dərs 1 — Anbar qəbul prosesi və qaimə yoxlanışı"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Müddət</label>
                          <input
                            value={lessonDurationInput}
                            onChange={(e) => setLessonDurationInput(e.target.value)}
                            placeholder="15 dəq"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      {/* Module assignment + Free Preview toggle (for Paid Courses) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                        <div>
                          <label className={labelCls}>Aid olduğu modul</label>
                          <AdminSelect
                            size="md"
                            value={lessonModuleTitle}
                            onChange={setLessonModuleTitle}
                            options={[
                              { value: "", label: "Modulsuz (Ümumi siyahı)" },
                              ...moduleNames.map((m) => ({ value: m, label: m })),
                            ]}
                          />
                        </div>
                        {!isFree && (
                          <label className="flex items-center gap-2.5 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs font-extrabold text-[#262019] cursor-pointer hover:border-emerald-600 transition">
                            <input
                              type="checkbox"
                              checked={lessonIsPreview}
                              onChange={(e) => setLessonIsPreview(e.target.checked)}
                              className="h-4 w-4 accent-emerald-600 cursor-pointer"
                            />
                            <span>Ödənişsiz önizləmə (kilidsiz açıq dərs)</span>
                          </label>
                        )}
                      </div>

                      <div>
                        <label className={labelCls}>
                          Dərs videosu (MP4 yüklə və ya YouTube / Video linki yaz)
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={lessonVideoUrl}
                            onChange={(e) => setLessonVideoUrl(e.target.value)}
                            placeholder="https://youtube.com/watch?v=... və ya /uploads/videos/..."
                            className={inputCls}
                          />
                          <label className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white hover:brightness-105 transition cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{uploadingLessonVideo ? "Yüklənir..." : "Video Yüklə"}</span>
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0]
                                if (!f) return
                                setUploadingLessonVideo(true)
                                try {
                                  const url = await apiUploadVideo(f)
                                  setLessonVideoUrl(url)
                                  onNotify("Dərs videosu serverə yükləndi.")
                                } catch {
                                  onNotify("Video yüklənərkən xəta baş verdi.")
                                } finally {
                                  setUploadingLessonVideo(false)
                                  e.target.value = ""
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <LessonRichEditor
                        label="Alt yazılar (Transkript / Subtitles)"
                        value={lessonSubtitles}
                        onChange={setLessonSubtitles}
                        placeholder="Video dərsin alt yazılarını, transkripti və ya cədvəli bura yapışdırın (Ctrl+V) və ya Word (.docx) faylı yükləyin..."
                        minHeightClass="min-h-[110px]"
                        onNotify={onNotify}
                      />

                      <LessonRichEditor
                        label="Dərslik mətni / Dərs qeydləri (Cədvəl və Formatlı Mətn)"
                        value={lessonContent}
                        onChange={setLessonContent}
                        placeholder="Digər saytdan və ya Word/Excel-dən cədvəli və mövzunu bura kopyalayıb yapışdırın (Ctrl+V) və ya Word (.docx) yükləyin..."
                        minHeightClass="min-h-[160px]"
                        onNotify={onNotify}
                      />

                      <LessonRichEditor
                        label="Praktiki məşğələlər (bu dərsə aid — Cədvəl, Tapşırıq və Formatlı Mətn)"
                        value={lessonPracticals}
                        onChange={setLessonPracticals}
                        placeholder="Bu dərs üzrə praktiki tapşırıqları, cədvəlləri və məşğələləri bura yapışdırın (Ctrl+V) və ya Word (.docx) faylı yükləyin..."
                        minHeightClass="min-h-[130px]"
                        onNotify={onNotify}
                      />

                      {/* Single Lesson File Attachment (/assets/courses/files/...) */}
                      <div className="rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C]">
                            <Paperclip className="h-3.5 w-3.5 text-[#9A6324]" />
                            <span>Dərsin Tapşırıq / Material Faylı (1 ədəd — istəyə bağlı)</span>
                          </label>
                          {lessonAttachmentUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setLessonAttachmentUrl("")
                                setLessonAttachmentNote("")
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2 py-0.5 text-[10px] font-extrabold text-[#6B5E4C] hover:text-[#262019] cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                              Faylı sil
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={lessonAttachmentUrl}
                            onChange={(e) => setLessonAttachmentUrl(e.target.value)}
                            placeholder="/assets/courses/files/tapsiriq_1.xlsx"
                            className={inputCls}
                          />
                          <label className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 text-xs font-extrabold text-white hover:brightness-105 transition cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                              {uploadingLessonFile
                                ? "Yüklənir..."
                                : lessonAttachmentUrl
                                  ? "Faylı Dəyiş"
                                  : "Fayl Əlavə Et"}
                            </span>
                            <input
                              type="file"
                              accept=".xlsx,.xls,.csv,.pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.txt"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0]
                                if (!f) return
                                setUploadingLessonFile(true)
                                try {
                                  const url = await apiUploadCourseFile(f)
                                  setLessonAttachmentUrl(url)
                                  onNotify(`"${f.name}" dərs faylı əlavə olundu (${url}).`)
                                } catch {
                                  onNotify("Dərs faylı yüklənərkən xəta baş verdi.")
                                } finally {
                                  setUploadingLessonFile(false)
                                  e.target.value = ""
                                }
                              }}
                            />
                          </label>
                        </div>
                        <p className="text-[10px] font-semibold text-[#6B5E4C]">
                          Yüklənən fayl <code>/assets/courses/files/faylın_adı</code> yolunda saxlanılır və istifadəçi dərsin sonunda onu yükləyib tapşırığı edə bilər.
                        </p>

                        {/* Conditional Note/Task for the Attached File (only when a file is present) */}
                        {lessonAttachmentUrl.trim() && (
                          <div className="pt-2 border-t border-[#E5DCCB]">
                            <label className={labelCls}>
                              Bu fayl üzrə əlavə tapşırıq / təlimat (istəyə bağlı)
                            </label>
                            <textarea
                              rows={3}
                              value={lessonAttachmentNote}
                              onChange={(e) => setLessonAttachmentNote(e.target.value)}
                              placeholder="Məs: Bu Excel faylını yükləyin, 'Satış' vərəqində SUM və AVERAGE hesablamalarını tamamlayıb nəticəni yoxlayın..."
                              className={inputCls}
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleAddOrUpdateLesson}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>
                            {editingLessonId ? "Dərsi Yenilə" : "Dərsi Kursa Əlavə Et"}
                          </span>
                        </button>
                        {editingLessonId && (
                          <button
                            type="button"
                            onClick={resetLessonDraft}
                            className="text-xs font-bold text-[#6B5E4C] hover:underline cursor-pointer"
                          >
                            Ləğv et
                          </button>
                        )}
                      </div>
                    </div>

                  {!isFree && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>
                          Tədris mövzuları (hər sətir 1 mövzu)
                        </label>
                        <textarea
                          rows={4}
                          value={topicsText}
                          onChange={(e) => setTopicsText(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          Praktiki məşğələlər (hər sətir 1 bənd)
                        </label>
                        <textarea
                          rows={4}
                          value={practicalsText}
                          onChange={(e) => setPracticalsText(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  )}

                  {/* Final Quiz Selector */}
                  <div className="rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelCls + " mb-0 inline-flex items-center gap-1.5"}>
                        <Link2 className="h-3.5 w-3.5 text-[#9A6324]" />
                        <span>Kursun Yekun Testi (istəyə bağlı)</span>
                      </label>
                      {finalQuizId && (
                        <button
                          type="button"
                          onClick={() => setFinalQuizId("")}
                          className="text-[11px] font-bold text-[#9A6324] hover:underline cursor-pointer"
                        >
                          Bağlantını ləğv et
                        </button>
                      )}
                    </div>
                    <AdminSelect
                      size="md"
                      value={finalQuizId}
                      onChange={setFinalQuizId}
                      options={[
                        { value: "", label: "Yekun test yoxdur" },
                        ...availableQuizzes.map((q) => ({
                          value: q.id,
                          label: `${q.title} (${q.questionsCount} sual${q.isActive ? "" : " • Deaktiv"})`,
                        })),
                      ]}
                    />
                    <p className="text-[11px] font-medium text-[#6B5E4C]">
                      Seçilən test kursun detal səhifəsində sağ pəncərədə açılacaq. Testdə edilən bütün düzəlişlər avtomatik burada da yenilənir.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>
                      {editingSlug ? "Dəyişiklikləri Yadda Saxla" : "Kursu Yarat"}
                    </span>
                  </button>
                </form>
              </AdminCard>
            </div>
          ) : (
            <AdminCard>
              {applications.length === 0 ? (
                <div className="py-10 text-center text-xs font-semibold text-[#6B5E4C]">
                  Hələ kurs qeydiyyatı müraciəti daxil olmayıb.
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => {
                    const active = isActive("courseApps", app.id)
                    const status = app.status || "Yeni"
                    return (
                      <div
                        key={app.id}
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3.5 transition",
                          !active && "opacity-60"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[#262019]">
                            {app.firstName} {app.lastName}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#6B5E4C]">
                            <span className="font-bold text-[#87541B]">
                              {app.courseTitle}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 font-mono-tech">
                              <Phone className="h-3 w-3 text-[#9A6324]" />
                              {app.phone}
                            </span>
                            <span>•</span>
                            <span className="font-bold">
                              {app.format === "eyani" ? "Əyani" : "Online"} ({app.price} ₼)
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <AdminSelect
                            value={status}
                            onChange={async (val) => {
                              const next = val as NonNullable<
                                CourseApplicationRecord["status"]
                              >
                              try {
                                await apiAdminUpdateCourseApplicationStatus(app.id, next)
                                setApplications((prev) =>
                                  prev.map((a) => (a.id === app.id ? { ...a, status: next } : a))
                                )
                                onNotify(`Müraciət statusu "${next}" olaraq yeniləndi.`)
                              } catch {
                                onNotify("Status yenilənərkən xəta baş verdi.")
                              }
                            }}
                            options={[
                              { value: "Yeni", label: "Yeni" },
                              { value: "Əlaqə saxlanıldı", label: "Əlaqə saxlanıldı" },
                              { value: "Ödənildi", label: "Ödənildi" },
                            ]}
                          />

                          <ActiveToggle
                            active={active}
                            onChange={(next) => {
                              onToggleActive("courseApps", app.id, next)
                              onNotify(
                                next
                                  ? "Müraciət aktiv edildi."
                                  : "Müraciət deaktiv edildi (arxivləndi)."
                              )
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </AdminCard>
          )}
        </div>
      )
    }

    /* ============================================================================
       2. BLOGS PANEL (TIPTAP EDITOR + SCROLL FIX + AKTİV / DEAKTİV TOGGLE)
    ============================================================================ */
    export const AdminBlogsPanel: React.FC<
      SharedPanelProps & {
        blogs: BlogPost[]
        onSaveBlog: (blog: BlogPost) => void
      }
    > = ({ blogs, onSaveBlog, isActive, onToggleActive, onNotify }) => {
      const [editingId, setEditingId] = useState<string | null>(null)
      const [title, setTitle] = useState("")
      const [excerpt, setExcerpt] = useState("")
      const [category, setCategory] = useState<Exclude<BlogCategory, "Hamısı">>(
        "Anbar İdarəedilməsi (WMS)"
      )
      const [readTime, setReadTime] = useState("")
      const [image, setImage] = useState("")
      const [tags, setTags] = useState("")
      const [search, setSearch] = useState("")

      const editor = useEditor({
        extensions: [
          StarterKit,
          Underline,
          Placeholder.configure({
            placeholder: "Məqalənin tam mətnini buraya yazın...",
          }),
        ],
        content: "",
      })

      const resetForm = () => {
        setEditingId(null)
        setTitle("")
        setExcerpt("")
        setReadTime("")
        setImage("")
        setTags("")
        editor?.commands.setContent("")
      }

      const startEdit = (b: BlogPost) => {
        setEditingId(b.id)
        setTitle(b.title)
        setExcerpt(b.excerpt)
        setCategory(b.category)
        setReadTime(b.readTime)
        setImage(b.image)
        setTags(b.tags.join(", "))
        editor?.commands.setContent(b.content)
      }

      const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) return
        const existing = blogs.find((b) => b.id === editingId)
        const slug =
          existing?.slug ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9əöüğçşı\s-]/gi, "")
            .replace(/\s+/g, "-") + `-${Date.now().toString().slice(-3)}`

        const post: BlogPost = {
          id: existing?.id || `blog-${Date.now()}`,
          slug,
          title: title.trim(),
          excerpt: excerpt.trim() || title.trim(),
          content: editor?.getHTML() || "<p></p>",
          category,
          badge: existing?.badge || "Anbar",
          authorName: existing?.authorName || "Namiq Quliyev",
          authorAvatar: existing?.authorAvatar || "/assets/design/namiq-avatar.png",
          date: existing?.date || new Date().toLocaleDateString("az-AZ"),
          readTime: readTime.trim() || "5 dəq oxu",
          views: existing?.views ?? 1,
          image: image.trim(),
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }

        onSaveBlog(post)
        onNotify(editingId ? "Bloq məqaləsi yeniləndi." : "Yeni bloq məqaləsi əlavə edildi.")
        resetForm()
      }

      const [aiBlogLoading, setAiBlogLoading] = useState(false)

      const handleGenerateBlogWithAi = async () => {
        if (!title.trim()) {
          onNotify("AI bloq yaratması üçün əvvəlcə məqalənin başlığını daxil edin.")
          return
        }
        setAiBlogLoading(true)
        try {
          const { data: res } = await apiClient.post<{
            excerpt: string
            readTime: string
            tags: string[]
            content: string
          }>("/ai-assistant/generate-blog", {
            title: title.trim(),
            category,
          })
          setExcerpt(res.excerpt || "")
          setReadTime(res.readTime || "5 dəq oxu")
          if (Array.isArray(res.tags) && res.tags.length > 0) {
            setTags(res.tags.join(", "))
          }
          editor?.commands.setContent(res.content || "<p></p>")
          onNotify("AI məqaləni, qısa təsviri və açar sözləri uğurla hazırladı!")
        } catch {
          onNotify("AI məqalə yaradarkən xəta baş verdi. Yenidən cəhd edin.")
        } finally {
          setAiBlogLoading(false)
        }
      }

      const filtered = blogs.filter(
        (b) =>
          !search.trim() ||
          b.title.toLowerCase().includes(search.toLowerCase()) ||
          b.category.toLowerCase().includes(search.toLowerCase())
      )

      return (
        <div className="space-y-6">
          <AdminSectionHeader
            title="Bloq Məqalələri"
            subtitle="Məqalə yaradın, Tiptap redaktorunda düzəldin və Aktiv/Deaktiv edin."
          />

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Məqalə axtar..."
                  className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] pl-10 pr-4 py-2.5 text-xs font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                />
              </div>

              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="space-y-2.5 max-h-[640px] overflow-y-auto overscroll-contain pr-1.5 custom-gold-scroll"
              >
                {filtered.map((b) => {
                  const active = isActive("blogs", b.id)
                  return (
                    <AdminCard
                      key={b.id}
                      className={cn("p-4 transition", !active && "opacity-60")}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={b.image}
                          alt={b.title}
                          className="h-14 w-16 shrink-0 rounded-xl object-cover border border-[#D8C8AC]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                                {b.category}
                              </span>
                              <h4 className="mt-0.5 text-sm font-extrabold text-[#262019] line-clamp-2">
                                {b.title}
                              </h4>
                              <p className="mt-1 text-[11px] text-[#6B5E4C]">
                                {b.date} • {b.readTime}
                              </p>
                            </div>
                            <ActiveToggle
                              active={active}
                              onChange={(next) => {
                                onToggleActive("blogs", b.id, next)
                                onNotify(
                                  next
                                    ? "Məqalə aktiv edildi."
                                    : "Məqalə deaktiv edildi."
                                )
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end border-t border-[#E5DCCB] pt-2.5">
                        <button
                          type="button"
                          onClick={() => startEdit(b)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1 text-[11px] font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer transition"
                        >
                          <Edit3 className="h-3 w-3" />
                          Redaktə et
                        </button>
                      </div>
                    </AdminCard>
                  )
                })}
              </div>
            </div>

            <AdminCard className="xl:col-span-7">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#9A6324]" />
                  <h3 className="text-base font-extrabold text-[#262019]">
                    {editingId ? "Məqaləni Redaktə Et" : "Yeni Məqalə Yaz"}
                  </h3>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-bold text-[#9A6324] hover:underline cursor-pointer"
                  >
                    Yeni məqalə
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <ImageUploadField
                  label="Məqalənin şəkli (Üzlük)"
                  value={image}
                  onChange={setImage}
                  folder="blogs"
                  placeholder="/assets/blogs/meqale.webp"
                />

                <div>
                  <label className={labelCls}>Başlıq *</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="Məqalə başlığı..."
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Kateqoriya</label>
                    <AdminSelect
                      size="md"
                      value={category}
                      onChange={(val) =>
                        setCategory(val as Exclude<BlogCategory, "Hamısı">)
                      }
                      options={BLOG_CATEGORIES.filter((c) => c !== "Hamısı").map(
                        (c) => ({ value: c, label: c })
                      )}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Oxuma müddəti</label>
                    <input
                      value={readTime}
                      onChange={(e) => setReadTime(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* AI Blog Auto-Generator Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#B87D3B]/45 bg-gradient-to-r from-[#F6EFE2] via-[#FAF6EE] to-[#F3E9D6] p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                      <Sparkles className="h-4 w-4 text-[#9A6324]" />
                      <span>AI Bloq Generatoru</span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#5C5040]">
                      Başlıq və kateqoriyaya uyğun qısa təsviri, oxuma müddətini və tam məqalə mətnini AI avtomatik hazırlasın.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiBlogLoading}
                    onClick={handleGenerateBlogWithAi}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                  >
                    <Sparkles className={cn("h-3.5 w-3.5", aiBlogLoading && "animate-spin")} />
                    <span>{aiBlogLoading ? "AI Məqalə Yazır..." : "AI İlə Məqalə Yarat"}</span>
                  </button>
                </div>

                <div>
                  <label className={labelCls}>Qısa təsvir</label>
                  <textarea
                    rows={2}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    className={inputCls}
                  />
                </div>

                {/* Tiptap Toolbar + Editor */}
                <div>
                  <label className={labelCls}>Məqalə mətni (Tiptap)</label>
                  <div className="overflow-hidden rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE]">
                    <div className="flex flex-wrap items-center gap-1 border-b border-[#E5DCCB] bg-[#F2EAD9] p-2">
                      {[
                        {
                          icon: Bold,
                          action: () => editor?.chain().focus().toggleBold().run(),
                          active: editor?.isActive("bold"),
                        },
                        {
                          icon: Italic,
                          action: () => editor?.chain().focus().toggleItalic().run(),
                          active: editor?.isActive("italic"),
                        },
                        {
                          icon: UnderlineIcon,
                          action: () =>
                            editor?.chain().focus().toggleUnderline().run(),
                          active: editor?.isActive("underline"),
                        },
                        {
                          icon: Heading2,
                          action: () =>
                            editor?.chain().focus().toggleHeading({ level: 2 }).run(),
                          active: editor?.isActive("heading", { level: 2 }),
                        },
                        {
                          icon: List,
                          action: () =>
                            editor?.chain().focus().toggleBulletList().run(),
                          active: editor?.isActive("bulletList"),
                        },
                        {
                          icon: ListOrdered,
                          action: () =>
                            editor?.chain().focus().toggleOrderedList().run(),
                          active: editor?.isActive("orderedList"),
                        },
                        {
                          icon: Quote,
                          action: () =>
                            editor?.chain().focus().toggleBlockquote().run(),
                          active: editor?.isActive("blockquote"),
                        },
                      ].map((btn, i) => {
                        const Icon = btn.icon
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={btn.action}
                            className={cn(
                              "rounded-lg p-1.5 transition cursor-pointer",
                              btn.active
                                ? "bg-[#9A6324] text-white"
                                : "text-[#4A3E30] hover:bg-[#E5DCCB]"
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </button>
                        )
                      })}
                    </div>
                    <EditorContent
                      editor={editor}
                      className="min-h-[200px] text-sm text-[#262019]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{editingId ? "Yenilə" : "Dərc et"}</span>
                </button>
              </form>
            </AdminCard>
          </div>
        </div>
      )
    }

    /* ============================================================================
       3. TESTS & XP LEVELS / ACHIEVEMENTS PANEL (MULTI-QUESTION + PER-QUESTION XP)
    ============================================================================ */
    export const AdminTestsPanel: React.FC<
      SharedPanelProps & {
        quizzes: Quiz[]
        onSaveQuiz: (quiz: Quiz) => void
      }
    > = ({ quizzes, onSaveQuiz, isActive, onToggleActive, onNotify }) => {
      const [subTab, setSubTab] = useState<"tests" | "xp">("tests")

      // --- Quiz Editor State ---
      const [editingQuizId, setEditingQuizId] = useState<string | null>(null)
      const [title, setTitle] = useState("")
      const [subtitle, setSubtitle] = useState("")
      const [difficulty, setDifficulty] = useState<"Başlanğıc" | "Orta" | "Peşəkar">("Orta")
      const [durationMinutes, setDurationMinutes] = useState("10")
      const [passingScore, setPassingScore] = useState("80")
      const [questions, setQuestions] = useState<QuizQuestion[]>([])
      const [aiGenCount, setAiGenCount] = useState("5")
      const [aiGenLoading, setAiGenLoading] = useState(false)

      const handleGenerateQuestionsWithAi = async () => {
        if (!title.trim()) {
          onNotify("AI sual yaratması üçün əvvəlcə testin adını daxil edin.")
          return
        }
        setAiGenLoading(true)
        try {
          const count = Math.min(10, Math.max(1, Number(aiGenCount) || 5))
          const topicPrompt = subtitle.trim()
            ? `${title.trim()} (${subtitle.trim()})`
            : title.trim()
          const res = await generateAiQuizScenario({
            topic: topicPrompt,
            level: difficulty,
            count,
            previousQuestions: questions.map((q) => q.question).slice(-10),
          })
          const generatedList: QuizQuestion[] = (res.questions || []).map(
            (item, idx) => {
              const opts = (item.choices || []).map((c) => c.label).filter(Boolean)
              const correctIdx = Math.max(
                0,
                (item.choices || []).findIndex((c) => c.correct)
              )
              return {
                id: `q-ai-${Date.now()}-${idx + 1}`,
                question: item.question,
                options: opts,
                correctIndex: correctIdx,
                explanation: item.explanation || "",
                xpPoints: xpConfig.defaultQuestionXp,
                isActive: true,
              }
            }
          )
          if (generatedList.length === 0) {
            onNotify("AI sual qaytarmadı. Yenidən cəhd edin.")
            return
          }
          setQuestions((prev) => [...prev, ...generatedList])
          onNotify(
            `AI tərəfindən ${generatedList.length} yeni sual yaradıldı və əlavə olundu!`
          )
        } catch {
          onNotify(
            "AI sual yaradarkən xəta baş verdi. Zəhmət olmasa yenidən cəhd edin."
          )
        } finally {
          setAiGenLoading(false)
        }
      }

      // --- Single Question Draft / Edit State ---
      const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null)
      const [questionText, setQuestionText] = useState("")
      const [questionXp, setQuestionXp] = useState("50")
      const [questionExplanation, setQuestionExplanation] = useState("")
      const [optA, setOptA] = useState("")
      const [optB, setOptB] = useState("")
      const [optC, setOptC] = useState("")
      const [optD, setOptD] = useState("")
      const [correctIndex, setCorrectIndex] = useState("0")

      // --- XP Levels & Achievements State ---
      const [xpConfig, setXpConfig] = useState<XpSystemConfig>(DEFAULT_XP_CONFIG)

      // --- Linked Courses for Warning Modals ---
      const [linkedCoursesList, setLinkedCoursesList] = useState<Course[]>([])
      const [questionImportMode, setQuestionImportMode] = useState<"ai" | "xlsx">("ai")
      const [xlsxUploading, setXlsxUploading] = useState(false)
      const [linkedWarningModal, setLinkedWarningModal] = useState<{
        title: string
        message: string
        courseNames: string[]
        confirmLabel?: string
        onConfirm: () => void
      } | null>(null)

      useEffect(() => {
        apiAdminGetCourses().then(setLinkedCoursesList).catch(() => { })
      }, [])

      const getLinkedCourses = (quizId: string) => {
        const matches: { title: string }[] = []
        linkedCoursesList.forEach((c) => {
          const isFinal = c.finalQuizId && String(c.finalQuizId) === String(quizId)
          const matchedMods = (c.moduleQuizzes || [])
            .filter((mq) => mq?.quizId && String(mq.quizId) === String(quizId))
            .map((mq) => mq.moduleTitle)
          if (isFinal) {
            matches.push({ title: `${c.title} (Yekun Test)` })
          }
          matchedMods.forEach((mTitle) => {
            matches.push({ title: `${c.title} — ${mTitle}` })
          })
        })
        return matches
      }

      useEffect(() => {
        apiClient
          .get("/xp-config")
          .then((res) => {
            if (res.data) {
              setXpConfig({
                defaultQuestionXp: res.data.defaultQuestionXp ?? DEFAULT_XP_CONFIG.defaultQuestionXp,
                passingScore: res.data.passingScore ?? DEFAULT_XP_CONFIG.passingScore,
                passingBonusXp: res.data.passingBonusXp ?? DEFAULT_XP_CONFIG.passingBonusXp,
                levels: Array.isArray(res.data.levels) ? res.data.levels : DEFAULT_XP_CONFIG.levels,
                achievements: Array.isArray(res.data.achievements)
                  ? res.data.achievements
                  : DEFAULT_XP_CONFIG.achievements,
              })
            }
          })
          .catch(() => { })
      }, [])

      const resetQuestionDraft = () => {
        setEditingQuestionId(null)
        setQuestionText("")
        setQuestionXp(String(xpConfig.defaultQuestionXp))
        setQuestionExplanation("")
        setOptA("")
        setOptB("")
        setOptC("")
        setOptD("")
        setCorrectIndex("0")
      }

      const resetQuizForm = () => {
        setEditingQuizId(null)
        setTitle("")
        setSubtitle("")
        setDifficulty("Orta")
        setDurationMinutes("10")
        setPassingScore(String(xpConfig.passingScore))
        setQuestions([])
        resetQuestionDraft()
      }

      const startEditQuiz = (q: Quiz) => {
        setEditingQuizId(q.id)
        setTitle(q.title)
        setSubtitle(q.subtitle)
        setDifficulty(q.difficulty)
        setDurationMinutes(String(q.durationMinutes))
        setPassingScore(String(q.passingScore ?? 80))
        setQuestions(
          q.questions.map((item) => ({
            ...item,
            xpPoints: item.xpPoints ?? xpConfig.defaultQuestionXp,
            isActive: item.isActive ?? true,
          }))
        )
        resetQuestionDraft()
        setSubTab("tests")
      }

      const startEditQuestion = (q: QuizQuestion) => {
        setEditingQuestionId(q.id)
        setQuestionText(q.question)
        setQuestionXp(String(q.xpPoints ?? xpConfig.defaultQuestionXp))
        setQuestionExplanation(q.explanation || "")
        setOptA(q.options[0] || "")
        setOptB(q.options[1] || "")
        setOptC(q.options[2] || "")
        setOptD(q.options[3] || "")
        setCorrectIndex(String(q.correctIndex ?? 0))
      }

      const handleSaveQuestionDraft = () => {
        if (!questionText.trim() || !optA.trim() || !optB.trim()) {
          onNotify("Sual mətni və ən azı A və B variantları doldurulmalıdır.")
          return
        }
        const opts = [optA.trim(), optB.trim(), optC.trim(), optD.trim()].filter(
          Boolean
        )
        const parsedCorrect = Math.min(Number(correctIndex) || 0, opts.length - 1)
        const parsedXp = Math.max(0, Number(questionXp) || xpConfig.defaultQuestionXp)

        if (editingQuestionId) {
          setQuestions((prev) =>
            prev.map((item) =>
              item.id === editingQuestionId
                ? {
                  ...item,
                  question: questionText.trim(),
                  options: opts,
                  correctIndex: parsedCorrect,
                  explanation: questionExplanation.trim(),
                  xpPoints: parsedXp,
                }
                : item
            )
          )
          onNotify("Sual yeniləndi.")
        } else {
          setQuestions((prev) => [
            ...prev,
            {
              id: `q-${Date.now()}-${prev.length + 1}`,
              question: questionText.trim(),
              options: opts,
              correctIndex: parsedCorrect,
              explanation: questionExplanation.trim(),
              xpPoints: parsedXp,
              isActive: true,
            },
          ])
          onNotify("Yeni sual testə əlavə edildi.")
        }
        resetQuestionDraft()
      }

      const handleSaveQuiz = (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) {
          onNotify("Testin adını daxil edin.")
          return
        }
        if (questions.length === 0) {
          onNotify("Ən azı 1 sual əlavə edin.")
          return
        }
        const existing = quizzes.find((q) => q.id === editingQuizId)
        const quiz: Quiz = {
          id: existing?.id || `quiz-${Date.now()}`,
          title: title.trim(),
          subtitle: subtitle.trim() || "Anbar biliyi testi",
          category: existing?.category || "Anbar İdarəetməsi",
          difficulty,
          durationMinutes: Number(durationMinutes) || 10,
          passingScore: Number(passingScore) || 80,
          participantsCount: existing?.participantsCount ?? 0,
          questions,
        }
        const commitSave = () => {
          onSaveQuiz(quiz)
          onNotify(
            editingQuizId
              ? `"${quiz.title}" (${quiz.questions.length} sual) yeniləndi.`
              : `"${quiz.title}" (${quiz.questions.length} sual) yaradıldı.`
          )
          resetQuizForm()
        }

        if (editingQuizId) {
          const linked = getLinkedCourses(editingQuizId)
          if (linked.length > 0) {
            setLinkedWarningModal({
              title: "Bu test kursa bağlıdır!",
              message:
                "Bu testdə etdiyiniz dəyişikliklər (suallar, cavablar, keçid balı və s.) aşağıdakı kursun yekun testinə avtomatik tətbiq olunacaq. Davam etmək istəyirsiniz?",
              courseNames: linked.map((c) => c.title),
              confirmLabel: "Anladım, yadda saxla",
              onConfirm: commitSave,
            })
            return
          }
        }

        commitSave()
      }

      const totalDraftXp = questions.reduce(
        (sum, q) =>
          sum + (q.isActive === false ? 0 : q.xpPoints ?? xpConfig.defaultQuestionXp),
        0
      )

      return (
        <div className="space-y-6">
          <AdminSectionHeader
            title="Testlər, Səviyyələr və XP İdarəsi"
            subtitle="Hər testə limitsiz sual və XP dəyəri əlavə edin, səviyyə və nailiyyət qaydalarını idarə edin."
            action={
              <div className="inline-flex rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-1">
                <button
                  type="button"
                  onClick={() => setSubTab("tests")}
                  className={cn(
                    "rounded-xl px-4 py-1.5 text-xs font-extrabold transition cursor-pointer",
                    subTab === "tests"
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                      : "text-[#5C5040] hover:text-[#262019]"
                  )}
                >
                  Testlər və Suallar ({quizzes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab("xp")}
                  className={cn(
                    "rounded-xl px-4 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5",
                    subTab === "xp"
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                      : "text-[#5C5040] hover:text-[#262019]"
                  )}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>XP Səviyyələri & Nailiyyətlər</span>
                </button>
              </div>
            }
          />

          {subTab === "tests" ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left: Quizzes List */}
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="xl:col-span-5 space-y-3 max-h-[760px] overflow-y-auto overscroll-contain pr-1.5 custom-gold-scroll"
              >
                {quizzes.map((q) => {
                  const active = isActive("quizzes", q.id)
                  const quizXp = q.questions.reduce(
                    (s, item) => s + (item.xpPoints ?? xpConfig.defaultQuestionXp),
                    0
                  )
                  const isEditingThis = editingQuizId === q.id
                  const linkedCourses = getLinkedCourses(q.id)
                  return (
                    <AdminCard
                      key={q.id}
                      className={cn(
                        "p-4 transition",
                        !active && "opacity-60",
                        isEditingThis && "border-[#9A6324] ring-2 ring-[#B87D3B]/25"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                            {q.difficulty} • {q.durationMinutes} dəq
                          </span>
                          <h4 className="mt-0.5 text-sm font-extrabold text-[#262019]">
                            {q.title}
                          </h4>
                          <p className="mt-1 text-[11px] font-semibold text-[#6B5E4C]">
                            {q.questions.length} sual •{" "}
                            <span className="font-mono-tech font-extrabold text-[#9A6324]">
                              {quizXp} XP
                            </span>
                          </p>
                          {linkedCourses.length > 0 && (
                            <div className="mt-1.5 inline-flex max-w-full items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                              <Link2 className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                Kursa bağlı: {linkedCourses.map((c) => c.title).join(", ")}
                              </span>
                            </div>
                          )}
                        </div>
                        <ActiveToggle
                          active={active}
                          onChange={(next) => {
                            const runToggle = () => {
                              onToggleActive("quizzes", q.id, next)
                              onNotify(
                                next ? "Test aktiv edildi." : "Test deaktiv edildi."
                              )
                            }
                            if (linkedCourses.length > 0) {
                              setLinkedWarningModal({
                                title: next
                                  ? "Kursa bağlı test aktiv edilir"
                                  : "Kursa bağlı test deaktiv edilir!",
                                message: next
                                  ? "Bu test aşağıdakı kursa bağlıdır. Aktiv etdikdə istifadəçilər kursun sonunda bu testi yenidən görə və işləyə biləcəklər."
                                  : "Bu test aşağıdakı kursa bağlıdır. Deaktiv etdikdə kursun detal səhifəsində yekun test gizlədiləcək. Davam etmək istəyirsiniz?",
                                courseNames: linkedCourses.map((c) => c.title),
                                confirmLabel: "Anladım, davam et",
                                onConfirm: runToggle,
                              })
                              return
                            }
                            runToggle()
                          }}
                        />
                      </div>
                      <div className="mt-3 flex justify-end border-t border-[#E5DCCB] pt-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (linkedCourses.length > 0 && !isEditingThis) {
                              setLinkedWarningModal({
                                title: "Bu test kursa bağlıdır!",
                                message:
                                  "Redaktə edəcəyiniz bu test aşağıdakı kursun yekun testi kimi seçilib. Edilən dəyişikliklər həmin kursda da əks olunacaq.",
                                courseNames: linkedCourses.map((c) => c.title),
                                confirmLabel: "Anladım, redaktə et",
                                onConfirm: () => startEditQuiz(q),
                              })
                              return
                            }
                            startEditQuiz(q)
                          }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-[11px] font-extrabold cursor-pointer transition",
                            isEditingThis
                              ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                              : "border-[#D8C8AC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324]"
                          )}
                        >
                          <Edit3 className="h-3 w-3" />
                          {isEditingThis ? "Redaktə olunur" : "Redaktə et"}
                        </button>
                      </div>
                    </AdminCard>
                  )
                })}
              </div>

              {/* Right: Quiz + Multi-Question Editor */}
              <AdminCard className="xl:col-span-7 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5 text-[#9A6324]" />
                    <h3 className="text-base font-extrabold text-[#262019]">
                      {editingQuizId ? "Testi Redaktə Et" : "Yeni Test Yarat"}
                    </h3>
                  </div>
                  {editingQuizId && (
                    <button
                      type="button"
                      onClick={resetQuizForm}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1 text-xs font-extrabold text-[#87541B] hover:border-[#B87D3B] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Yeni test
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveQuiz} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Testin adı *</label>
                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Məs: WMS və Anbar Uçotu İmtahanı"
                        required
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Səviyyə</label>
                      <AdminSelect
                        size="md"
                        value={difficulty}
                        onChange={(val) =>
                          setDifficulty(val as "Başlanğıc" | "Orta" | "Peşəkar")
                        }
                        options={[
                          { value: "Başlanğıc", label: "Başlanğıc" },
                          { value: "Orta", label: "Orta" },
                          { value: "Peşəkar", label: "Peşəkar" },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Alt başlıq / Təsvir</label>
                      <input
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder="Test haqqında qısa izah..."
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Müddət (dəq)</label>
                      <input
                        type="number"
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Keçid balı (%)</label>
                      <input
                        type="number"
                        value={passingScore}
                        onChange={(e) => setPassingScore(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  {/* AI Auto-Generate OR Excel (.xlsx) Bulk Upload Toggle Bar */}
                  <div className="rounded-2xl border-2 border-[#B87D3B]/45 bg-gradient-to-r from-[#F6EFE2] via-[#FAF6EE] to-[#F3E9D6] p-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-xl border border-[#D8C8AC] bg-[#EDE5D0]/80 p-1">
                        <button
                          type="button"
                          onClick={() => setQuestionImportMode("ai")}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer",
                            questionImportMode === "ai"
                              ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                              : "text-[#5C5040] hover:text-[#262019]"
                          )}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>AI İlə Suallar Yarat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuestionImportMode("xlsx")}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer",
                            questionImportMode === "xlsx"
                              ? "bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xs"
                              : "text-[#5C5040] hover:text-[#262019]"
                          )}
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          <span>.xlsx Yüklə (Excel)</span>
                        </button>
                      </div>

                      {questionImportMode === "xlsx" && (
                        <button
                          type="button"
                          onClick={downloadQuizXlsxTemplate}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1.5 text-[11px] font-extrabold text-[#87541B] hover:border-[#B87D3B] transition cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Nümunə .xlsx Şablon</span>
                        </button>
                      )}
                    </div>

                    {questionImportMode === "ai" ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                            <Sparkles className="h-4 w-4 text-[#9A6324]" />
                            <span>AI Test Generatoru</span>
                          </div>
                          <p className="mt-0.5 text-[11px] font-semibold text-[#5C5040]">
                            Yuxarıdakı test adı, səviyyəsi və alt başlığına əsasən sualları, 4 variantı və izahları AI avtomatik hazırlasın.
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <select
                            value={aiGenCount}
                            onChange={(e) => setAiGenCount(e.target.value)}
                            aria-label="AI sual sayı"
                            className="rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-2 text-xs font-extrabold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          >
                            <option value="3">3 sual</option>
                            <option value="5">5 sual</option>
                            <option value="8">8 sual</option>
                            <option value="10">10 sual</option>
                          </select>
                          <button
                            type="button"
                            disabled={aiGenLoading}
                            onClick={handleGenerateQuestionsWithAi}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                          >
                            <Sparkles className={cn("h-3.5 w-3.5", aiGenLoading && "animate-spin")} />
                            <span>{aiGenLoading ? "AI Hazırlayır..." : "AI İlə Suallar Yarat"}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                            <span>Excel (.xlsx) İlə Sualları Toplu Yüklə</span>
                          </div>
                          <p className="mt-0.5 text-[11px] font-semibold text-[#5C5040]">
                            Sütunlar: <strong>Sual</strong>, <strong>Variant A–D</strong>,{" "}
                            <strong>Doğru Cavab (A/B/C/D)</strong>, <strong>İzah</strong>,{" "}
                            <strong>XP</strong>. Bütün suallar avtomatik aşağıdakı siyahıya əlavə olunacaq.
                          </p>
                        </div>
                        <label className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{xlsxUploading ? "Oxunur..." : ".xlsx Fayl Seç"}</span>
                          <input
                            type="file"
                            accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                            className="hidden"
                            disabled={xlsxUploading}
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              setXlsxUploading(true)
                              try {
                                const { questions: parsedList, skippedRows } =
                                  await parseQuizSpreadsheetFile(
                                    file,
                                    xpConfig.defaultQuestionXp
                                  )
                                if (parsedList.length === 0) {
                                  onNotify(
                                    "Faylda uyğun sual tapılmadı. Nümunə .xlsx şablonuna uyğun doldurun."
                                  )
                                } else {
                                  setQuestions((prev) => [...prev, ...parsedList])
                                  onNotify(
                                    skippedRows > 0
                                      ? `"${file.name}" faylından ${parsedList.length} sual əlavə olundu (${skippedRows} natamam sətir ötürüldü).`
                                      : `"${file.name}" faylından ${parsedList.length} sual uğurla əlavə olundu!`
                                  )
                                }
                              } catch (err: any) {
                                onNotify(
                                  err?.message || "Excel (.xlsx) faylı oxunarkən xəta baş verdi."
                                )
                              } finally {
                                setXlsxUploading(false)
                                e.target.value = ""
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Added Questions List */}
                  <div className="rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                        Testin Sualları ({questions.length} sual)
                      </span>
                      <span className="font-mono-tech rounded-full bg-[#EFE6D2] border border-[#D8C8AC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9A6324]">
                        Cəmi: {totalDraftXp} XP
                      </span>
                    </div>

                    {questions.length === 0 ? (
                      <p className="text-xs font-semibold text-[#847461] py-2">
                        Hələ sual əlavə edilməyib. Aşağıdakı formdan istədiyiniz qədər sual əlavə edin.
                      </p>
                    ) : (
                      <div
                        data-lenis-prevent
                        onWheel={(e) => e.stopPropagation()}
                        className="space-y-2 max-h-56 overflow-y-auto overscroll-contain pr-1 custom-gold-scroll"
                      >
                        {questions.map((item, idx) => {
                          const qActive = item.isActive !== false
                          const letter = ["A", "B", "C", "D"][item.correctIndex] || "A"
                          return (
                            <div
                              key={item.id}
                              className={cn(
                                "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DCCB] bg-[#F6F1E6] px-3 py-2.5 text-xs",
                                !qActive && "opacity-55",
                                editingQuestionId === item.id && "border-[#9A6324] bg-[#F2EAD9]"
                              )}
                            >
                              <div className="min-w-0 flex-1">
                                <span className="font-mono-tech font-extrabold text-[#9A6324] mr-2">
                                  {String(idx + 1).padStart(2, "0")}.
                                </span>
                                <span className="font-bold text-[#262019]">
                                  {item.question}
                                </span>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6B5E4C]">
                                  <span className="font-extrabold text-emerald-700">
                                    Doğru: {letter}
                                  </span>
                                  <span>•</span>
                                  <span className="font-mono-tech font-extrabold text-[#9A6324]">
                                    +{item.xpPoints ?? xpConfig.defaultQuestionXp} XP
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditQuestion(item)}
                                  className="rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] cursor-pointer"
                                >
                                  Redaktə
                                </button>
                                <ActiveToggle
                                  active={qActive}
                                  label={false}
                                  onChange={(next) =>
                                    setQuestions((prev) =>
                                      prev.map((x) =>
                                        x.id === item.id ? { ...x, isActive: next } : x
                                      )
                                    )
                                  }
                                />
                                <button
                                  type="button"
                                  title="Sualı sil"
                                  onClick={() => {
                                    setQuestions((prev) =>
                                      prev.filter((x) => x.id !== item.id)
                                    )
                                    if (editingQuestionId === item.id) {
                                      resetQuestionDraft()
                                    }
                                    onNotify("Sual siyahıdan silindi.")
                                  }}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 bg-red-50/70 text-red-600 hover:border-red-400 hover:bg-red-100 hover:text-red-700 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Add / Edit Single Question Box */}
                  <div className="rounded-2xl border-2 border-dashed border-[#CBB693] bg-[#F2EAD9]/70 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#87541B]">
                        {editingQuestionId
                          ? "Sualı Redaktə Et"
                          : `Yeni Sual Əlavə Et (#${questions.length + 1})`}
                      </span>
                      {editingQuestionId && (
                        <button
                          type="button"
                          onClick={resetQuestionDraft}
                          className="text-[11px] font-bold text-[#9A6324] hover:underline cursor-pointer"
                        >
                          Ləğv et
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-3">
                        <label className={labelCls}>Sualın mətni *</label>
                        <input
                          value={questionText}
                          onChange={(e) => setQuestionText(e.target.value)}
                          placeholder="Sualı buraya yazın..."
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Sual XP dəyəri</label>
                        <input
                          type="number"
                          min={0}
                          value={questionXp}
                          onChange={(e) => setQuestionXp(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={optA}
                        onChange={(e) => setOptA(e.target.value)}
                        placeholder="Variant A *"
                        className={inputCls}
                      />
                      <input
                        value={optB}
                        onChange={(e) => setOptB(e.target.value)}
                        placeholder="Variant B *"
                        className={inputCls}
                      />
                      <input
                        value={optC}
                        onChange={(e) => setOptC(e.target.value)}
                        placeholder="Variant C"
                        className={inputCls}
                      />
                      <input
                        value={optD}
                        onChange={(e) => setOptD(e.target.value)}
                        placeholder="Variant D"
                        className={inputCls}
                      />
                    </div>

                    <input
                      value={questionExplanation}
                      onChange={(e) => setQuestionExplanation(e.target.value)}
                      placeholder="Cavab izahı (istəyə bağlı)..."
                      className={inputCls}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#4A3E30]">
                        <span>Doğru cavab:</span>
                        <AdminSelect
                          value={correctIndex}
                          onChange={setCorrectIndex}
                          className="w-36"
                          menuMaxHeightClass="max-h-[82px]"
                          options={[
                            { value: "0", label: "Variant A" },
                            { value: "1", label: "Variant B" },
                            { value: "2", label: "Variant C" },
                            { value: "3", label: "Variant D" },
                          ]}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveQuestionDraft}
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#B87D3B] bg-[#FAF6EE] px-4 py-2 text-xs font-extrabold text-[#87541B] hover:bg-gradient-to-r hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {editingQuestionId ? "Sualı Yenilə" : "Sualı Siyahıya Əlavə Et"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={questions.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 disabled:opacity-50 transition cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>
                      {editingQuizId
                        ? `Testi Yenilə (${questions.length} sual)`
                        : `Testi Yadda Saxla (${questions.length} sual)`}
                    </span>
                  </button>
                </form>
              </AdminCard>
            </div>
          ) : (
            /* ====================================================================
               SUB-TAB 2: XP SƏVİYYƏLƏRİ & NAİLİYYƏTLƏR
            ==================================================================== */
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const cleanPayload = {
                        defaultQuestionXp: Number(xpConfig.defaultQuestionXp) || 50,
                        passingScore: Number(xpConfig.passingScore) || 80,
                        passingBonusXp: Number(xpConfig.passingBonusXp) || 200,
                        levels: xpConfig.levels.map((l) => ({
                          id: l.id,
                          title: l.title,
                          minXp: Number(l.minXp) || 0,
                          targetXp: Number(l.targetXp) || 1000,
                          active: Boolean(l.active),
                        })),
                        achievements: xpConfig.achievements.map((a) => ({
                          id: a.id,
                          title: a.title,
                          description: a.description,
                          requiredXp: Number(a.requiredXp) || 0,
                          bonusXp: Number(a.bonusXp) || 0,
                          badgeColor: a.badgeColor || "bronze",
                          icon: a.icon || "trophy",
                          active: Boolean(a.active),
                        })),
                      }
                      const saved = await apiAdminUpdateXpConfig(cleanPayload)
                      if (saved) {
                        const synced: XpSystemConfig = {
                          defaultQuestionXp:
                            saved.defaultQuestionXp ?? cleanPayload.defaultQuestionXp,
                          passingScore:
                            saved.passingScore ?? cleanPayload.passingScore,
                          passingBonusXp:
                            saved.passingBonusXp ?? cleanPayload.passingBonusXp,
                          levels: Array.isArray(saved.levels)
                            ? saved.levels
                            : cleanPayload.levels,
                          achievements: Array.isArray(saved.achievements)
                            ? saved.achievements
                            : cleanPayload.achievements,
                        }
                        setXpConfig(synced)
                        saveXpSystemConfig(synced)
                      }
                      onNotify("XP səviyyələri və nailiyyətlər bazada yadda saxlanıldı.")
                    } catch {
                      onNotify("XP ayarları saxlanılarkən xəta baş verdi.")
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>Bütün XP Ayarlarını Saxla</span>
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Levels Config */}
                <AdminCard className="xl:col-span-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-[#9A6324]" />
                      <h3 className="text-base font-extrabold text-[#262019]">
                        Səviyyələr ({xpConfig.levels.length})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setXpConfig((p) => ({
                          ...p,
                          levels: [
                            ...p.levels,
                            {
                              id: `lvl-${Date.now()}`,
                              title: "Yeni Səviyyə",
                              minXp: 15000,
                              targetXp: 20000,
                              active: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-[#B87D3B] bg-[#FAF6EE] px-3 py-1.5 text-xs font-extrabold text-[#87541B] hover:bg-[#B87D3B] hover:text-white transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Səviyyə əlavə et
                    </button>
                  </div>

                  <div className="space-y-3">
                    {xpConfig.levels.map((lvl) => (
                      <div
                        key={lvl.id}
                        className={cn(
                          "rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-3.5 space-y-2.5 transition",
                          !lvl.active && "opacity-60"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            value={lvl.title}
                            onChange={(e) =>
                              setXpConfig((p) => ({
                                ...p,
                                levels: p.levels.map((x) =>
                                  x.id === lvl.id ? { ...x, title: e.target.value } : x
                                ),
                              }))
                            }
                            className="flex-1 rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-3 py-1.5 text-xs font-extrabold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                          <ActiveToggle
                            active={lvl.active}
                            onChange={(next) =>
                              setXpConfig((p) => ({
                                ...p,
                                levels: p.levels.map((x) =>
                                  x.id === lvl.id ? { ...x, active: next } : x
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] font-bold text-[#6B5E4C]">
                              Başlanğıc XP
                            </label>
                            <input
                              type="number"
                              value={lvl.minXp}
                              onChange={(e) =>
                                setXpConfig((p) => ({
                                  ...p,
                                  levels: p.levels.map((x) =>
                                    x.id === lvl.id
                                      ? { ...x, minXp: Number(e.target.value) || 0 }
                                      : x
                                  ),
                                }))
                              }
                              className="mt-0.5 w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-[#262019]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-[#6B5E4C]">
                              Hədəf XP
                            </label>
                            <input
                              type="number"
                              value={lvl.targetXp}
                              onChange={(e) =>
                                setXpConfig((p) => ({
                                  ...p,
                                  levels: p.levels.map((x) =>
                                    x.id === lvl.id
                                      ? { ...x, targetXp: Number(e.target.value) || 0 }
                                      : x
                                  ),
                                }))
                              }
                              className="mt-0.5 w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-[#9A6324]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AdminCard>

                {/* Achievements Config */}
                <AdminCard className="xl:col-span-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-[#9A6324]" />
                      <h3 className="text-base font-extrabold text-[#262019]">
                        Nailiyyətlər ({xpConfig.achievements.length})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setXpConfig((p) => ({
                          ...p,
                          achievements: [
                            ...p.achievements,
                            {
                              id: `ach-${Date.now()}`,
                              title: "Yeni Nailiyyət",
                              description: "Nailiyyətin qazanılma şərti...",
                              requiredXp: 1500,
                              bonusXp: 250,
                              badgeColor: "bronze",
                              icon: "trophy",
                              active: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-[#B87D3B] bg-[#FAF6EE] px-3 py-1.5 text-xs font-extrabold text-[#87541B] hover:bg-[#B87D3B] hover:text-white transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Nailiyyət əlavə et
                    </button>
                  </div>

                  <div className="space-y-3">
                    {xpConfig.achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className={cn(
                          "rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-3.5 space-y-2.5 transition",
                          !ach.active && "opacity-60"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <AchievementBadge
                            icon={ach.icon || "trophy"}
                            badgeColor={ach.badgeColor || "bronze"}
                            title={ach.title}
                            description={ach.description}
                            requiredXp={ach.requiredXp}
                            size="sm"
                          />
                          <input
                            value={ach.title}
                            onChange={(e) =>
                              setXpConfig((p) => ({
                                ...p,
                                achievements: p.achievements.map((x) =>
                                  x.id === ach.id ? { ...x, title: e.target.value } : x
                                ),
                              }))
                            }
                            className="flex-1 rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-3 py-1.5 text-xs font-extrabold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                          <ActiveToggle
                            active={ach.active}
                            onChange={(next) =>
                              setXpConfig((p) => ({
                                ...p,
                                achievements: p.achievements.map((x) =>
                                  x.id === ach.id ? { ...x, active: next } : x
                                ),
                              }))
                            }
                          />
                        </div>
                        <input
                          value={ach.description}
                          onChange={(e) =>
                            setXpConfig((p) => ({
                              ...p,
                              achievements: p.achievements.map((x) =>
                                x.id === ach.id
                                  ? { ...x, description: e.target.value }
                                  : x
                              ),
                            }))
                          }
                          placeholder="Şərt / təsvir..."
                          className="w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-2.5 py-1.5 text-xs font-semibold text-[#5C5040]"
                        />
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] font-bold text-[#6B5E4C]">
                              Tələb olunan XP
                            </label>
                            <input
                              type="number"
                              value={ach.requiredXp}
                              onChange={(e) =>
                                setXpConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((x) =>
                                    x.id === ach.id
                                      ? { ...x, requiredXp: Number(e.target.value) || 0 }
                                      : x
                                  ),
                                }))
                              }
                              className="mt-0.5 w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-[#262019]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-[#6B5E4C]">
                              Mükafat XP (+)
                            </label>
                            <input
                              type="number"
                              value={ach.bonusXp}
                              onChange={(e) =>
                                setXpConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((x) =>
                                    x.id === ach.id
                                      ? { ...x, bonusXp: Number(e.target.value) || 0 }
                                      : x
                                  ),
                                }))
                              }
                              className="mt-0.5 w-full rounded-lg border border-[#DFD2BC] bg-[#F6F1E6] px-2.5 py-1.5 font-mono-tech text-xs font-extrabold text-emerald-700"
                            />
                          </div>
                        </div>

                        {/* Icon & Color Picker for this Achievement */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-[#E5DCCB]">
                          <div>
                            <label className="block text-[10px] font-bold text-[#6B5E4C] mb-1">
                              İkon seçimi
                            </label>
                            <div className="flex flex-wrap items-center gap-1">
                              {ACHIEVEMENT_ICON_OPTIONS.map(({ key, label, Icon }) => {
                                const selected = (ach.icon || "trophy") === key
                                return (
                                  <button
                                    key={key}
                                    type="button"
                                    title={label}
                                    onClick={() =>
                                      setXpConfig((p) => ({
                                        ...p,
                                        achievements: p.achievements.map((x) =>
                                          x.id === ach.id ? { ...x, icon: key } : x
                                        ),
                                      }))
                                    }
                                    className={cn(
                                      "inline-flex h-7 w-7 items-center justify-center rounded-lg border transition cursor-pointer",
                                      selected
                                        ? "border-[#9A6324] bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                        : "border-[#DFD2BC] bg-[#F6F1E6] text-[#5C5040] hover:border-[#B87D3B] hover:text-[#262019]"
                                    )}
                                  >
                                    <Icon className="h-3.5 w-3.5" />
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-[#6B5E4C] mb-1">
                              Rəng seçimi
                            </label>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {ACHIEVEMENT_COLOR_OPTIONS.map((col) => {
                                const selected = (ach.badgeColor || "bronze") === col.key
                                return (
                                  <button
                                    key={col.key}
                                    type="button"
                                    title={col.label}
                                    onClick={() =>
                                      setXpConfig((p) => ({
                                        ...p,
                                        achievements: p.achievements.map((x) =>
                                          x.id === ach.id
                                            ? { ...x, badgeColor: col.key }
                                            : x
                                        ),
                                      }))
                                    }
                                    className={cn(
                                      "h-6 w-6 rounded-full border-2 transition cursor-pointer",
                                      col.swatch,
                                      selected
                                        ? "border-[#262019] scale-110 ring-2 ring-[#B87D3B]/40"
                                        : "border-white/80 hover:scale-105"
                                    )}
                                  />
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AdminCard>
              </div>
            </div>
          )}

          {/* Linked Course Warning Confirmation Modal */}
          {linkedWarningModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120C]/60 backdrop-blur-xs p-4"
              onClick={() => setLinkedWarningModal(null)}
            >
              <div
                className="w-full max-w-md rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-6 shadow-2xl space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 border border-amber-300">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-base font-extrabold text-[#262019]">
                      {linkedWarningModal.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed font-medium text-[#5C5040]">
                      {linkedWarningModal.message}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    Bağlı olan kurs(lar):
                  </div>
                  <ul className="mt-1 space-y-1">
                    {linkedWarningModal.courseNames.map((name, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-1.5 text-xs font-extrabold text-[#262019]"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-[#9A6324] shrink-0" />
                        <span>{name}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5DCCB]">
                  <button
                    type="button"
                    onClick={() => setLinkedWarningModal(null)}
                    className="rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] px-4 py-2 text-xs font-extrabold text-[#4A3E30] hover:text-[#262019] transition cursor-pointer"
                  >
                    Ləğv et
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const fn = linkedWarningModal.onConfirm
                      setLinkedWarningModal(null)
                      fn()
                    }}
                    className="rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                  >
                    {linkedWarningModal.confirmLabel || "Anladım, davam et"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )
    }
