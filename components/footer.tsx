import Link from "next/link"
import { Github, Heart } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur-sm mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <span className="text-accent-foreground font-bold text-lg">C</span>
              </div>
              <span className="text-xl font-bold">CivicFix</span>
            </div>
            <p className="text-sm text-muted-foreground text-pretty">
              Empowering communities to report and track civic issues. Building better neighborhoods together.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <div className="space-y-2">
              <Link href="/" className="block text-sm text-muted-foreground hover:text-accent transition-colors">
                Report Issue
              </Link>
              <Link
                href="/dashboard"
                className="block text-sm text-muted-foreground hover:text-accent transition-colors"
              >
                Dashboard
              </Link>
              <Link href="#" className="block text-sm text-muted-foreground hover:text-accent transition-colors">
                About
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Community</h3>
            <div className="space-y-2">
              <a
                href="#"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
              >
                <Github className="w-4 h-4" />
                Open Source
              </a>
              <p className="text-sm text-muted-foreground">No sign-up required - anonymous reporting for everyone</p>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">© 2024 CivicFix. Built with React & Firebase.</p>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            Made with <Heart className="w-4 h-4 text-red-500" /> for communities
          </div>
        </div>
      </div>
    </footer>
  )
}
