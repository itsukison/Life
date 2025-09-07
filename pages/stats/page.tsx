
import React, { useState, useEffect, useCallback } from "react";
import { LifeEvent } from "@/entities/LifeEvent";
import { CustomMetric } from "@/entities/CustomMetric";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Users, MapPin, Calendar, Activity, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CustomMetricsManager from "../components/CustomMetricsManager";

const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];

export default function Stats() {
  const [events, setEvents] = useState([]);
  const [customMetrics, setCustomMetrics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [showCustomMetrics, setShowCustomMetrics] = useState(false);

  const calculateStats = useCallback((events) => {
    const now = new Date();
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const weekEvents = events.filter(e => e.timestamp && new Date(e.timestamp) >= thisWeek);
    const monthEvents = events.filter(e => e.timestamp && new Date(e.timestamp) >= thisMonth);

    // Activity breakdown
    const activities = {};
    events.forEach(event => {
      if (event.activity) {
        activities[event.activity] = (activities[event.activity] || 0) + 1;
      }
    });

    // People interactions
    const people = {};
    events.forEach(event => {
      if (event.people) {
        event.people.forEach(person => {
          people[person] = (people[person] || 0) + 1;
        });
      }
    });

    // Mood tracking
    const moods = {};
    events.forEach(event => {
      if (event.mood) {
        moods[event.mood] = (moods[event.mood] || 0) + 1;
      }
    });

    // Daily activity over past week
    const dailyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayEvents = events.filter(e => {
        if (!e.timestamp) return false;
        const eventDate = new Date(e.timestamp);
        return eventDate.toDateString() === date.toDateString();
      });
      dailyActivity.push({
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        events: dayEvents.length
      });
    }

    setStats({
      total: events.length,
      thisWeek: weekEvents.length,
      thisMonth: monthEvents.length,
      activities: Object.entries(activities).slice(0, 5),
      topPeople: Object.entries(people).sort((a, b) => b[1] - a[1]).slice(0, 5),
      moods: Object.entries(moods),
      dailyActivity
    });
  }, []);

  const loadEventsAndStats = useCallback(async () => {
    setIsLoading(true);
    const eventList = await LifeEvent.list("-timestamp", 1000);
    const metricsList = await CustomMetric.list();
    setEvents(eventList);
    setCustomMetrics(metricsList);
    calculateStats(eventList);
    setIsLoading(false);
  }, [calculateStats]);

  useEffect(() => {
    loadEventsAndStats();
  }, [loadEventsAndStats]);

  const calculateCustomMetricCounts = (metric) => {
    const now = new Date();
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const matchingEvents = events.filter(event => {
      const eventText = `${event.raw_text || ''} ${event.event_summary || ''} ${event.activity || ''}`.toLowerCase();
      return metric.keywords.some(keyword => eventText.includes(keyword.toLowerCase()));
    });

    const thisWeekCount = matchingEvents.filter(e => 
      e.timestamp && new Date(e.timestamp) >= thisWeek
    ).length;

    return {
      total: matchingEvents.length,
      thisWeek: thisWeekCount
    };
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 text-center">
        <div className="bg-orange-500 text-white px-4 py-2 border-4 border-black animate-pulse">
          <span className="font-black">CALCULATING STATS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-block bg-orange-500 text-white px-4 py-2 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
          <h2 className="font-black text-xl tracking-wide">LIFE STATS</h2>
        </div>
      </div>

      {/* Custom Metrics Manager */}
      <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black">CUSTOM TRACKING</h3>
          <Button
            onClick={() => setShowCustomMetrics(!showCustomMetrics)}
            size="sm"
            className="bg-purple-500 hover:bg-purple-600 border-2 border-black font-black"
          >
            <Plus className="w-4 h-4 mr-1" strokeWidth={3} />
            {showCustomMetrics ? "HIDE" : "ADD"}
          </Button>
        </div>
        
        {showCustomMetrics && (
          <CustomMetricsManager 
            metrics={customMetrics} 
            onMetricsChange={loadEventsAndStats}
          />
        )}
        
        {/* Display Custom Metrics */}
        {customMetrics.filter(m => m.is_active).map((metric) => {
          const counts = calculateCustomMetricCounts(metric);
          const colorMap = {
            red: "bg-red-400",
            blue: "bg-blue-400", 
            green: "bg-green-400",
            yellow: "bg-yellow-400",
            purple: "bg-purple-400",
            pink: "bg-pink-400",
            orange: "bg-orange-400",
            gray: "bg-gray-400", // Added gray to handle cases where color might be missing or default
            default: "bg-blue-400" // Fallback default
          };
          
          return (
            <div key={metric.id} className={`${colorMap[metric.color] || colorMap.default} border-2 border-black p-3 mb-2 transform rotate-1`}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-black text-sm">{metric.name.toUpperCase()}</div>
                  <div className="text-xs font-bold">
                    This week: {counts.thisWeek}
                    {metric.target_per_week && ` / ${metric.target_per_week}`}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-lg">{counts.total}</div>
                  <div className="text-xs font-bold">TOTAL</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-red-400 border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
          <div className="text-center">
            <div className="font-black text-2xl">{stats.total}</div>
            <div className="text-xs font-bold">TOTAL EVENTS</div>
          </div>
        </div>
        <div className="bg-blue-400 border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
          <div className="text-center">
            <div className="font-black text-2xl">{stats.thisWeek}</div>
            <div className="text-xs font-bold">THIS WEEK</div>
          </div>
        </div>
      </div>

      {/* Daily Activity Chart */}
      <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5" strokeWidth={3} />
          <h3 className="font-black">DAILY ACTIVITY</h3>
        </div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.dailyActivity}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" />
              <YAxis hide />
              <Bar dataKey="events" fill="#3B82F6" stroke="#000" strokeWidth={2} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Activities */}
      {stats.activities && stats.activities.length > 0 && (
        <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5" strokeWidth={3} />
            <h3 className="font-black">TOP ACTIVITIES</h3>
          </div>
          <div className="space-y-2">
            {stats.activities.map(([activity, count], index) => (
              <div key={activity} className="flex justify-between items-center">
                <span className="font-bold text-sm">{activity}</span>
                <div className="flex items-center gap-2">
                  <div 
                    className="h-2 bg-blue-500 border border-black"
                    style={{ width: `${(count / stats.activities[0][1]) * 60}px` }}
                  ></div>
                  <span className="font-black text-sm">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top People */}
      {stats.topPeople && stats.topPeople.length > 0 && (
        <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5" strokeWidth={3} />
            <h3 className="font-black">PEOPLE YOU SEE MOST</h3>
          </div>
          <div className="space-y-2">
            {stats.topPeople.map(([person, count]) => (
              <div key={person} className="flex justify-between items-center">
                <span className="font-bold text-sm">{person}</span>
                <div className="bg-purple-400 border-2 border-black px-2 py-1">
                  <span className="font-black text-xs">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mood Distribution */}
      {stats.moods && stats.moods.length > 0 && (
        <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" strokeWidth={3} />
            <h3 className="font-black">MOOD TRACKER</h3>
          </div>
          <div className="space-y-2">
            {stats.moods.map(([mood, count]) => (
              <div key={mood} className="flex justify-between items-center">
                <span className="font-bold text-sm capitalize">{mood}</span>
                <div className={`border-2 border-black px-2 py-1 ${
                  mood === 'great' ? 'bg-green-400' :
                  mood === 'good' ? 'bg-blue-400' :
                  mood === 'okay' ? 'bg-yellow-400' :
                  mood === 'bad' ? 'bg-orange-400' : 'bg-red-400'
                }`}>
                  <span className="font-black text-xs">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-yellow-400 border-4 border-black p-4 transform rotate-1">
        <h3 className="font-black text-lg mb-2">INSIGHTS</h3>
        <ul className="space-y-1 font-bold text-sm">
          <li>• You've logged {stats.total} life events</li>
          <li>• Most active this week: {stats.thisWeek} events</li>
          {stats.activities && stats.activities.length > 0 && (
            <li>• Top activity: {stats.activities[0][0]}</li>
          )}
          {stats.topPeople && stats.topPeople.length > 0 && (
            <li>• You see {stats.topPeople[0][0]} the most</li>
          )}
        </ul>
      </div>
    </div>
  );
}
