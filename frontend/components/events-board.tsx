"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, Users, IndianRupee, Store, Plus, X, Loader2 } from "lucide-react";
import { eventsApi, Event } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

export default function EventsBoard() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    dateTime: "",
    vendors: "",
    budget: "",
    guests: "",
  });

  // Fetch events on component mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchEvents();
    }
  }, [isAuthenticated]);

  const fetchEvents = async () => {
    setIsLoading(true);
    const response = await eventsApi.getEvents();
    if (response.data) {
      setEvents(response.data.events);
    } else if (response.error) {
      toast({
        title: "Error",
        description: "Failed to load events",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const addEvent = async () => {
    if (!form.name) {
      toast({
        title: "Error",
        description: "Event name is required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    const response = await eventsApi.createEvent(form);

    if (response.data) {
      setEvents([response.data.event, ...events]);
      setForm({ name: "", dateTime: "", vendors: "", budget: "", guests: "" });
      setShowForm(false);
      toast({
        title: "Success",
        description: "Event added successfully",
      });
    } else if (response.error) {
      toast({
        title: "Error",
        description: response.error,
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  };

  const deleteEvent = async (id: string) => {
    // Optimistic delete
    const originalEvents = [...events];
    setEvents(events.filter((e) => e.id !== id));

    const response = await eventsApi.deleteEvent(id);

    if (response.error) {
      // Revert on error
      setEvents(originalEvents);
      toast({
        title: "Error",
        description: "Failed to delete event",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Event deleted successfully",
      });
    }
  };

  const formFields = [
    { key: "name" as const, label: "Event Name", placeholder: "e.g. Haldi Ceremony" },
    { key: "dateTime" as const, label: "Date & Time", placeholder: "e.g. 15 Feb • 4:00 PM" },
    { key: "vendors" as const, label: "Vendors", placeholder: "e.g. Caterer, Decorator" },
    { key: "budget" as const, label: "Budget", placeholder: "e.g. ₹50,000" },
    { key: "guests" as const, label: "Approx Guests", placeholder: "e.g. 100" },
  ];

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please log in to manage your events.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
        Add your events
      </h2>
      <p className="text-muted-foreground mb-10">
        Plan and organize all your wedding ceremonies in one place
      </p>

      {isLoading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
          <p className="text-muted-foreground mt-3">Loading events...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="relative rounded-2xl p-6 bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300"
            >
              {/* Delete Button */}
              <button
                type="button"
                onClick={() => deleteEvent(event.id)}
                className="absolute top-3 right-3 text-muted-foreground hover:text-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-xl font-serif font-semibold text-primary mb-4">
                {event.name}
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3 pt-3 border-t border-border">
                  <Calendar className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date & Time</p>
                    <p className="text-sm text-foreground">{event.dateTime || "Not set"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-border">
                  <Store className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Vendors</p>
                    <p className="text-sm text-foreground">{event.vendors || "Not set"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-border">
                  <IndianRupee className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Budget</p>
                    <p className="text-sm text-foreground">{event.budget || "Not set"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-border">
                  <Users className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Approx Guests</p>
                    <p className="text-sm text-foreground">{event.guests || "Not set"}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Add Event Card */}
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl min-h-70 bg-secondary/50 border-2 border-dashed border-primary/30 text-primary hover:bg-secondary hover:border-primary/50 transition-all duration-300"
          >
            <Plus className="w-10 h-10" />
            <span className="font-medium">Add Event</span>
          </button>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-foreground/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-2xl w-full max-w-md shadow-xl border border-border">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-serif font-semibold text-foreground">
                Add New Event
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {formFields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key} className="text-foreground">
                    {field.label}
                  </Label>
                  <Input
                    id={field.key}
                    placeholder={field.placeholder}
                    value={form[field.key]}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                    disabled={isSubmitting}
                    className="bg-background border-border focus:ring-primary"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                disabled={isSubmitting}
                className="border-border text-foreground"
              >
                Cancel
              </Button>
              <Button
                onClick={addEvent}
                disabled={isSubmitting}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Event"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
