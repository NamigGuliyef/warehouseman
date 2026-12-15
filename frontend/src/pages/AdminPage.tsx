import React, { useState } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import Placeholder from "@tiptap/extension-placeholder"
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  FileText,
  BookOpen,
  CheckSquare,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react"
import {
  useBlogsQuery,
  useDeleteBlogMutation,
  useDeleteQuizMutation,
  useDeleteTermMutation,
  useQuizzesQuery,
  useSaveBlogMutation,
  useSaveQuizMutation,
  useSaveTermMutation,
  useTermsQuery,
  useTriggerLiveScrapeMutation,
} from "@/services/api"
import { storageService } from "@/services/storageService"
import { BLOG_CATEGORIES } from "@/data/initialData"
import { BlogCategory, BlogPost, DictionaryTerm, QuizQuestion } from "@/types"
import { cn } from "@/lib/utils"
import { useQueryClient } from "@tanstack/react-query"

export const AdminPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: blogs = [] } = useBlogsQuery()
  const { data: terms = [] } = useTermsQuery()
  const { data: quizzes = [] } = useQuizzesQuery()

  const saveBlogMut = useSaveBlogMutation()
  const deleteBlogMut = useDeleteBlogMutation()
  const saveTermMut = useSaveTermMutation()
  const deleteTermMut = useDeleteTermMutation()
  const saveQuizMut = useSaveQuizMutation()
  const deleteQuizMut = useDeleteQuizMutation()
  const scrapeVacanciesMut = useTriggerLiveScrapeMutation()

  const [activeSection, setActiveSection] = useState<
    "blogs" | "terms" | "quizzes"
  >("blogs")
  const [notice, setNotice] = useState<string | null>(null)

  const showNotice = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 3500)
  }

  // --- BLOG FORM & TIPTAP EDITOR STATE ---
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null)
  const [blogTitle, setBlogTitle] = useState("")
  const [blogExcerpt, setBlogExcerpt] = useState("")
  const [blogCategory, setBlogCategory] = useState<
    Exclude<BlogCategory, "Hamısı">
  >("Anbar İdarəedilməsi (WMS)")
  const [blogBadge, setBlogBadge] = useState("Anbar")
  const [blogReadTime, setBlogReadTime] = useState("5 dəq oxu")
  const [blogImage, setBlogImage] = useState("/assets/design/blog-1.png")
  const [blogTags, setBlogTags] = useState("WMS, Anbar, Logistika")

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder:
          "Tiptap Redaktoru: Məqalənin tam mətnini burada yazın, başlıqlar, siyahılar və sitatlar əlavə edin...",
      }),
    ],
    content: `<p>Yeni anbar və logistika məqaləsinin mətnini daxil edin...</p>`,
  })

  const handleEditBlog = (blog: BlogPost) => {
    setEditingBlogId(blog.id)
    setBlogTitle(blog.title)
    setBlogExcerpt(blog.excerpt)
    setBlogCategory(blog.category)
    setBlogBadge(blog.badge)
    setBlogReadTime(blog.readTime)
    setBlogImage(blog.image)
    setBlogTags(blog.tags.join(", "))
    editor?.commands.setContent(blog.content)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault()
    if (!blogTitle.trim()) return

    const slug = blogTitle
      .toLowerCase()
      .replace(/[^a-z0-9əöüöğçşı\s-]/gi, "")
      .trim()
      .replace(/\s+/g, "-")

    const newPost: BlogPost = {
      id: editingBlogId || `blog-${Date.now()}`,
      slug: `${slug}-${Date.now().toString().slice(-3)}`,
      title: blogTitle.trim(),
      excerpt:
        blogExcerpt.trim() ||
        "Anbar və logistika əməliyyatları üzrə praktiki bələdçi.",
      content: editor?.getHTML() || `<p>${blogExcerpt}</p>`,
      category: blogCategory,
      badge: blogBadge || "Anbar",
      readTime: blogReadTime || "5 dəq oxu",
      date: "16 Oktyabr 2026",
      image: blogImage,
      authorName: "Namiq Quliyev",
      authorAvatar: "/assets/design/namiq-avatar.png",
      views: 1,
      tags: blogTags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }

    saveBlogMut.mutate(newPost)
    setEditingBlogId(null)
    setBlogTitle("")
    setBlogExcerpt("")
    editor?.commands.setContent("<p></p>")
    showNotice(
      editingBlogId
        ? "Məqalə uğurla yeniləndi (LocalStorage)!"
        : "Yeni məqalə Tiptap ilə yaradıldı və LocalStorage-a yazıldı!"
    )
  }

  // --- DICTIONARY TERM FORM STATE ---
  const [termCode, setTermCode] = useState("")
  const [termAz, setTermAz] = useState("")
  const [termEn, setTermEn] = useState("")
  const [termCategory, setTermCategory] =
    useState<DictionaryTerm["category"]>("Sistemlər")
  const [termShort, setTermShort] = useState("")
  const [termFormula, setTermFormula] = useState("")

  const handleSaveTerm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!termCode.trim() || !termAz.trim()) return
    const newTerm: DictionaryTerm = {
      id: `term-${Date.now()}`,
      code: termCode.trim().toUpperCase(),
      termAz: termAz.trim(),
      termEn: termEn.trim() || termAz.trim(),
      category: termCategory,
      shortDefinition: termShort.trim(),
      detailedExplanation: termShort.trim(),
      formula: termFormula.trim() || undefined,
    }
    saveTermMut.mutate(newTerm)
    setTermCode("")
    setTermAz("")
    setTermEn("")
    setTermShort("")
    setTermFormula("")
    showNotice("Yeni termin Lüğət bazasına əlavə olundu!")
  }

  // --- QUIZ QUESTION ADD STATE ---
  const [selectedQuizId, setSelectedQuizId] = useState(
    quizzes[0]?.id || "quiz-weekly"
  )
  const [qText, setQText] = useState("")
  const [optA, setOptA] = useState("")
  const [optB, setOptB] = useState("")
  const [optC, setOptC] = useState("")
  const [optD, setOptD] = useState("")
  const [correctIdx, setCorrectIdx] = useState(0)
  const [qExplanation, setQExplanation] = useState("")

  const handleAddQuestionToQuiz = (e: React.FormEvent) => {
    e.preventDefault()
    const targetQuiz = quizzes.find((q) => q.id === selectedQuizId)
    if (!targetQuiz || !qText.trim()) return

    const newQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: qText.trim(),
      options: [
        optA || "Variant A",
        optB || "Variant B",
        optC || "Variant C",
        optD || "Variant D",
      ],
      correctIndex: correctIdx,
      explanation: qExplanation || "Doğru cavab standartlara əsaslanır.",
    }

    saveQuizMut.mutate({
      ...targetQuiz,
      questions: [...targetQuiz.questions, newQuestion],
    })
    setQText("")
    setOptA("")
    setOptB("")
    setOptC("")
    setOptD("")
    setQExplanation("")
    showNotice(`Yeni sual "${targetQuiz.title}" testinə əlavə edildi!`)
  }

  const handleResetAllData = () => {
    storageService.resetAll()
    queryClient.invalidateQueries()
    showNotice("Bütün LocalStorage məlumatları ilkin vəziyyətə qaytarıldı!")
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Admin Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-slate-900 p-6 sm:p-8 text-white md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
            <ShieldCheck className="h-4 w-4" />
            <span>WAREHOUSEMAN.AZ İDARƏETMƏ PANELİ (LOCALSTORAGE)</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
            Kontent, Tiptap Bloq və Test Mühərriki
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Burada etdiyiniz bütün dəyişikliklər dərhal LocalStorage-da yadda
            saxlanılır və Ana Səhifədə əks olunur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={scrapeVacanciesMut.isPending}
            onClick={() => {
              scrapeVacanciesMut.mutate(undefined, {
                onSuccess: (res: any) => {
                  showNotice(
                    `Vakansiya bazası yeniləndi: ${res.totalCount} aktiv elan (busy.az, hellojob.az)`
                  )
                },
              })
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition"
          >
            <RotateCcw
              className={cn(
                "h-4 w-4",
                scrapeVacanciesMut.isPending && "animate-spin"
              )}
            />
            {scrapeVacanciesMut.isPending
              ? "Vakansiyalar çəkilir..."
              : "Vakansiyaları Yenilə (Scraper)"}
          </button>

          <button
            type="button"
            onClick={handleResetAllData}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-600 hover:border-rose-500 transition"
          >
            <RotateCcw className="h-4 w-4" />
            Demo Məlumatları Sıfırla
          </button>
        </div>
      </div>

      {notice && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          {
            id: "blogs" as const,
            label: `Bloq Məqalələri & Tiptap Redaktor (${blogs.length})`,
            icon: FileText,
          },
          {
            id: "terms" as const,
            label: `Lüğət Terminləri (${terms.length})`,
            icon: BookOpen,
          },
          {
            id: "quizzes" as const,
            label: `Testlər və Suallar (${quizzes.length})`,
            icon: CheckSquare,
          },
        ].map((t) => {
          const Icon = t.icon
          const active = activeSection === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSection(t.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition",
                active
                  ? "bg-amber-500 text-white shadow-sm"
                  : "border border-[#D8C8AC] bg-[#F2EAD9] text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* SECTION 1: BLOGS & TIPTAP */}
      {activeSection === "blogs" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Tiptap Form (7 cols) */}
          <form
            onSubmit={handleSaveBlog}
            className="lg:col-span-7 space-y-4 rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {editingBlogId
                  ? "Məqaləni Redaktə Et (Tiptap)"
                  : "Yeni Bloq Məqaləsi Yarat (Tiptap)"}
              </h2>
              {editingBlogId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBlogId(null)
                    setBlogTitle("")
                    setBlogExcerpt("")
                  }}
                  className="text-xs font-semibold text-rose-600"
                >
                  Ləğv et
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Məqalə Başlığı
              </label>
              <input
                type="text"
                required
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                placeholder="Məs: Anbarda 5S və Kaizen Metodologiyası"
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3.5 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Kateqoriya
                </label>
                <select
                  value={blogCategory}
                  onChange={(e) =>
                    setBlogCategory(
                      e.target.value as Exclude<BlogCategory, "Hamısı">
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  {BLOG_CATEGORIES.filter((c) => c !== "Hamısı").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Qısa Nişan (Badge)
                </label>
                <input
                  type="text"
                  value={blogBadge}
                  onChange={(e) => setBlogBadge(e.target.value)}
                  placeholder="WMS / Anbar / HSE"
                  className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Oxu Müddəti
                </label>
                <input
                  type="text"
                  value={blogReadTime}
                  onChange={(e) => setBlogReadTime(e.target.value)}
                  placeholder="5 dəq oxu"
                  className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Qısa Xülasə (Excerpt)
              </label>
              <textarea
                rows={2}
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                placeholder="Kart üzərində görünəcək 1-2 cümləlik xülasə..."
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Şəkil URL-i
              </label>
              <input
                type="url"
                value={blogImage}
                onChange={(e) => setBlogImage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            {/* TIPTAP RICH TEXT EDITOR */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Məqalə Mətni (Tiptap Rich Text Editor)
              </label>
              <div className="overflow-hidden rounded-2xl border border-[#D8C8AC] dark:border-slate-700">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1 border-b border-[#D8C8AC] bg-slate-100 p-2 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("bold") && "bg-amber-500 text-white"
                    )}
                    title="Qalın (Bold)"
                  >
                    <Bold className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("italic") && "bg-amber-500 text-white"
                    )}
                    title="Kursiv (Italic)"
                  >
                    <Italic className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleUnderline().run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("underline") && "bg-amber-500 text-white"
                    )}
                    title="Altından xətt"
                  >
                    <UnderlineIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("heading", { level: 2 }) &&
                        "bg-amber-500 text-white"
                    )}
                    title="Başlıq H2"
                  >
                    <Heading2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("heading", { level: 3 }) &&
                        "bg-amber-500 text-white"
                    )}
                    title="Alt başlıq H3"
                  >
                    <Heading3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleBulletList().run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("bulletList") && "bg-amber-500 text-white"
                    )}
                    title="Siyahı"
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleOrderedList().run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("orderedList") &&
                        "bg-amber-500 text-white"
                    )}
                    title="Nömrəli siyahı"
                  >
                    <ListOrdered className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().toggleBlockquote().run()
                    }
                    className={cn(
                      "rounded-lg p-1.5 text-slate-700 hover:bg-[#F4EDE0] dark:text-slate-200 dark:hover:bg-slate-700",
                      editor?.isActive("blockquote") &&
                        "bg-amber-500 text-white"
                    )}
                    title="Sitat bloku"
                  >
                    <Quote className="h-4 w-4" />
                  </button>
                </div>

                {/* Editor Content Area */}
                <div className="bg-[#F2EAD9] dark:bg-slate-900 text-sm">
                  <EditorContent editor={editor} />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-xs font-extrabold text-white shadow-md hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              {editingBlogId
                ? "Dəyişiklikləri Yadda Saxla"
                : "Məqaləni Dərc Et (LocalStorage)"}
            </button>
          </form>

          {/* Existing Blogs List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Mövcud Məqalələr ({blogs.length})
            </h3>
            {blogs.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={b.image}
                    alt={b.title}
                    className="h-12 w-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-amber-600">
                      {b.category}
                    </span>
                    <h4 className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {b.title}
                    </h4>
                    <span className="text-[10px] text-slate-400">{b.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditBlog(b)}
                    className="rounded-lg bg-slate-100 p-2 text-slate-700 hover:bg-amber-500 hover:text-white dark:bg-slate-800 dark:text-slate-300"
                    title="Redaktə et"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteBlogMut.mutate(b.id)
                      showNotice("Məqalə silindi!")
                    }}
                    className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white dark:bg-rose-950/40"
                    title="Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: DICTIONARY TERMS */}
      {activeSection === "terms" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveTerm}
            className="lg:col-span-5 space-y-4 rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              Yeni Lüğət Termini Əlavə Et
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Qısa Kod (Məs: RFID)
                </label>
                <input
                  type="text"
                  required
                  value={termCode}
                  onChange={(e) => setTermCode(e.target.value)}
                  placeholder="RFID"
                  className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Kateqoriya
                </label>
                <select
                  value={termCategory}
                  onChange={(e) =>
                    setTermCategory(
                      e.target.value as DictionaryTerm["category"]
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="Sistemlər">Sistemlər</option>
                  <option value="Ehtiyat İdarəetməsi">
                    Ehtiyat İdarəetməsi
                  </option>
                  <option value="Əməliyyatlar">Əməliyyatlar</option>
                  <option value="Beynəlxalq Logistika">
                    Beynəlxalq Logistika
                  </option>
                  <option value="KPI və Metrikalar">KPI və Metrikalar</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Azərbaycan dilində adı
              </label>
              <input
                type="text"
                required
                value={termAz}
                onChange={(e) => setTermAz(e.target.value)}
                placeholder="Radiotezlikli İdentifikasiya"
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                İngilis dilində açılışı
              </label>
              <input
                type="text"
                value={termEn}
                onChange={(e) => setTermEn(e.target.value)}
                placeholder="Radio Frequency Identification"
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                İzahı
              </label>
              <textarea
                rows={3}
                required
                value={termShort}
                onChange={(e) => setTermShort(e.target.value)}
                placeholder="Terminin izahı..."
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Düstur (İstəyə bağlı)
              </label>
              <input
                type="text"
                value={termFormula}
                onChange={(e) => setTermFormula(e.target.value)}
                placeholder="Məs: IRA = (Dəqiq Say / Ümumi Say) * 100"
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-white hover:bg-amber-600"
            >
              Termini Əlavə Et
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {terms.map((t) => (
              <div
                key={t.id}
                className="flex items-start justify-between rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-white">
                    {t.code}
                  </span>
                  <h4 className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    {t.termAz}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                    {t.shortDefinition}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTermMut.mutate(t.id)}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: QUIZZES & QUESTIONS */}
      {activeSection === "quizzes" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddQuestionToQuiz}
            className="lg:col-span-6 space-y-4 rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              Testə Yeni Sual Əlavə Et
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Testi Seçin
              </label>
              <select
                value={selectedQuizId}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                {quizzes.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.title} ({q.questions.length} sual)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Sualın Mətni
              </label>
              <input
                type="text"
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Sualı daxil edin..."
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                placeholder="Variant A"
                className="rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                placeholder="Variant B"
                className="rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                placeholder="Variant C"
                className="rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                required
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                placeholder="Variant D"
                className="rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Doğru Variant
              </label>
              <select
                value={correctIdx}
                onChange={(e) => setCorrectIdx(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value={0}>Variant A</option>
                <option value={1}>Variant B</option>
                <option value={2}>Variant C</option>
                <option value={3}>Variant D</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Cavabın İzahı
              </label>
              <input
                type="text"
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="Nə üçün bu cavab doğrudur?"
                className="mt-1 w-full rounded-xl border border-[#D8C8AC] bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-white hover:bg-amber-600"
            >
              Sualı Testə Əlavə Et
            </button>
          </form>

          <div className="lg:col-span-6 space-y-4">
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    {q.title}
                  </h4>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                    {q.questions.length} sual
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{q.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
