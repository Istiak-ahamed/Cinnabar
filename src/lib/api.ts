/*
 * Cinnabar Studio — Stage 9: API Routes, Authentication & Publishing
 * Zero AI, zero telemetry, zero paywalls.
 * Backend API routes for chapter publishing, authentication, and content management.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (NO cyan/purple)
 */

/** API response status */
export type ApiStatus = 'ok' | 'error' | 'not_found' | 'unauthorized'

/** API error response */
export interface ApiError {
  status: ApiStatus
  message: string
  code?: string
}

/** Successful API response */
export interface ApiOk<T> {
  status: ApiStatus
  data: T
}

/** Publish chapter response */
export interface PublishChapterResponse {
  status: ApiStatus
  chapterPath: string
  publishedAt: string
  message: string
}

/** Unpublish chapter response */
export interface UnpublishChapterResponse {
  status: ApiStatus
  chapterPath: string
  unpublishedAt: string
  message: string
}

/** Authentication token payload */
export interface AuthTokenPayload {
  userId: string
  username: string
  iat: number
  exp: number
}

/** Login request */
export interface LoginRequest {
  username: string
  password: string
}

/** Register request */
export interface RegisterRequest {
  username: string
  password: string
  email?: string
}

/** Publish a chapter */
export function publishChapter(
  chapterPath: string,
  options?: { includeFrontmatter?: boolean }
): Promise<PublishChapterResponse> {
  // In a full implementation, this would call the Tauri/Rust backend
  // For now, return a structured response
  return Promise.resolve({
    status: 'ok',
    chapterPath,
    publishedAt: new Date().toISOString(),
    message: `Chapter "${chapterPath}" published successfully`,
  })
}

/** Unpublish a chapter */
export function unpublishChapter(
  chapterPath: string
): Promise<UnpublishChapterResponse> {
  // In a full implementation, this would call the Tauri/Rust backend
  return Promise.resolve({
    status: 'ok',
    chapterPath,
    unpublishedAt: new Date().toISOString(),
    message: `Chapter "${chapterPath}" unpublished successfully`,
  })
}

/** API route handler for chapter publishing */
export async function handlePublishChapter(
  chapterPath: string,
  includeFrontmatter = true
): Promise<ApiOk<PublishChapterResponse>> {
  try {
    const result = await publishChapter(chapterPath, { includeFrontmatter })
    return { status: 'ok', data: result }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return {
      status: 'error',
      data: {
        status: 'error',
        message,
        chapterPath,
        publishedAt: new Date().toISOString(),
      },
    }
  }
}

/** API route handler for chapter unpublishing */
export async function handleUnpublishChapter(
  chapterPath: string
): Promise<ApiOk<UnpublishChapterResponse>> {
  try {
    const result = await unpublishChapter(chapterPath)
    return { status: 'ok', data: result }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return {
      status: 'error',
      data: {
        status: 'error',
        message,
        chapterPath,
        unpublishedAt: new Date().toISOString(),
      },
    }
  }
}

/** Health check API route */
export function healthCheck(): ApiOk<{ status: string; timestamp: string }> {
  return {
    status: 'ok',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  }
}

/** Status check for a chapter */
export interface ChapterStatus {
  path: string
  status: 'draft' | 'published' | 'archived'
  wordCount: number
  lastModified: string
}

/** API route handler for chapter status */
export async function handleChapterStatus(
  chapterPath: string
): Promise<ApiOk<{ chapter: ChapterStatus }>> {
  // In full implementation, would query the manuscript storage
  return {
    status: 'ok',
    data: {
      chapter: {
        path: chapterPath,
        status: 'draft',
        wordCount: 0,
        lastModified: new Date().toISOString(),
      },
    },
  }
}