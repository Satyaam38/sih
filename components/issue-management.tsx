"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { MapPin, Clock, Search, Filter } from "lucide-react"
import { db } from "@/lib/firebase"
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore"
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

const statusOptions = [
  { value: "submitted", label: "Submitted" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
]

export function IssueManagement() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [filteredIssues, setFilteredIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set())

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
    let filtered = issues

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (issue) =>
          issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((issue) => issue.status === statusFilter)
    }

    // Filter by category
    if (categoryFilter !== "all") {
      filtered = filtered.filter((issue) => issue.category === categoryFilter)
    }

    setFilteredIssues(filtered)
  }, [issues, searchTerm, statusFilter, categoryFilter])

  const updateIssueStatus = async (issueId: string, newStatus: string) => {
    if (updatingIds.has(issueId)) return

    setUpdatingIds((prev) => new Set(prev).add(issueId))

    try {
      const issueRef = doc(db, "issues", issueId)
      await updateDoc(issueRef, {
        status: newStatus,
        updatedAt: new Date(),
      })
    } catch (error) {
      console.error("Error updating issue status:", error)
    } finally {
      setUpdatingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(issueId)
        return newSet
      })
    }
  }

  if (loading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Issue Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse border border-border rounded-lg p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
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
        <CardTitle className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Issue Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-input border-border">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {statusOptions.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="bg-input border-border">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {Object.entries(categories).map(([key, category]) => (
                <SelectItem key={key} value={key}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="text-sm text-muted-foreground flex items-center">
            Showing {filteredIssues.length} of {issues.length} issues
          </div>
        </div>

        {/* Issues List */}
        <div className="space-y-4 max-h-[800px] overflow-y-auto">
          {filteredIssues.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              {issues.length === 0 ? "No issues reported yet." : "No issues match your filters."}
            </p>
          ) : (
            filteredIssues.map((issue) => (
              <div key={issue.id} className="border border-border rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground mb-2">{issue.title}</h3>
                    <p className="text-muted-foreground mb-3">{issue.description}</p>

                    <div className="flex items-center gap-2 flex-wrap mb-3">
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
                          {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}
                        </Badge>
                      )}

                      <UpvoteButton
                        issueId={issue.id}
                        upvotes={issue.upvotes || 0}
                        upvoters={issue.upvoters || []}
                        variant="compact"
                      />

                      <Badge variant="outline" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {issue.createdAt
                          ? formatDistanceToNow(issue.createdAt.toDate(), { addSuffix: true })
                          : "Just now"}
                      </Badge>
                    </div>
                  </div>

                  {issue.imageUrl && (
                    <img
                      src={issue.imageUrl || "/placeholder.svg"}
                      alt="Issue"
                      className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                  )}
                </div>

                {/* Status Update Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-border">
                  <span className="text-sm font-medium text-muted-foreground mr-2">Update Status:</span>
                  {statusOptions.map((status) => (
                    <Button
                      key={status.value}
                      variant={issue.status === status.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateIssueStatus(issue.id, status.value)}
                      disabled={updatingIds.has(issue.id) || issue.status === status.value}
                      className="text-xs"
                    >
                      {status.label}
                    </Button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
