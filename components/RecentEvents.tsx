import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { Clock, Users, MapPin, Heart, Edit, Trash2, Save, X, Calendar, PlayCircle, CheckCircle, PauseCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LifeEvent } from "@/entities/LifeEvent";

const moodColors = {
  great: "bg-green-400 border-green-600",
  good: "bg-blue-400 border-blue-600", 
  okay: "bg-yellow-400 border-yellow-600",
  bad: "bg-orange-400 border-orange-600",
  terrible: "bg-red-400 border-red-600"
};

const statusColors = {
  completed: "bg-green-200 text-green-800",
  in_progress: "bg-blue-200 text-blue-800", 
  planned: "bg-purple-200 text-purple-800",
  cancelled: "bg-red-200 text-red-800"
};

const statusIcons = {
  completed: CheckCircle,
  in_progress: PlayCircle,
  planned: Calendar,
  cancelled: X
};

export default function RecentEvents({ events, onEventsChange }) {
  const [editingEvent, setEditingEvent] = useState(null);
  const [editData, setEditData] = useState({});

  const startEdit = (event) => {
    setEditingEvent(event.id);
    setEditData({
      event_summary: event.event_summary || "",
      raw_text: event.raw_text || "",
      people: event.people ? event.people.join(", ") : "",
      location: event.location || "",
      activity: event.activity || "",
      notes: event.notes || "",
      duration: event.duration || "",
      start_time: event.start_time ? format(parseISO(event.start_time), "yyyy-MM-dd'T'HH:mm") : "",
      end_time: event.end_time ? format(parseISO(event.end_time), "yyyy-MM-dd'T'HH:mm") : ""
    });
  };

  const cancelEdit = () => {
    setEditingEvent(null);
    setEditData({});
  };

  const saveEdit = async (eventId) => {
    try {
      const updateData = {
        ...editData,
        people: editData.people ? editData.people.split(",").map(p => p.trim()).filter(p => p) : [],
        start_time: editData.start_time || null,
        end_time: editData.end_time || null
      };
      await LifeEvent.update(eventId, updateData);
      setEditingEvent(null);
      setEditData({});
      if (onEventsChange) onEventsChange();
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };

  const deleteEvent = async (eventId) => {
    if (confirm("Are you sure you want to delete this event?")) {
      try {
        await LifeEvent.delete(eventId);
        if (onEventsChange) onEventsChange();
      } catch (error) {
        console.error("Error deleting event:", error);
      }
    }
  };

  const updateEventStatus = async (eventId, newStatus) => {
    try {
      await LifeEvent.update(eventId, { status: newStatus });
      if (onEventsChange) onEventsChange();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const formatTimeRange = (event) => {
    if (event.start_time && event.end_time) {
      const start = format(parseISO(event.start_time), "h:mm a");
      const end = format(parseISO(event.end_time), "h:mm a");
      const date = format(parseISO(event.start_time), "MMM d");
      return `${date}, ${start} - ${end}`;
    } else if (event.start_time) {
      return format(parseISO(event.start_time), "MMM d, h:mm a");
    } else if (event.timestamp) {
      return format(parseISO(event.timestamp), "MMM d, h:mm a");
    }
    return null;
  };

  if (events.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="bg-gray-200 border-4 border-black p-6 transform rotate-1">
          <h3 className="font-black text-lg mb-2">NO EVENTS YET</h3>
          <p className="font-bold text-gray-600">Start logging your life above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-black"></div>
        <h3 className="font-black text-lg">RECENT EVENTS</h3>
      </div>
      
      <div className="space-y-3">
        {events.map((event, index) => {
          const StatusIcon = statusIcons[event.status] || CheckCircle;
          const timeRange = formatTimeRange(event);
          
          return (
            <div 
              key={event.id}
              className={`bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform ${
                index % 2 === 0 ? 'rotate-1' : '-rotate-1'
              }`}
            >
              {editingEvent === event.id ? (
                <div className="space-y-3">
                  <Input
                    value={editData.event_summary}
                    onChange={(e) => setEditData({...editData, event_summary: e.target.value})}
                    placeholder="Event summary"
                    className="border-2 border-black font-bold"
                  />
                  <Textarea
                    value={editData.raw_text}
                    onChange={(e) => setEditData({...editData, raw_text: e.target.value})}
                    placeholder="Full description"
                    className="border-2 border-black font-bold"
                    rows={2}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="datetime-local"
                      value={editData.start_time}
                      onChange={(e) => setEditData({...editData, start_time: e.target.value})}
                      placeholder="Start time"
                      className="border-2 border-black text-xs"
                    />
                    <Input
                      type="datetime-local"
                      value={editData.end_time}
                      onChange={(e) => setEditData({...editData, end_time: e.target.value})}
                      placeholder="End time"
                      className="border-2 border-black text-xs"
                    />
                    <Input
                      value={editData.people}
                      onChange={(e) => setEditData({...editData, people: e.target.value})}
                      placeholder="People (comma separated)"
                      className="border-2 border-black text-xs"
                    />
                    <Input
                      value={editData.location}
                      onChange={(e) => setEditData({...editData, location: e.target.value})}
                      placeholder="Location"
                      className="border-2 border-black text-xs"
                    />
                    <Input
                      value={editData.activity}
                      onChange={(e) => setEditData({...editData, activity: e.target.value})}
                      placeholder="Activity"
                      className="border-2 border-black text-xs"
                    />
                    <Input
                      value={editData.duration}
                      onChange={(e) => setEditData({...editData, duration: e.target.value})}
                      placeholder="Duration"
                      className="border-2 border-black text-xs"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-2 border-black font-black"
                    >
                      <X className="w-4 h-4 mr-1" strokeWidth={3} />
                      CANCEL
                    </Button>
                    <Button
                      onClick={() => saveEdit(event.id)}
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 border-2 border-black font-black"
                    >
                      <Save className="w-4 h-4 mr-1" strokeWidth={3} />
                      SAVE
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-black text-sm">{event.event_summary}</h4>
                        {event.status && (
                          <div className={`flex items-center gap-1 px-2 py-0.5 border-2 border-black text-xs ${statusColors[event.status]}`}>
                            <StatusIcon className="w-3 h-3" strokeWidth={3} />
                            <span className="font-bold">{event.status.toUpperCase()}</span>
                          </div>
                        )}
                      </div>
                      {timeRange && (
                        <div className="text-xs font-bold text-blue-600 mb-1">
                          ⏱️ {timeRange}
                          {event.duration && ` (${event.duration})`}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1 ml-2">
                      {event.mood && (
                        <div className={`w-6 h-6 border-2 border-black ${moodColors[event.mood]} transform rotate-45`}></div>
                      )}
                      <Button
                        onClick={() => startEdit(event)}
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 p-0 hover:bg-blue-100"
                      >
                        <Edit className="w-3 h-3" strokeWidth={3} />
                      </Button>
                      <Button
                        onClick={() => deleteEvent(event.id)}
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 p-0 hover:bg-red-100"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={3} />
                      </Button>
                    </div>
                  </div>
                  
                  <p className="text-xs font-bold text-gray-600 mb-3">{event.raw_text}</p>
                  
                  <div className="flex flex-wrap gap-2 text-xs">
                    {event.people && event.people.length > 0 && (
                      <div className="flex items-center gap-1 bg-purple-200 px-2 py-1 border-2 border-black">
                        <Users className="w-3 h-3" strokeWidth={3} />
                        <span className="font-bold">{event.people.join(", ")}</span>
                      </div>
                    )}
                    
                    {event.location && (
                      <div className="flex items-center gap-1 bg-green-200 px-2 py-1 border-2 border-black">
                        <MapPin className="w-3 h-3" strokeWidth={3} />
                        <span className="font-bold">{event.location}</span>
                      </div>
                    )}
                    
                    {event.activity && (
                      <div className="bg-yellow-200 px-2 py-1 border-2 border-black">
                        <span className="font-bold">{event.activity}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick Status Change for Planned Events */}
                  {event.status === 'planned' && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        onClick={() => updateEventStatus(event.id, 'in_progress')}
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 border-2 border-black font-black text-xs"
                      >
                        START
                      </Button>
                      <Button
                        onClick={() => updateEventStatus(event.id, 'completed')}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 border-2 border-black font-black text-xs"
                      >
                        COMPLETE
                      </Button>
                    </div>
                  )}
                  
                  {event.status === 'in_progress' && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        onClick={() => updateEventStatus(event.id, 'completed')}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 border-2 border-black font-black text-xs"
                      >
                        COMPLETE
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}