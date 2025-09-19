"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, Navigation, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Location {
  lat: number
  lng: number
  address?: string
}

interface LocationPickerProps {
  location: Location | null
  onLocationChange: (location: Location | null) => void
}

export function LocationPicker({ location, onLocationChange }: LocationPickerProps) {
  const [gettingLocation, setGettingLocation] = useState(false)
  const { toast } = useToast()

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support geolocation",
        variant: "destructive",
      })
      return
    }

    setGettingLocation(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newLocation: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }

        // Try to get address from coordinates (reverse geocoding)
        try {
          const response = await fetch(
            `https://api.opencagedata.com/geocode/v1/json?q=${newLocation.lat}+${newLocation.lng}&key=YOUR_API_KEY&limit=1`,
          )
          if (response.ok) {
            const data = await response.json()
            if (data.results && data.results.length > 0) {
              newLocation.address = data.results[0].formatted
            }
          }
        } catch (error) {
          // Fallback to coordinates only
          console.log("Could not get address, using coordinates only")
        }

        onLocationChange(newLocation)
        setGettingLocation(false)
        toast({
          title: "Location captured",
          description: "Your location has been added to the report",
        })
      },
      (error) => {
        setGettingLocation(false)
        let errorMessage = "Could not get your location. Please try again."

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please enable location permissions."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable."
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out."
            break
        }

        toast({
          title: "Location error",
          description: errorMessage,
          variant: "destructive",
        })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    )
  }

  const removeLocation = () => {
    onLocationChange(null)
    toast({
      title: "Location removed",
      description: "Location has been removed from the report",
    })
  }

  if (location) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">Location Added</p>
                <p className="text-sm text-muted-foreground">
                  {location.address || `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={removeLocation}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={getCurrentLocation}
      disabled={gettingLocation}
      className="w-full justify-start h-auto p-4 bg-transparent"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
          <Navigation className={`w-5 h-5 ${gettingLocation ? "animate-spin" : ""}`} />
        </div>
        <div className="text-left">
          <p className="font-medium">{gettingLocation ? "Getting your location..." : "Add Location"}</p>
          <p className="text-sm text-muted-foreground">
            {gettingLocation ? "Please wait..." : "Help officials locate the issue"}
          </p>
        </div>
      </div>
    </Button>
  )
}
