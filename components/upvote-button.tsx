"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ThumbsUp, TrendingUp } from "lucide-react"
import { db } from "@/lib/firebase"
import { doc, runTransaction } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface UpvoteButtonProps {
  issueId: string
  upvotes: number
  upvoters: string[]
  variant?: "default" | "compact"
  className?: string
}

export function UpvoteButton({ issueId, upvotes, upvoters, variant = "default", className }: UpvoteButtonProps) {
  const [isUpvoting, setIsUpvoting] = useState(false)
  const { toast } = useToast()

  const getSessionId = () => {
    let sessionId = localStorage.getItem("civic-session-id")
    if (!sessionId) {
      sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
      localStorage.setItem("civic-session-id", sessionId)
    }
    return sessionId
  }

  const hasUpvoted = () => {
    const sessionId = getSessionId()
    return upvoters?.includes(sessionId) || false
  }

  const handleUpvote = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isUpvoting) return

    setIsUpvoting(true)
    const sessionId = getSessionId()
    const userHasUpvoted = hasUpvoted()

    try {
      const issueRef = doc(db, "issues", issueId)
      await runTransaction(db, async (transaction) => {
        const issueDoc = await transaction.get(issueRef)
        if (!issueDoc.exists()) {
          throw new Error("Issue not found")
        }

        const data = issueDoc.data()
        const currentUpvotes = data.upvotes || 0
        const currentUpvoters = data.upvoters || []

        if (userHasUpvoted) {
          // Remove upvote
          transaction.update(issueRef, {
            upvotes: Math.max(0, currentUpvotes - 1),
            upvoters: currentUpvoters.filter((id: string) => id !== sessionId),
          })

          toast({
            title: "Upvote removed",
            description: "Your support has been removed from this issue",
          })
        } else {
          // Add upvote
          transaction.update(issueRef, {
            upvotes: currentUpvotes + 1,
            upvoters: [...currentUpvoters, sessionId],
          })

          toast({
            title: "Issue upvoted!",
            description: "Thank you for supporting this issue",
          })
        }
      })
    } catch (error) {
      console.error("Error upvoting:", error)
      toast({
        title: "Upvote failed",
        description: "Please try again later",
        variant: "destructive",
      })
    } finally {
      setIsUpvoting(false)
    }
  }

  const isUpvoted = hasUpvoted()

  if (variant === "compact") {
    return (
      <Button
        variant={isUpvoted ? "default" : "outline"}
        size="sm"
        onClick={handleUpvote}
        disabled={isUpvoting}
        className={cn(
          "flex items-center gap-1 transition-all duration-200",
          isUpvoted && "bg-accent text-accent-foreground hover:bg-accent/90",
          isUpvoting && "animate-pulse",
          className,
        )}
      >
        <ThumbsUp
          className={cn(
            "w-3 h-3 transition-transform duration-200",
            isUpvoted && "scale-110",
            isUpvoting && "animate-bounce",
          )}
        />
        <span className="text-xs font-medium">{upvotes || 0}</span>
      </Button>
    )
  }

  return (
    <Button
      variant={isUpvoted ? "default" : "outline"}
      size="sm"
      onClick={handleUpvote}
      disabled={isUpvoting}
      className={cn(
        "flex items-center gap-2 transition-all duration-200 min-w-[80px]",
        isUpvoted && "bg-accent text-accent-foreground hover:bg-accent/90 shadow-md",
        isUpvoting && "animate-pulse",
        className,
      )}
    >
      <div className="flex items-center gap-1">
        {isUpvoted ? (
          <TrendingUp className={cn("w-4 h-4 transition-transform duration-200", isUpvoting && "animate-bounce")} />
        ) : (
          <ThumbsUp className={cn("w-4 h-4 transition-transform duration-200", isUpvoting && "animate-bounce")} />
        )}
        <span className="font-medium">{isUpvoting ? "..." : upvotes || 0}</span>
      </div>
      <span className="text-xs opacity-75">{isUpvoted ? "Upvoted" : "Upvote"}</span>
    </Button>
  )
}
