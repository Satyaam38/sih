import { Navigation } from "@/components/navigation"
import { DashboardStats } from "@/components/dashboard-stats"
import { IssueManagement } from "@/components/issue-management"
import { Footer } from "@/components/footer"

export default function DashboardPage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-balance mb-4">Community Dashboard</h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Monitor and manage civic issues in real-time. Track progress and help resolve community problems.
          </p>
        </div>

        <div className="space-y-8">
          <DashboardStats />
          <IssueManagement />
        </div>
      </main>
      <Footer />
    </>
  )
}
