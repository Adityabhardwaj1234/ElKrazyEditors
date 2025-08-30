import React, { useState, useEffect } from "react";
import { ref, onValue, push, update, remove, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { RoleGuard, MemberPlus, AdminOnly } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Calendar,
  MapPin,
  Users,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  dateTime: string;
  maxAttendees?: number;
  organizerId: string;
  organizerName: string;
  attendees: Record<string, { name: string; joinedAt: string }>;
  createdAt: string;
  updatedAt?: string;
}

const Events: React.FC = () => {
  const { user, canManageContent, isMember, isAdmin, isDeveloper } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    dateTime: "",
    maxAttendees: "",
  });

  // Check if user can create events (member+)
  const canCreateEvents = isMember || isAdmin || isDeveloper;

  // Load events from Firebase
  useEffect(() => {
    const eventsRef = ref(db, "events");
    const unsubscribe = onValue(
      eventsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const eventsArray = Object.keys(data).map((key) => ({
            id: key,
            attendees: {},
            ...data[key],
          }));
          // Sort by event date (upcoming first)
          setEvents(
            eventsArray.sort(
              (a, b) =>
                new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
            ),
          );
        } else {
          setEvents([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error loading events:", error);
        setEvents([]);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      location: "",
      dateTime: "",
      maxAttendees: "",
    });
    setShowCreateForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.dateTime ||
      !user
    )
      return;

    try {
      const eventsRef = ref(db, "events");
      const newEventRef = push(eventsRef);

      await set(newEventRef, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim() || "TBD",
        dateTime: formData.dateTime,
        maxAttendees: formData.maxAttendees
          ? parseInt(formData.maxAttendees)
          : null,
        organizerId: user.uid,
        organizerName: user.displayName || user.email || "Unknown",
        attendees: {},
        createdAt: new Date().toISOString(),
      });

      resetForm();
    } catch (error) {
      console.error("Error creating event:", error);
    }
  };

  const handleEdit = (event: Event) => {
    setFormData({
      title: event.title,
      description: event.description,
      location: event.location,
      dateTime: event.dateTime,
      maxAttendees: event.maxAttendees?.toString() || "",
    });
    setEditingId(event.id);
    setShowCreateForm(false);
  };

  const handleUpdate = async () => {
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.dateTime ||
      !editingId ||
      !user
    )
      return;

    try {
      const eventRef = ref(db, `events/${editingId}`);
      await update(eventRef, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim() || "TBD",
        dateTime: formData.dateTime,
        maxAttendees: formData.maxAttendees
          ? parseInt(formData.maxAttendees)
          : null,
        updatedAt: new Date().toISOString(),
      });

      resetForm();
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;

    try {
      const eventRef = ref(db, `events/${id}`);
      await remove(eventRef);
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const canEditEvent = (event: Event) => {
    if (!user) return false;
    return event.organizerId === user.uid || canManageContent;
  };

  const handleJoinEvent = async (eventId: string, event: Event) => {
    if (!user) return;

    try {
      const attendees = event.attendees || {};
      const attendeeCount = Object.keys(attendees).length;

      // Check if already joined
      if (attendees[user.uid]) {
        // Leave event
        const eventRef = ref(db, `events/${eventId}/attendees/${user.uid}`);
        await remove(eventRef);
      } else {
        // Check max attendees
        if (event.maxAttendees && attendeeCount >= event.maxAttendees) {
          alert("This event is full!");
          return;
        }

        // Join event
        const eventRef = ref(db, `events/${eventId}/attendees/${user.uid}`);
        await set(eventRef, {
          name: user.displayName || user.email || "Unknown",
          joinedAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error joining/leaving event:", error);
    }
  };

  const isEventPast = (dateTime: string) => {
    return new Date(dateTime) < new Date();
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const getEventStatus = (event: Event) => {
    const isPast = isEventPast(event.dateTime);
    const attendeeCount = Object.keys(event.attendees || {}).length;
    const isFull = event.maxAttendees && attendeeCount >= event.maxAttendees;

    if (isPast)
      return {
        text: "Past",
        color: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      };
    if (isFull)
      return {
        text: "Full",
        color: "bg-red-500/20 text-red-400 border-red-500/30",
      };
    return {
      text: "Open",
      color: "bg-green-500/20 text-green-400 border-green-500/30",
    };
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="animate-pulse">
              <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
              <p className="text-prismatic-cyan">Loading events...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-prismatic mb-2">
                Team Events
              </h1>
              <p className="text-white/70">
                Discover and join upcoming team activities and meetings
              </p>
            </div>
            {canCreateEvents && (
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateForm(true);
                }}
                className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
              >
                <Plus size={16} className="mr-2" />
                Create Event
              </Button>
            )}
          </div>
        </div>

        {/* Create/Edit Form */}
        {(showCreateForm || editingId) && (
          <MemberPlus>
            <Card className="glass border border-white/10 p-6">
              <h3 className="text-xl font-semibold mb-4 text-white">
                {editingId ? "Edit Event" : "Create New Event"}
              </h3>
              <div className="space-y-4">
                <Input
                  placeholder="Event title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50"
                />
                <Textarea
                  placeholder="Event description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50 min-h-[100px]"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Location"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="glass border-white/20 text-white placeholder:text-white/50"
                  />
                  <Input
                    type="number"
                    placeholder="Max attendees (optional)"
                    value={formData.maxAttendees}
                    onChange={(e) =>
                      setFormData({ ...formData, maxAttendees: e.target.value })
                    }
                    className="glass border-white/20 text-white placeholder:text-white/50"
                  />
                </div>
                <Input
                  type="datetime-local"
                  value={formData.dateTime}
                  onChange={(e) =>
                    setFormData({ ...formData, dateTime: e.target.value })
                  }
                  className="glass border-white/20 text-white"
                />
                <div className="flex space-x-3">
                  <Button
                    onClick={editingId ? handleUpdate : handleCreate}
                    disabled={
                      !formData.title.trim() ||
                      !formData.description.trim() ||
                      !formData.dateTime
                    }
                    className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                  >
                    <Save size={16} className="mr-2" />
                    {editingId ? "Update" : "Create"}
                  </Button>
                  <Button
                    onClick={resetForm}
                    variant="ghost"
                    className="glass hover:glass-medium border-0 text-white hover:scale-105 transition-all duration-300"
                  >
                    <X size={16} className="mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </MemberPlus>
        )}

        {/* Events List */}
        <div className="space-y-4">
          {events.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No events scheduled
              </h3>
              <p className="text-white/70">
                {canCreateEvents
                  ? "Be the first to organize a team event!"
                  : "Events will appear here once team members create them."}
              </p>
            </div>
          ) : (
            events.map((event) => {
              const dateTime = formatDateTime(event.dateTime);
              const status = getEventStatus(event);
              const attendeeCount = Object.keys(event.attendees || {}).length;
              const isUserAttending = user && event.attendees?.[user.uid];
              const canJoin = !isEventPast(event.dateTime);

              return (
                <Card
                  key={event.id}
                  className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300"
                >
                  <div className="space-y-4">
                    {/* Event Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold text-white">
                            {event.title}
                          </h3>
                          <Badge className={cn("border", status.color)}>
                            {status.text}
                          </Badge>
                          {isUserAttending && (
                            <Badge className="bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30">
                              Attending
                            </Badge>
                          )}
                        </div>
                        <p className="text-white/80 mb-4">
                          {event.description}
                        </p>
                      </div>
                      {canEditEvent(event) && (
                        <div className="flex space-x-2 ml-4">
                          <Button
                            onClick={() => handleEdit(event)}
                            size="sm"
                            variant="ghost"
                            className="glass hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button
                            onClick={() => handleDelete(event.id)}
                            size="sm"
                            variant="ghost"
                            className="glass-emergency hover:glass-emergency border-0 text-white hover:scale-105 transition-all duration-300"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Event Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center space-x-2 text-white/70">
                        <Calendar size={16} />
                        <span>{dateTime.date}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-white/70">
                        <Clock size={16} />
                        <span>{dateTime.time}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-white/70">
                        <MapPin size={16} />
                        <span>{event.location}</span>
                      </div>
                    </div>

                    {/* Event Stats & Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <div className="flex items-center space-x-4 text-sm text-white/70">
                        <div className="flex items-center space-x-2">
                          <Users size={16} />
                          <span>
                            {attendeeCount} attending
                            {event.maxAttendees && ` / ${event.maxAttendees}`}
                          </span>
                        </div>
                        <span>Organized by {event.organizerName}</span>
                      </div>

                      {user && canJoin && (
                        <Button
                          onClick={() => handleJoinEvent(event.id, event)}
                          className={cn(
                            "border-0 hover:scale-105 transition-all duration-300",
                            isUserAttending
                              ? "glass-emergency hover:glass-emergency text-white"
                              : "glass-aqua hover:glass-aqua text-white",
                          )}
                        >
                          {isUserAttending ? "Leave Event" : "Join Event"}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Events;
