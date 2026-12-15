import React from "react"
import { useNavigate } from "react-router-dom"
import { AwwwardsFooter } from "@/components/motion/AwwwardsFooter"

export const Footer: React.FC = () => {
  const navigate = useNavigate()

  const handleNavigateSection = (id: string) => {
    const routeMap: Record<string, string> = {
      "workspace-calculators": "/hesablamalar",
      "workspace-tests": "/testler",
      // GİZLƏDİLİB: "workspace-textbooks": "/derslikler",
      "workspace-vacancies": "/vakansiyalar",
      "workspace-blogs": "/bloqlar",
      "workspace-author": "/muellif",
    }
    const targetRoute = routeMap[id] || "/"
    navigate(targetRoute)
  }

  return <AwwwardsFooter onNavigateSection={handleNavigateSection} />
}
