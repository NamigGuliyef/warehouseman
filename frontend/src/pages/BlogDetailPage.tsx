import React, { useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeft,
  Clock,
  Calendar,
  Tag,
  BookOpen,
  CheckSquare,
} from "lucide-react"
import { apiClient, useBlogsQuery } from "@/services/api"

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: blogs = [] } = useBlogsQuery()

  useEffect(() => {
    if (!slug) return
    apiClient
      .get<{ views?: number }>(`/blogs/${slug}`)
      .then((res) => {
        const nextViews = res.data?.views
        if (typeof nextViews === "number") {
          queryClient.setQueryData<any[]>(["blogs"], (prev) =>
            Array.isArray(prev)
              ? prev.map((b) =>
                  b.slug === slug || b.id === slug ? { ...b, views: nextViews } : b
                )
              : prev
          )
        }
        queryClient.invalidateQueries({ queryKey: ["blogs"] })
      })
      .catch(() => {})
  }, [slug, queryClient])

  const blog = blogs.find((b) => b.slug === slug || b.id === slug)
  const related = blogs.filter((b) => b.id !== blog?.id).slice(0, 3)

  if (!blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-bold">Məqalə tapılmadı</h2>
        <button
          type="button"
          onClick={() => navigate("/bloqlar")}
          className="mt-4 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-white"
        >
          Bloqlara qayıt
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="group mb-6 inline-flex items-center gap-2 rounded-full border border-[#D8C8AC] bg-[#F6F1E6] px-4 py-2 text-xs font-extrabold text-[#4A3E30] shadow-2xs transition-all hover:border-[#B87D3B] hover:bg-[#FAF6EE] hover:text-[#9A6324] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#9A6324] transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span>Geri qayıt</span>
      </button>

      <article className="overflow-hidden rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Hero Image */}
        <div className="relative h-80 sm:h-[420px] lg:h-[500px] w-full overflow-hidden bg-[#131C2B]">
          {blog.image && (
            <>
              <img
                src={blog.image}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
              />
              <img
                src={blog.image}
                alt={blog.title}
                className="relative z-10 h-full w-full object-contain"
              />
            </>
          )}
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 z-30 text-white">
            <span className="inline-block rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950">
              {blog.category}
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl lg:text-4xl">
              {blog.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <img
                  src={blog.authorAvatar}
                  alt={blog.authorName}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-amber-400"
                />
                <span className="font-semibold">{blog.authorName}</span>
              </div>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                {blog.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                {blog.readTime}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              className="article-content text-slate-700 dark:text-slate-200"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            {/* Tags */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6 dark:border-slate-800">
              <Tag className="h-4 w-4 text-amber-500" />
              {blog.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>

          {/* Right Action Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            {/* GİZLƏDİLİB: Dərsliklər kartı */}
            {false && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
              <BookOpen className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              <h3 className="mt-2 font-display text-sm font-extrabold text-slate-900 dark:text-white">
                Dərsliklərlə Biliklərini Gücləndir
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Anbar idarəetməsi, Excel, SƏTƏM və ilkin tibbi yardım
                modullarını addım-addım öyrən.
              </p>
              <Link
                to="/derslikler"
                className="mt-3 inline-block w-full rounded-xl bg-amber-500 py-2 text-center text-xs font-bold text-white hover:bg-amber-600 transition"
              >
                Dərsliklərə Başla
              </Link>
            </div>
            )}

            <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-5 dark:border-purple-500/30 dark:bg-purple-500/10">
              <CheckSquare className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              <h3 className="mt-2 font-display text-sm font-extrabold text-slate-900 dark:text-white">
                Biliyini Yoxla & Sertifikat Qazan
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Anbar və logistika üzrə interaktiv testləri cavablandır, XP
                qazan və sertifikat əldə et.
              </p>
              <Link
                to="/testler"
                className="mt-3 inline-block w-full rounded-xl bg-purple-600 py-2 text-center text-xs font-bold text-white hover:bg-purple-700 transition"
              >
                Testlərə Başla
              </Link>
            </div>

            {/* Related Posts */}
            <div className="rounded-2xl border border-[#D8C8AC] p-4 dark:border-slate-800">
              <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Digər Tövsiyə Olunan Məqalələr
              </h4>
              <div className="mt-3 space-y-3">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/bloqlar/${r.slug}`}
                    className="flex items-center gap-3 group"
                  >
                    <img
                      src={r.image}
                      alt={r.title}
                      className="h-12 w-16 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-xs font-bold text-slate-800 group-hover:text-amber-600 dark:text-slate-200">
                        {r.title}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {r.readTime}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
