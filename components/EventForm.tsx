import React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";

export default function EventForm({ inputText, setInputText, onSubmit, isProcessing }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(inputText);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-black text-gray-800 mb-2">
          OR TYPE YOUR EVENT
        </label>
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Had coffee with Sarah at 10am, discussed the new project..."
          className="border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-yellow-50 font-bold placeholder:font-normal placeholder:text-gray-500 resize-none"
          rows={3}
        />
      </div>
      
      <Button
        type="submit"
        disabled={!inputText.trim() || isProcessing}
        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform transition-all hover:scale-105 active:scale-95 disabled:transform-none disabled:opacity-50"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" strokeWidth={3} />
            PROCESSING...
          </>
        ) : (
          <>
            <Send className="w-5 h-5 mr-2" strokeWidth={3} />
            LOG EVENT
          </>
        )}
      </Button>
    </form>
  );
}