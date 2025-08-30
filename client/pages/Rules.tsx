import React, { useState, useEffect } from "react";
import { ref, onValue, push, update, remove, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { RoleGuard, AdminOnly } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Rule {
  id: string;
  title: string;
  description: string;
  category: "content" | "behavior" | "technical" | "general";
  severity: "info" | "warning" | "critical";
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt?: string;
}

const Rules: React.FC = () => {
  const { user, canManageContent } = useAuth();
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "general" as Rule["category"],
    severity: "info" as Rule["severity"],
  });

  // Load rules from Firebase
  useEffect(() => {
    const rulesRef = ref(db, "rules");
    const unsubscribe = onValue(
      rulesRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const rulesArray = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          setRules(
            rulesArray.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            ),
          );
        } else {
          setRules([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error loading rules:", error);
        setRules([]);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "general",
      severity: "info",
    });
    setShowCreateForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !user) return;

    try {
      const rulesRef = ref(db, "rules");
      const newRuleRef = push(rulesRef);

      await set(newRuleRef, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        severity: formData.severity,
        createdBy: user.uid,
        createdByName: user.displayName || user.email || "Unknown",
        createdAt: new Date().toISOString(),
      });

      resetForm();
    } catch (error) {
      console.error("Error creating rule:", error);
    }
  };

  const handleEdit = (rule: Rule) => {
    setFormData({
      title: rule.title,
      description: rule.description,
      category: rule.category,
      severity: rule.severity,
    });
    setEditingId(rule.id);
    setShowCreateForm(false);
  };

  const handleUpdate = async () => {
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !editingId ||
      !user
    )
      return;

    try {
      const ruleRef = ref(db, `rules/${editingId}`);
      await update(ruleRef, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        severity: formData.severity,
        updatedAt: new Date().toISOString(),
      });

      resetForm();
    } catch (error) {
      console.error("Error updating rule:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this rule?")) return;

    try {
      const ruleRef = ref(db, `rules/${id}`);
      await remove(ruleRef);
    } catch (error) {
      console.error("Error deleting rule:", error);
    }
  };

  const getSeverityColor = (severity: Rule["severity"]) => {
    switch (severity) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "warning":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "info":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getCategoryColor = (category: Rule["category"]) => {
    switch (category) {
      case "content":
        return "bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30";
      case "behavior":
        return "bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30";
      case "technical":
        return "bg-prismatic-green/20 text-prismatic-green border-prismatic-green/30";
      case "general":
        return "bg-prismatic-pink/20 text-prismatic-pink border-prismatic-pink/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="animate-pulse">
              <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
              <p className="text-prismatic-cyan">Loading rules...</p>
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
                Community Rules
              </h1>
              <p className="text-white/70">
                Guidelines to maintain a positive environment for everyone
              </p>
            </div>
            <AdminOnly>
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateForm(true);
                }}
                className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
              >
                <Plus size={16} className="mr-2" />
                Add Rule
              </Button>
            </AdminOnly>
          </div>
        </div>

        {/* Create/Edit Form */}
        {(showCreateForm || editingId) && (
          <AdminOnly>
            <Card className="glass border border-white/10 p-6">
              <h3 className="text-xl font-semibold mb-4 text-white">
                {editingId ? "Edit Rule" : "Create New Rule"}
              </h3>
              <div className="space-y-4">
                <Input
                  placeholder="Rule title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50"
                />
                <Textarea
                  placeholder="Rule description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50 min-h-[100px]"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    value={formData.category}
                    onValueChange={(value: Rule["category"]) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger className="glass border-white/20 text-white">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="glass border-white/20">
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="content">Content</SelectItem>
                      <SelectItem value="behavior">Behavior</SelectItem>
                      <SelectItem value="technical">Technical</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={formData.severity}
                    onValueChange={(value: Rule["severity"]) =>
                      setFormData({ ...formData, severity: value })
                    }
                  >
                    <SelectTrigger className="glass border-white/20 text-white">
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent className="glass border-white/20">
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex space-x-3">
                  <Button
                    onClick={editingId ? handleUpdate : handleCreate}
                    disabled={
                      !formData.title.trim() || !formData.description.trim()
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
          </AdminOnly>
        )}

        {/* Rules List */}
        <div className="space-y-4">
          {rules.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">🌊</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No rules yet
              </h3>
              <p className="text-white/70">
                {canManageContent
                  ? "Be the first to create community guidelines!"
                  : "Rules will appear here once administrators create them."}
              </p>
            </div>
          ) : (
            rules.map((rule) => (
              <Card
                key={rule.id}
                className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="text-xl font-semibold text-white">
                        {rule.title}
                      </h3>
                      <Badge
                        className={cn(
                          "border",
                          getCategoryColor(rule.category),
                        )}
                      >
                        {rule.category}
                      </Badge>
                      <Badge
                        className={cn(
                          "border",
                          getSeverityColor(rule.severity),
                        )}
                      >
                        {rule.severity}
                      </Badge>
                    </div>
                    <p className="text-white/80 mb-4">{rule.description}</p>
                    <div className="text-sm text-white/50">
                      Created by {rule.createdByName} •{" "}
                      {new Date(rule.createdAt).toLocaleDateString()}
                      {rule.updatedAt && (
                        <span>
                          {" "}
                          • Updated{" "}
                          {new Date(rule.updatedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <AdminOnly>
                    <div className="flex space-x-2 ml-4">
                      <Button
                        onClick={() => handleEdit(rule)}
                        size="sm"
                        variant="ghost"
                        className="glass hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        onClick={() => handleDelete(rule.id)}
                        size="sm"
                        variant="ghost"
                        className="glass-emergency hover:glass-emergency border-0 text-white hover:scale-105 transition-all duration-300"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </AdminOnly>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Rules;
