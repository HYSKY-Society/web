'use server'

import { currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { hasCourseAccess } from '@/lib/course-access'
import { getCompletedLessonIds, markLessonComplete } from '@/lib/course-progress'
import { getCourseContent } from '@/lib/course-content'

export async function completeCourseLesson(courseSlug: string, lessonId: string) {
  const lessons = getCourseContent(courseSlug)?.lessons
  if (!lessons) throw new Error('Unknown course.')
  const user = await currentUser()
  if (!user) throw new Error('You must be signed in to save course progress.')
  if (!(await hasCourseAccess(user.id, courseSlug))) throw new Error('Course access is required.')
  // All lessons are open to paid students, so lessons can be completed in any order.
  if (!lessons.some((lesson) => lesson.id === lessonId)) throw new Error('Unknown lesson.')
  const completed = await getCompletedLessonIds(user.id, courseSlug)
  await markLessonComplete(user.id, courseSlug, lessonId)
  const completedLessonIds = [...new Set([...completed, lessonId])]
  revalidatePath(`/courses/${courseSlug}/content`)
  return { completedLessonIds }
}
