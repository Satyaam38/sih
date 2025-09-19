import { Navigation } from "@/components/navigation"
import { ReportForm } from "@/components/report-form"
import { IssuesFeed } from "@/components/issues-feed"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
            The complete platform to <span className="text-accent">fix your community</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Report civic issues, track progress, and work together to build a better community. No sign-up required -
            start making a difference today.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <ReportForm />
          </div>
          <div className="space-y-6">
            <IssuesFeed />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
