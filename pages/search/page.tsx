import React, { useState } from "react";
import { LifeEvent } from "@/entities/LifeEvent";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, MessageSquare, Loader2 } from "lucide-react";
import SearchResults from "../components/SearchResults";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    
    // Add user query to chat history
    setChatHistory(prev => [...prev, { type: "user", content: query }]);

    try {
      // Get all events to search through
      const allEvents = await LifeEvent.list("-timestamp", 1000);
      
      // Use LLM to understand the query and find relevant events
      const searchResponse = await InvokeLLM({
        prompt: `You are helping a user search through their life events. They asked: "${query}"

Here are their recent life events:
${allEvents.slice(0, 50).map(event => 
  `- ${event.event_summary} (${event.timestamp}) - ${event.raw_text}`
).join('\n')}

Based on their query, provide:
1. A natural language response about what you found
2. The most relevant events (include the full event objects)

Be conversational and helpful. If you can't find specific events, suggest similar searches or acknowledge what you couldn't find.`,
        response_json_schema: {
          type: "object",
          properties: {
            response: { type: "string" },
            relevant_events: { 
              type: "array", 
              items: { type: "object" }
            }
          }
        }
      });

      // Add AI response to chat history
      setChatHistory(prev => [...prev, { 
        type: "ai", 
        content: searchResponse.response,
        events: searchResponse.relevant_events || []
      }]);

      setResults(searchResponse.relevant_events || []);
    } catch (error) {
      setChatHistory(prev => [...prev, { 
        type: "ai", 
        content: "Sorry, I had trouble searching your events. Please try again."
      }]);
      console.error("Search error:", error);
    }

    setIsSearching(false);
    setQuery("");
  };

  const quickQueries = [
    "When did I last see my friends?",
    "What did I do this week?", 
    "Show me all my workouts",
    "Times I felt really happy",
    "All events with food"
  ];

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-block bg-green-500 text-white px-4 py-2 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
          <h2 className="font-black text-xl tracking-wide">SEARCH YOUR LIFE</h2>
        </div>
        <p className="font-bold text-gray-600 mt-2">Ask me anything about your memories</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="When did I last go to the gym?"
            className="flex-1 border-4 border-black bg-yellow-50 font-bold"
          />
          <Button 
            type="submit" 
            disabled={isSearching || !query.trim()}
            className="bg-blue-500 hover:bg-blue-600 text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin" strokeWidth={3} />
            ) : (
              <SearchIcon className="w-5 h-5" strokeWidth={3} />
            )}
          </Button>
        </div>
        
        {/* Quick Query Buttons */}
        <div className="space-y-2">
          <div className="text-xs font-black text-gray-600">TRY ASKING:</div>
          <div className="flex flex-wrap gap-2">
            {quickQueries.map((quickQuery) => (
              <Button
                key={quickQuery}
                variant="outline"
                size="sm"
                onClick={() => setQuery(quickQuery)}
                className="border-2 border-black font-bold text-xs hover:bg-yellow-100"
              >
                {quickQuery}
              </Button>
            ))}
          </div>
        </div>
      </form>

      {/* Chat History */}
      {chatHistory.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" strokeWidth={3} />
            <h3 className="font-black">CONVERSATION</h3>
          </div>
          
          <div className="space-y-4">
            {chatHistory.map((message, index) => (
              <div key={index} className="space-y-3">
                <div className={`p-4 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform ${
                  message.type === "user" 
                    ? "bg-blue-100 rotate-1" 
                    : "bg-green-100 -rotate-1"
                }`}>
                  <div className="text-xs font-black text-gray-600 mb-2">
                    {message.type === "user" ? "YOU:" : "AI:"}
                  </div>
                  <p className="font-bold">{message.content}</p>
                </div>
                
                {message.events && message.events.length > 0 && (
                  <SearchResults events={message.events} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No results state */}
      {chatHistory.length === 0 && (
        <div className="text-center py-8">
          <div className="bg-gray-200 border-4 border-black p-6 transform rotate-1">
            <SearchIcon className="w-12 h-12 mx-auto mb-4" strokeWidth={3} />
            <h3 className="font-black text-lg mb-2">ASK ME ANYTHING</h3>
            <p className="font-bold text-gray-600">
              Search through your memories with natural language
            </p>
          </div>
        </div>
      )}
    </div>
  );
}