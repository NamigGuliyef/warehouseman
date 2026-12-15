import React, { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { CommandPalette } from "@/components/layout/CommandPalette"
import { SmoothScroll } from "@/components/motion/SmoothScroll"
import { DomTranslator } from "@/i18n/DomTranslator"
import { HomePage } from "@/pages/HomePage"
import { BlogsPage } from "@/pages/BlogsPage"
import { BlogDetailPage } from "@/pages/BlogDetailPage"
import { CalculatorsPage } from "@/pages/CalculatorsPage"
import { TestsPage } from "@/pages/TestsPage"
import { AuthorPage } from "@/pages/AuthorPage"
import { AdminPanelPage } from "@/pages/AdminPanelPage"
import { VacanciesPage } from "@/pages/VacanciesPage"
import { VacancyDetailPage } from "@/pages/VacancyDetailPage"
import { CoursesPage } from "@/pages/CoursesPage"
import { CourseDetailPage } from "@/pages/CourseDetailPage"
import { COURSES_ENABLED } from "@/lib/features"
// GİZLƏDİLİB:
// import { TextbooksPage } from "@/pages/TextbooksPage"
// import { TextbooksPageDetails } from "@/pages/TextbooksPageDetails"
import { CreateCvPage } from "@/pages/CreateCvPage"
import { CreateAdPage } from "@/pages/CreateAdPage"
import { CvDatabasePage } from "@/pages/CvDatabasePage"
import { AboutPage } from "@/pages/AboutPage"
import { ContactPage } from "@/pages/ContactPage"
import { ProfilePage } from "@/pages/ProfilePage"
import { AuthPage } from "@/pages/AuthPage"
import { ExcelTerminal } from "@/pages/ExcelTerminal"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
})

const AppLayout: React.FC = () => {
  const { pathname } = useLocation()
  const isHomePage = pathname === "/"
  const isAdminPanel = pathname.startsWith("/admin-panel")

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE5D0] text-[#262019] font-sans">
      <DomTranslator />
      {!isAdminPanel && <Navbar />}
      {!isAdminPanel && <CommandPalette />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bloqlar" element={<BlogsPage />} />
          <Route path="/bloqlar/:slug" element={<BlogDetailPage />} />
          <Route path="/hesablamalar" element={<CalculatorsPage />} />
          <Route path="/hesablama-aletleri" element={<CalculatorsPage />} />
          <Route path="/excel-terminali" element={<ExcelTerminal />} />
          <Route path="/testler" element={<TestsPage />} />
          <Route path="/cv-yarat" element={<CreateCvPage />} />
          <Route path="/elan-yarat" element={<CreateAdPage />} />
          <Route path="/cv-bazasi" element={<CvDatabasePage />} />
          <Route path="/haqqimizda" element={<AboutPage />} />
          <Route path="/elaqe" element={<ContactPage />} />
          {/* GİZLƏDİLİB:
          <Route path="/derslikler" element={<TextbooksPage />} />
          <Route path="/derslikler/:id" element={<TextbooksPageDetails />} />
          */}
          <Route path="/vakansiyalar" element={<VacanciesPage />} />
          <Route path="/vakansiyalar/:id" element={<VacancyDetailPage />} />
          {COURSES_ENABLED ? (
            <>
              <Route path="/kurslar" element={<CoursesPage />} />
              <Route path="/kurslar/:slug" element={<CourseDetailPage />} />
            </>
          ) : (
            <Route path="/kurslar/*" element={<Navigate to="/" replace />} />
          )}
          <Route path="/muellif" element={<AuthorPage />} />
          <Route path="/giris" element={<AuthPage />} />
          <Route path="/qeydiyyat" element={<AuthPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route
            path="/admin"
            element={<Navigate to="/admin-panel/dashboard" replace />}
          />
          <Route
            path="/admin-panel"
            element={<Navigate to="/admin-panel/dashboard" replace />}
          />
          <Route path="/admin-panel/:section" element={<AdminPanelPage />} />
        </Routes>
      </main>
      {!isHomePage && !isAdminPanel && <Footer />}
    </div>
  )
}

export const App: React.FC = () => {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SmoothScroll>
            <AppLayout />
          </SmoothScroll>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
