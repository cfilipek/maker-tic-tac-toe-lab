import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentGroup } from '@/lib/session'
import { sanitizeConfig } from '@/lib/game-config'
import { LessonFlow } from '@/components/lesson/lesson-flow'

export const metadata: Metadata = {
  title: 'Your group | Unit 4: Mod Tic Tac Toe',
}

export default async function LearnPage() {
  const group = await getCurrentGroup()
  if (!group) redirect('/')

  return (
    <LessonFlow
      band={group.band}
      groupName={group.groupName}
      members={group.members}
      joinCode={group.joinCode}
      completedSteps={group.completedSteps}
      answers={group.answers}
      config={sanitizeConfig(group.gameConfig)}
    />
  )
}
