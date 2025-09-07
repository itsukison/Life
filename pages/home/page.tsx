import React, { useState } from "react";
import { LifeEvent } from "@/entities/LifeEvent";
import { InvokeLLM } from "@/integrations/Core";
import VoiceRecorder from "../components/VoiceRecorder";
import EventForm from "../components/EventForm";
import RecentEvents from "../components/RecentEvents";

export default function Home() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputText, setInputText] = useState("");
  const [recentEvents, setRecentEvents] = useState([]);

  React.useEffect(() => {
    loadRecentEvents();
  }, []);

  const loadRecentEvents = async () => {
    const events = await LifeEvent.list("-created_date", 5);
    setRecentEvents(events);
  };

  const processEvent = async (rawText) => {
    if (!rawText.trim()) return;
    
    setIsProcessing(true);
    try {
      // Get current date and time for context
      const now = new Date();
      const currentTime = now.toLocaleString();
      const currentDate = now.toISOString().split('T')[0];
      
      // Use LLM to structure the event with enhanced time detection
      const structuredData = await InvokeLLM({
        prompt: `Parse this life event with special attention to time detection and duration tracking.

Current date and time: ${currentTime}
Current date (ISO): ${currentDate}

User input: "${rawText}"

IMPORTANT TIME DETECTION RULES:
1. If user says "I'm going to..." or "I will..." - this is a PLANNED event
2. If user mentions a specific time (like "at 3pm", "at 9:30am") - use that as start_time
3. If user mentions duration (like "for 2 hours", "30 minutes") - calculate end_time
4. If user says "now" with a specific time, treat that time as the start_time
5. If no specific date mentioned, assume today
6. If user says past tense ("I went", "I did") - it's completed
7. If user mentions future ("tomorrow", "next week") - calculate the correct date

Examples:
- "I'm gonna read for 2 hours now at 3pm" → start_time: today 3pm, end_time: today 5pm, status: planned
- "I just finished a 30 minute workout" → completed event with 30min duration
- "Meeting with John tomorrow at 10am for 1 hour" → tomorrow 10am-11am, planned

Parse into this structure:
- event_summary: Brief summary (max 50 chars)
- timestamp: Main event timestamp (use start_time if available, otherwise current time)
- start_time: Specific start time if mentioned (ISO format)
- end_time: Calculated end time if duration provided (ISO format)  
- people: Array of names mentioned
- activity: Category (work, social, exercise, food, travel, etc.)
- location: Where it happened
- duration: Human readable duration ("2 hours", "30 minutes")
- duration_minutes: Duration in minutes as number
- mood: Apparent mood (great/good/okay/bad/terrible)
- notes: Additional context
- is_planned: true if this is a future/planned event
- status: "completed", "in_progress", "planned", or "cancelled"

If you can't determine specific times, make reasonable inferences based on context.`,
        response_json_schema: {
          type: "object",
          properties: {
            event_summary: { type: "string" },
            timestamp: { type: "string" },
            start_time: { type: "string" },
            end_time: { type: "string" },
            people: { type: "array", items: { type: "string" } },
            activity: { type: "string" },
            location: { type: "string" },
            duration: { type: "string" },
            duration_minutes: { type: "number" },
            mood: { type: "string" },
            notes: { type: "string" },
            is_planned: { type: "boolean" },
            status: { type: "string" }
          }
        }
      });

      // Save the event
      await LifeEvent.create({
        raw_text: rawText,
        ...structuredData
      });

      setInputText("");
      await loadRecentEvents();
    } catch (error) {
      console.error("Error processing event:", error);
    }
    setIsProcessing(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="inline-block bg-red-500 text-white px-4 py-2 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
          <h2 className="font-black text-xl tracking-wide">LOG YOUR LIFE</h2>
        </div>
        <p className="font-bold text-gray-800">
          Speak or type what happened. AI detects times automatically.
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 space-y-4">
        <VoiceRecorder onTranscript={setInputText} isProcessing={isProcessing} />
        <EventForm 
          inputText={inputText}
          setInputText={setInputText}
          onSubmit={processEvent}
          isProcessing={isProcessing}
        />
      </div>

      {/* Recent Events */}
      <RecentEvents events={recentEvents} onEventsChange={loadRecentEvents} />

      {/* Enhanced Info Cards */}
      <div className="space-y-4">
        <div className="bg-yellow-400 border-4 border-black p-4 transform rotate-1">
          <h3 className="font-black text-lg mb-2">SMART TIME TRACKING</h3>
          <ul className="space-y-1 font-bold text-sm">
            <li>• "Reading for 2 hours at 3pm" → 3-5pm</li>
            <li>• "Gym session tomorrow at 9am" → Scheduled</li>
            <li>• "Just finished 30min run" → Completed</li>
            <li>• AI detects duration & timing!</li>
          </ul>
        </div>
        
        <div className="bg-blue-400 border-4 border-black p-4 transform -rotate-1">
          <h3 className="font-black text-lg mb-2">TRY SAYING</h3>
          <ul className="space-y-1 font-bold text-xs">
            <li>• "I'm going to work out for 1 hour at 6pm"</li>
            <li>• "Meeting with Sarah tomorrow at 10am"</li>
            <li>• "Just spent 2 hours coding"</li>
            <li>• "Lunch break now for 30 minutes"</li>
          </ul>
        </div>
      </div>
    </div>
  );
}