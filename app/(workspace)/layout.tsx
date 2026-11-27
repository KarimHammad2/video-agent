import { ArchiveProvider } from '@/lib/archive-context'
import { AppShell } from '@/components/archive/app-shell'

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <ArchiveProvider>
      <AppShell>{children}</AppShell>
    </ArchiveProvider>
  )
}