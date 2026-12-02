// src/features/study/schema.ts
import { z } from 'zod'

// Source of truth: SRS v1.0, FR-SES-02 — "PDF, DOCX, PPTX, PNG and JPG/JPEG".
// ⚠️ Architecture v2.8 (Endpoint 4 / Section 4.3) and the Error Responses doc still say
// "images, docx, pdf" — they haven't caught up with PPTX. Ask the backend dev to update them.
// Legacy .ppt (binary PowerPoint) is NOT supported, only .pptx.
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'image/png',
  'image/jpeg',
]

export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'pptx', 'png', 'jpg', 'jpeg']

// Value for <input accept>. Extensions are included because some systems (Windows without
// Office installed, some Linux setups) report an empty MIME type for .docx/.pptx files.
export const UPLOAD_ACCEPT = [...ALLOWED_MIME_TYPES, ...ALLOWED_EXTENSIONS.map((e) => `.${e}`)].join(',')

/** MIME type first; fall back to the extension only when the browser gave no MIME type at all. */
export function hasAllowedFileType(file: File): boolean {
  if (file.type) return ALLOWED_MIME_TYPES.includes(file.type)
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return ALLOWED_EXTENSIONS.includes(ext)
}

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024 // 50MB, per error doc's FILE_TOO_LARGE case

const fileSchema = z
  .instanceof(File)
  .refine((f) => f.size <= MAX_FILE_SIZE_BYTES, 'Each file must be under 50MB')
  .refine(hasAllowedFileType, 'Only PDF, DOCX, PPTX, or image files are supported')

export const studyUploadSchema = z.object({
  files: z.array(fileSchema).min(1, 'Please upload at least one file'),
})

export type StudyUploadValues = z.infer<typeof studyUploadSchema>