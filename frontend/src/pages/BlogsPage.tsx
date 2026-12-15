import React, { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Clock,
  Eye,
} from "lucide-react"
import { useBlogsQuery } from "@/services/api"
import { cn } from "@/lib/utils"

export const BlogsPage: React.FC = () => {
  const navigate = useNavigate()
  const { data: blogs = [] } = useBlogsQuery()
  const [selectedCategory, setSelectedCategory] = useState<string>("Hamısı")
  const [searchQuery, setSearchQuery] = useState("")

  const availableCategories = useMemo<string[]>(() => {
    const cats = Array.from(
      new Set(blogs.map((b) => (b.category || "").trim()).filter(Boolean))
    )
    return ["Hamısı", ...cats]
  }, [blogs])

  const filtered = blogs.filter((b) => {
    const matchesCat =
      selectedCategory === "Hamısı" || b.category === selectedCategory
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCat && matchesSearch
  })

  return (
    <div className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5DCCB] pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#262019]">
            Faydalı Bloqlar və Məqalələr
          </h1>
          <p className="mt-1 text-sm text-[#6E604F]">
            Anbar idarəedilməsi, WMS, təchizat zənciri və ehtiyatların
            planlaşdırılması üzrə praktik məqalələr.
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {availableCategories.map((cat) => {
            const isSelected = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-xs font-bold transition-colors duration-200 cursor-pointer",
                  isSelected
                    ? "text-white"
                    : "bg-[#F2EAD9] text-[#4A3E31] border border-[#DFD5C2] hover:bg-[#EFE6D3]"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="blogsCategoryPill"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_4px_14px_rgba(184,125,59,0.28)]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#847461]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Məqalə və ya açar söz axtar..."
            className="w-full rounded-xl border border-[#DFD5C2] bg-[#F2EAD9] py-2 pl-9 pr-3 text-xs text-[#262019] placeholder:text-[#847461] focus:border-[#B87D3B] focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((blog, idx) => (
              <motion.article
                key={blog.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.03, 0.2) }}
                onClick={() => navigate(`/bloqlar/${blog.slug}`)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#D6C5A7] bg-[#F2EAD9] text-[#262019] shadow-[0_14px_35px_rgba(92,70,42,0.08)] transition hover:-translate-y-1.5 hover:border-[#C5924C] hover:shadow-[0_22px_50px_rgba(154,99,36,0.16)]"
              >
              <div className="relative h-48 w-full overflow-hidden bg-[#F4EFE5]">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#262019]/50 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3 py-1 text-xs font-extrabold text-white shadow">
                  {blog.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition">
                    {blog.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6E604F]">
                    {blog.excerpt}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-[#EFE8DA] pt-3">
                  <div className="flex items-center justify-between text-[11px] text-[#847461]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                      {blog.readTime} • {blog.date}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={blog.authorAvatar}
                        alt={blog.authorName}
                        className="h-6 w-6 rounded-full object-cover shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#4A3E31] truncate">
                        {blog.authorName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#7A6B56]">
                        <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                        {blog.views}
                      </span>
                      <span className="rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_4px_14px_rgba(184,125,59,0.28)]">
                        Ətraflı oxu
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
