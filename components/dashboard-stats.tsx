"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { db } from "@/lib/firebase"
import { collection, query, onSnapshot } from "firebase/firestore"

interface Stats {
  total: number
  submitted: number
  inProgress: number
  resolved: number
  byCategory: Record<string, number>
}

const categories = {
  road: { label: "Road & Infrastructure", color: "bg-red-500" },
  electricity: { label: "Electricity", color: "bg-yellow-500" },
  water: { label: "Water & Sanitation", color: "bg-blue-500" },
  garbage: { label: "Garbage & Waste", color: "bg-green-500" },
  safety: { label: "Public Safety", color: "bg-purple-500" },
  other: { label: "Other", color: "bg-gray-500" },
}

export function DashboardStats() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
    byCategory: {},
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, "issues"))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issues = snapshot.docs.map((doc) => doc.data())

      const newStats: Stats = {
        total: issues.length,
        submitted: issues.filter((issue) => issue.status === "submitted").length,
        inProgress: issues.filter((issue) => issue.status === "in-progress").length,
        resolved: issues.filter((issue) => issue.status === "resolved").length,
        byCategory: {},
      }

      // Count by category
      issues.forEach((issue) => {
        const category = issue.category || "other"
        newStats.byCategory[category] = (newStats.byCategory[category] || 0) + 1
      })

      setStats(newStats)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-muted rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const statCards = [
    {
      title: "Total Issues",
      value: stats.total,
      icon: TrendingUp,
      color: "text-blue-500",
    },
    {
      title: "Pending",
      value: stats.submitted,
      icon: AlertTriangle,
      color: "text-yellow-500",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      color: "text-orange-500",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle,
      color: "text-green-500",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category Breakdown */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Issues by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(categories).map(([key, category]) => {
              const count = stats.byCategory[key] || 0
              return (
                <div key={key} className="text-center">
                  <div
                    className={`w-12 h-12 ${category.color} rounded-lg mx-auto mb-2 flex items-center justify-center`}
                  >
                    <span className="text-white font-bold text-lg">{count}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{category.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.total > 0 ? Math.round((count / stats.total) * 100) : 0}%
                  </p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
