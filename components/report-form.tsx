"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Camera, Upload, AlertCircle } from "lucide-react"
import { db, storage, serverTimestamp } from "@/lib/firebase"
import { collection, addDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { useToast } from "@/hooks/use-toast"
import { ImagePreview } from "./image-preview"
import { LocationPicker } from "./location-picker"

const categories = [
  { value: "road", label: "Road & Infrastructure", color: "bg-red-500" },
  { value: "electricity", label: "Electricity", color: "bg-yellow-500" },
  { value: "water", label: "Water & Sanitation", color: "bg-blue-500" },
  { value: "garbage", label: "Garbage & Waste", color: "bg-green-500" },
  { value: "safety", label: "Public Safety", color: "bg-purple-500" },
  { value: "other", label: "Other", color: "bg-gray-500" },
]

interface Location {
  lat: number
  lng: number
  address?: string
}

export function ReportForm() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [location, setLocation] = useState<Location | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 10MB",
          variant: "destructive",
        })
        return
      }

      // Validate file type
      if (!selectedFile.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file",
          variant: "destructive",
        })
        return
      }

      setFile(selectedFile)
    }
  }

  const removeFile = () => {
    setFile(null)
    // Reset file input
    const fileInput = document.getElementById("file-input") as HTMLInputElement
    if (fileInput) {
      fileInput.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !category) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      let imageUrl = null
      if (file) {
        // Create a unique filename
        const timestamp = Date.now()
        const fileExtension = file.name.split(".").pop()
        const fileName = `${timestamp}_${Math.random().toString(36).substring(2)}.${fileExtension}`

        const storageRef = ref(storage, `issues/${fileName}`)
        const uploadResult = await uploadBytes(storageRef, file)
        imageUrl = await getDownloadURL(uploadResult.ref)
      }

      await addDoc(collection(db, "issues"), {
        title: title.trim() || "Untitled Issue",
        description: description.trim(),
        category,
        imageUrl,
        location,
        status: "submitted",
        upvotes: 0,
        upvoters: [],
        createdAt: serverTimestamp(),
        anonymous: true, // Since no auth required
      })

      // Reset form
      setTitle("")
      setDescription("")
      setCategory("")
      setFile(null)
      setLocation(null)

      // Reset file input
      const fileInput = document.getElementById("file-input") as HTMLInputElement
      if (fileInput) {
        fileInput.value = ""
      }

      toast({
        title: "Issue reported successfully!",
        description: "Thank you for helping improve our community",
      })
    } catch (error) {
      console.error("Error submitting report:", error)
      toast({
        title: "Submission failed",
        description: "Please try again later",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const selectedCategory = categories.find((cat) => cat.value === category)

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Report an Issue</CardTitle>
        <CardDescription>Help improve your community by reporting problems that need attention</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title (Optional)</Label>
            <Input
              id="title"
              placeholder="Brief title for the issue"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-input border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                      {cat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedCategory && (
              <Badge variant="secondary" className="w-fit">
                <div className={`w-2 h-2 rounded-full ${selectedCategory.color} mr-2`} />
                {selectedCategory.label}
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-input border-border min-h-[120px]"
              required
            />
          </div>

          {/* Image Upload Section */}
          <div className="space-y-3">
            <Label>Photo (Optional)</Label>
            {file ? (
              <ImagePreview file={file} onRemove={removeFile} />
            ) : (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm font-medium text-foreground mb-2">Add a photo to help illustrate the issue</p>
                <p className="text-xs text-muted-foreground mb-4">Supports JPG, PNG, GIF up to 10MB</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <label htmlFor="file-input" className="cursor-pointer">
                      <Camera className="w-4 h-4 mr-2" />
                      Take Photo
                    </label>
                  </Button>
                  <Button type="button" variant="outline" size="sm" asChild>
                    <label htmlFor="file-input" className="cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Image
                    </label>
                  </Button>
                </div>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Location Section */}
          <div className="space-y-3">
            <Label>Location (Optional)</Label>
            <LocationPicker location={location} onLocationChange={setLocation} />
          </div>

          {/* Privacy Notice */}
          <div className="bg-muted/50 border border-border rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground mb-1">Privacy Notice</p>
                <p className="text-muted-foreground">
                  Your report will be submitted anonymously. Location data helps officials respond more effectively but
                  is optional.
                </p>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <>
                <Upload className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
