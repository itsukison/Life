import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Square } from "lucide-react";

export default function VoiceRecorder({ onTranscript, isProcessing }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const recognitionRef = useRef(null);

  const startRecording = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsRecording(true);
      };
      
      recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        onTranscript(transcript.trim());
        setIsRecording(false);
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        // Fallback to manual input
        onTranscript("Voice recognition failed. Please type your event.");
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognitionRef.current = recognition;
      recognition.start();
    } else {
      // Browser doesn't support speech recognition
      alert("Voice recognition not supported in this browser. Please use the text input instead.");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  if (isTranscribing) {
    return (
      <div className="text-center py-4">
        <div className="inline-block bg-blue-500 text-white px-4 py-2 border-4 border-black animate-pulse">
          <span className="font-black">TRANSCRIBING...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center space-y-3">
      <div className="text-sm font-bold text-gray-600">TAP TO RECORD</div>
      <Button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className={`w-16 h-16 rounded-full border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all transform hover:scale-105 active:scale-95 ${
          isRecording 
            ? "bg-red-500 hover:bg-red-600 text-white animate-pulse" 
            : "bg-green-400 hover:bg-green-500 text-black"
        }`}
      >
        {isRecording ? (
          <Square className="w-8 h-8" strokeWidth={3} />
        ) : (
          <Mic className="w-8 h-8" strokeWidth={3} />
        )}
      </Button>
      <div className="text-xs font-bold text-gray-500">
        {isRecording ? "Listening... Tap to stop" : "Voice input"}
      </div>
    </div>
  );
}