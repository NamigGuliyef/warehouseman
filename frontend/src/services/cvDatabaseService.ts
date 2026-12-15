import type { CvFormData, CvTemplateId } from "@/pages/CvTemplates"

export interface SavedCvRecord {
  id: string
  userId?: string
  createdAt: string
  templateId: CvTemplateId
  formattedBirthDate: string
  isVip: boolean
  status?: "Aktiv" | "Moderator yoxlanışında"
  views?: number
  form: CvFormData
}

export function getSavedCvs(): SavedCvRecord[] {
  return []
}

export function saveCvToDatabase(
  record: Omit<SavedCvRecord, "id" | "createdAt">
): SavedCvRecord {
  return {
    ...record,
    id: `cv-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }
}

export function deleteCvFromDatabase(_id: string): SavedCvRecord[] {
  return []
}
