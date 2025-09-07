import React, { useState } from "react";
import { CustomMetric } from "@/entities/CustomMetric";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Save, X } from "lucide-react";

const COLOR_OPTIONS = [
  { value: "red", label: "Red", class: "bg-red-400" },
  { value: "blue", label: "Blue", class: "bg-blue-400" },
  { value: "green", label: "Green", class: "bg-green-400" },
  { value: "yellow", label: "Yellow", class: "bg-yellow-400" },
  { value: "purple", label: "Purple", class: "bg-purple-400" },
  { value: "pink", label: "Pink", class: "bg-pink-400" },
  { value: "orange", label: "Orange", class: "bg-orange-400" }
];

export default function CustomMetricsManager({ metrics, onMetricsChange }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    keywords: "",
    color: "blue",
    target_per_week: ""
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      keywords: "",
      color: "blue",
      target_per_week: ""
    });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.keywords.trim()) return;

    try {
      await CustomMetric.create({
        name: formData.name.trim(),
        description: formData.description.trim(),
        keywords: formData.keywords.split(",").map(k => k.trim()).filter(k => k),
        color: formData.color,
        target_per_week: formData.target_per_week ? parseInt(formData.target_per_week) : null,
        is_active: true
      });
      
      resetForm();
      if (onMetricsChange) onMetricsChange();
    } catch (error) {
      console.error("Error creating metric:", error);
    }
  };

  const deleteMetric = async (metricId) => {
    if (confirm("Delete this custom metric?")) {
      try {
        await CustomMetric.delete(metricId);
        if (onMetricsChange) onMetricsChange();
      } catch (error) {
        console.error("Error deleting metric:", error);
      }
    }
  };

  const toggleActive = async (metric) => {
    try {
      await CustomMetric.update(metric.id, { is_active: !metric.is_active });
      if (onMetricsChange) onMetricsChange();
    } catch (error) {
      console.error("Error updating metric:", error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Add New Metric Form */}
      {showForm && (
        <div className="bg-gray-50 border-2 border-black p-4 space-y-3">
          <h4 className="font-black text-sm">CREATE NEW METRIC</h4>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              placeholder="Metric name (e.g., 'Gym visits')"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="border-2 border-black bg-white font-bold"
            />
            <Input
              placeholder="Keywords (comma separated: gym, workout, exercise)"
              value={formData.keywords}
              onChange={(e) => setFormData({...formData, keywords: e.target.value})}
              className="border-2 border-black bg-white font-bold"
            />
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={formData.color}
                onValueChange={(value) => setFormData({...formData, color: value})}
              >
                <SelectTrigger className="border-2 border-black bg-white font-bold">
                  <SelectValue placeholder="Color" />
                </SelectTrigger>
                <SelectContent>
                  {COLOR_OPTIONS.map((color) => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 border border-black ${color.class}`}></div>
                        {color.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Weekly goal"
                value={formData.target_per_week}
                onChange={(e) => setFormData({...formData, target_per_week: e.target.value})}
                className="border-2 border-black bg-white font-bold"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                onClick={resetForm}
                size="sm"
                variant="outline"
                className="border-2 border-black font-black"
              >
                <X className="w-4 h-4 mr-1" strokeWidth={3} />
                CANCEL
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-green-500 hover:bg-green-600 border-2 border-black font-black"
              >
                <Save className="w-4 h-4 mr-1" strokeWidth={3} />
                CREATE
              </Button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full bg-green-500 hover:bg-green-600 border-2 border-black font-black"
        >
          <Plus className="w-4 h-4 mr-2" strokeWidth={3} />
          CREATE NEW METRIC
        </Button>
      )}

      {/* Existing Metrics */}
      {metrics.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-black text-sm">YOUR METRICS:</h4>
          {metrics.map((metric) => {
            const colorClass = COLOR_OPTIONS.find(c => c.value === metric.color)?.class || "bg-blue-400";
            return (
              <div 
                key={metric.id}
                className={`${colorClass} border-2 border-black p-3 flex justify-between items-center ${
                  !metric.is_active ? 'opacity-50' : ''
                }`}
              >
                <div className="flex-1">
                  <div className="font-black text-xs">{metric.name.toUpperCase()}</div>
                  <div className="text-xs font-bold">
                    Keywords: {metric.keywords.join(", ")}
                  </div>
                  {metric.target_per_week && (
                    <div className="text-xs font-bold">Goal: {metric.target_per_week}/week</div>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => toggleActive(metric)}
                    size="sm"
                    variant="ghost"
                    className="w-6 h-6 p-0 hover:bg-white/20"
                  >
                    <span className="text-xs font-black">
                      {metric.is_active ? "ON" : "OFF"}
                    </span>
                  </Button>
                  <Button
                    onClick={() => deleteMetric(metric.id)}
                    size="sm"
                    variant="ghost"
                    className="w-6 h-6 p-0 hover:bg-red-100"
                  >
                    <Trash2 className="w-3 h-3" strokeWidth={3} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}