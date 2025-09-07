import React from "react";
import { format, parseISO } from "date-fns";
import { Clock, Users, MapPin } from "lucide-react";

export default function SearchResults({ events }) {
  if (!events || events.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="text-xs font-black text-gray-600">FOUND EVENTS:</div>
      {events.map((event, index) => (
        <div 
          key={event.id || index}
          className={`bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform ${
            index % 2 === 0 ? 'rotate-1' : '-rotate-1'
          }`}
        >
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-black text-sm">{event.event_summary}</h4>
            {event.timestamp && (
              <span className="text-xs font-bold text-gray-500">
                {format(parseISO(event.timestamp), "MMM d, h:mm a")}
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
  );
}