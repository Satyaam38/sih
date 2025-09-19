"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Clock, Eye, Filter, TrendingUp } from "lucide-react"
import { db } from "@/lib/firebase"
import { collection, query, orderBy, onSnapshot } from "firebase/firestore"
import { formatDistanceToNow } from "date-fns"
import { UpvoteButton } from "./upvote-button"

interface Issue {
  id: string
  title: string
  description: string
  category: string
  imageUrl?: string
  location?: { lat: number; lng: number }
  status: string
  upvotes: number
  upvoters: string[]
  createdAt: any
  anonymous: boolean
}

const categories = {
  road: { label: "Road & Infrastructure", color: "bg-red-500" },
  electricity: { label: "Electricity", color: "bg-yellow-500" },
  water: { label: "Water & Sanitation", color: "bg-blue-500" },
  garbage: { label: "Garbage & Waste", color: "bg-green-500" },
  safety: { label: "Public Safety", color: "bg-purple-500" },
  other: { label: "Other", color: "bg-gray-500" },
}

const statusColors = {
  submitted: "bg-blue-500",
  "in-progress": "bg-yellow-500",
  resolved: "bg-green-500",
  rejected: "bg-red-500",
}

const sortOptions = [
  { value: "recent", label: "Most Recent" },
  { value: "popular", label: "Most Popular" },
  { value: "status", label: "By Status" },
]

export function IssuesFeed() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [filteredIssues, setFilteredIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("recent")
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    const q = query(collection(db, "issues"), orderBy("createdAt", "desc"))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issuesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Issue[]
      setIssues(issuesData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    let filtered = [...issues]

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((issue) => issue.status === filterStatus)
    }

    // Sort issues
    switch (sortBy) {
      case "popular":
        filtered.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0))
        break
      case "status":
        filtered.sort((a, b) => {
          const statusOrder = { submitted: 0, "in-progress": 1, resolved: 2, rejected: 3 }
          return (
            (statusOrder[a.status as keyof typeof statusOrder] || 0) -
            (statusOrder[b.status as keyof typeof statusOrder] || 0)
          )
        })
        break
      case "recent":
      default:
        filtered.sort((a, b) => {
          if (!a.createdAt || !b.createdAt) return 0
          return b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()
        })
        break
    }

    setFilteredIssues(filtered)
  }, [issues, sortBy, filterStatus])

  if (loading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Recent Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse border border-border rounded-lg p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Community Reports
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            {filteredIssues.length} issues
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters and Sort */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="bg-input border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="bg-input border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4 max-h-[600px] overflow-y-auto">
          {filteredIssues.length === 0 ? (
            <div className="text-center py-12">
              <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {issues.length === 0
                  ? "No issues reported yet. Be the first to report an issue!"
                  : "No issues match your current filters."}
              </p>
            </div>
          ) : (
            filteredIssues.map((issue) => (
              <div
                key={issue.id}
                className="border border-border rounded-lg p-4 space-y-3 hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground line-clamp-2 mb-1">{issue.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{issue.description}</p>
                  </div>
                  {issue.imageUrl && (
                    <img
                      src={issue.imageUrl || "/placeholder.svg"}
                      alt="Issue"
                      className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs">
                    <div
                      className={`w-2 h-2 rounded-full ${categories[issue.category as keyof typeof categories]?.color || "bg-gray-500"} mr-1`}
                    />
                    {categories[issue.category as keyof typeof categories]?.label || "Other"}
                  </Badge>

                  <Badge
                    variant="outline"
                    className={`text-xs ${statusColors[issue.status as keyof typeof statusColors] || "bg-gray-500"} text-white border-0`}
                  >
                    {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
                  </Badge>

                  {issue.location && (
                    <Badge variant="outline" className="text-xs">
                      <MapPin className="w-3 h-3 mr-1" />
                      Location
                    </Badge>
                  )}

                  {(issue.upvotes || 0) > 0 && (
                    <Badge variant="outline" className="text-xs bg-accent/10 text-accent border-accent/20">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {issue.createdAt ? formatDistanceToNow(issue.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                  </div>

                  <UpvoteButton
                    issueId={issue.id}
                    upvotes={issue.upvotes || 0}
                    upvoters={issue.upvoters || []}
                    variant="compact"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
