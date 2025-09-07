
import React, { useState, useEffect, useCallback } from "react";
import { LifeEvent } from "@/entities/LifeEvent";
import { format, parseISO, startOfDay, isSameDay } from "date-fns";
import { Calendar, Filter, Users, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Timeline() {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterText, setFilterText] = useState("");
  const [selectedActivity, setSelectedActivity] = useState("all");

  const loadEvents = async () => {
    setIsLoading(true);
    const eventList = await LifeEvent.list("-timestamp", 100);
    setEvents(eventList);
    setIsLoading(false);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const filterEvents = useCallback(() => {
    let filtered = events;

    if (filterText) {
      filtered = filtered.filter(event =>
        event.raw_text?.toLowerCase().includes(filterText.toLowerCase()) ||
        event.event_summary?.toLowerCase().includes(filterText.toLowerCase()) ||
        event.people?.some(person => person.toLowerCase().includes(filterText.toLowerCase())) ||
        event.location?.toLowerCase().includes(filterText.toLowerCase())
      );
    }

    if (selectedActivity !== "all") {
      filtered = filtered.filter(event => event.activity === selectedActivity);
    }

    setFilteredEvents(filtered);
  }, [events, filterText, selectedActivity]);

  useEffect(() => {
    filterEvents();
  }, [filterEvents]); // Dependency on the memoized filterEvents

  const groupEventsByDate = (events) => {
    const grouped = {};
    events.forEach(event => {
      if (!event.timestamp) return;
      const date = startOfDay(parseISO(event.timestamp));
      const dateKey = date.toISOString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(event);
    });
    return grouped;
  };

  const getUniqueActivities = () => {
    const activities = events.map(e => e.activity).filter(Boolean);
    return [...new Set(activities)];
  };

  const groupedEvents = groupEventsByDate(filteredEvents);
  const sortedDates = Object.keys(groupedEvents).sort((a, b) => new Date(b) - new Date(a));

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 text-center">
        <div className="bg-blue-500 text-white px-4 py-2 border-4 border-black animate-pulse">
          <span className="font-black">LOADING TIMELINE...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-block bg-purple-500 text-white px-4 py-2 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
          <h2 className="font-black text-xl tracking-wide">YOUR TIMELINE</h2>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" strokeWidth={3} />
          <span className="font-black">FILTERS</span>
        </div>
        
        <Input
          placeholder="Search events, people, places..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="border-4 border-black bg-yellow-50 font-bold"
        />
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedActivity === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedActivity("all")}
            className="border-2 border-black font-black"
          >
            ALL
          </Button>
          {getUniqueActivities().slice(0, 4).map((activity) => (
            <Button
              key={activity}
              variant={selectedActivity === activity ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedActivity(activity)}
              className="border-2 border-black font-bold text-xs"
            >
              {activity.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-8">
            <div className="bg-gray-200 border-4 border-black p-6 transform -rotate-1">
              <h3 className="font-black text-lg mb-2">NO EVENTS FOUND</h3>
              <p className="font-bold text-gray-600">Try different filters or start logging!</p>
            </div>
          </div>
        ) : (
          sortedDates.map((dateKey) => {
            const date = new Date(dateKey);
            const dayEvents = groupedEvents[dateKey];
            
            return (
              <div key={dateKey} className="relative">
                {/* Date Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-black text-white px-3 py-1 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <span className="font-black text-sm">{format(date, "MMM d, yyyy")}</span>
                  </div>
                  <div className="h-1 bg-black flex-1"></div>
                </div>
                
                {/* Events for this date */}
                <div className="space-y-3 ml-4">
                  {dayEvents.map((event, index) => (
                    <div
                      key={event.id}
                      className={`bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform ${
                        index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-black text-sm">{event.event_summary}</h3>
                        {event.timestamp && (
                          <span className="text-xs font-bold text-gray-500">
                            {format(parseISO(event.timestamp), "h:mm a")}
                          </span>
                        )}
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
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
