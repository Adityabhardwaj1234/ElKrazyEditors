import React, { useState, useEffect } from "react";
import { ref, onValue, push, update, remove, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { RoleGuard, MemberPlus } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  MessageCircle,
  Heart,
  Share2,
  Eye,
  Users,
  Crown,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  likes?: number;
  comments?: number;
  visibility?: "everyone" | "members" | "admins" | "developers";
  allowedRoles?: string[];
}

const Dashboard: React.FC = () => {
  const { user, canManageContent, isMember, isAdmin, isDeveloper } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    visibility: "everyone" as "everyone" | "members" | "admins" | "developers",
  });

  // Check if user can create posts (member, admin, developer)
  const canCreatePosts = isMember || isAdmin || isDeveloper;

  // Load posts from Firebase
  useEffect(() => {
    const postsRef = ref(db, "posts");
    const unsubscribe = onValue(
      postsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const postsArray = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));

          // Filter posts based on user role
          const userRole = user?.role || "guest";
          const visiblePosts = postsArray.filter((post) => {
            const allowedRoles = post.allowedRoles || [
              "developer",
              "admin",
              "member",
              "guest",
            ];
            return allowedRoles.includes(userRole);
          });

          setPosts(
            visiblePosts.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            ),
          );
        } else {
          setPosts([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error loading posts:", error);
        setPosts([]);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.role]);

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      visibility: "everyone",
    });
    setShowCreateForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.content.trim() || !user) return;

    try {
      const postsRef = ref(db, "posts");
      const newPostRef = push(postsRef);

      const allowedRoles = {
        everyone: ["developer", "admin", "member", "guest"],
        members: ["developer", "admin", "member"],
        admins: ["developer", "admin"],
        developers: ["developer"],
      };

      await set(newPostRef, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        authorId: user.uid,
        authorName: user.displayName || user.email || "Unknown",
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: 0,
        visibility: formData.visibility,
        allowedRoles: allowedRoles[formData.visibility],
      });

      resetForm();
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  const handleEdit = (post: Post) => {
    setFormData({
      title: post.title,
      content: post.content,
      visibility: post.visibility || "everyone",
    });
    setEditingId(post.id);
    setShowCreateForm(false);
  };

  const handleUpdate = async () => {
    if (
      !formData.title.trim() ||
      !formData.content.trim() ||
      !editingId ||
      !user
    )
      return;

    try {
      const postRef = ref(db, `posts/${editingId}`);
      const allowedRoles = {
        everyone: ["developer", "admin", "member", "guest"],
        members: ["developer", "admin", "member"],
        admins: ["developer", "admin"],
        developers: ["developer"],
      };

      await update(postRef, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        visibility: formData.visibility,
        allowedRoles: allowedRoles[formData.visibility],
        updatedAt: new Date().toISOString(),
      });

      resetForm();
    } catch (error) {
      console.error("Error updating post:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      const postRef = ref(db, `posts/${id}`);
      await remove(postRef);
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const canEditPost = (post: Post) => {
    if (!user) return false;
    return post.authorId === user.uid || canManageContent;
  };

  const handleLike = async (postId: string, currentLikes: number = 0) => {
    try {
      const postRef = ref(db, `posts/${postId}`);
      await update(postRef, {
        likes: currentLikes + 1,
      });
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="animate-pulse">
              <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
              <p className="text-prismatic-cyan">Loading posts...</p>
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
                Community Posts
              </h1>
              <p className="text-white/70">
                Share updates, ideas, and connect with the team
              </p>
            </div>
            {canCreatePosts && (
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateForm(true);
                }}
                className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
              >
                <Plus size={16} className="mr-2" />
                Create Post
              </Button>
            )}
          </div>
        </div>

        {/* Create/Edit Form */}
        {(showCreateForm || editingId) && (
          <MemberPlus>
            <Card className="glass border border-white/10 p-6">
              <h3 className="text-xl font-semibold mb-4 text-white">
                {editingId ? "Edit Post" : "Create New Post"}
              </h3>
              <div className="space-y-4">
                <Input
                  placeholder="Post title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50"
                />
                <Textarea
                  placeholder="What's on your mind?"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="glass border-white/20 text-white placeholder:text-white/50 min-h-[120px]"
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80 flex items-center space-x-2">
                    <Eye size={16} />
                    <span>Who can see this post?</span>
                  </label>
                  <Select
                    value={formData.visibility}
                    onValueChange={(
                      value: "everyone" | "members" | "admins" | "developers",
                    ) => setFormData({ ...formData, visibility: value })}
                  >
                    <SelectTrigger className="glass border-white/20 text-white">
                      <SelectValue placeholder="Select visibility" />
                    </SelectTrigger>
                    <SelectContent className="glass border-white/20">
                      <SelectItem value="everyone">
                        <div className="flex items-center space-x-2">
                          <Users size={14} className="text-prismatic-green" />
                          <span>Everyone (including guests)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="members">
                        <div className="flex items-center space-x-2">
                          <Users size={14} className="text-prismatic-cyan" />
                          <span>Members and above</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="admins">
                        <div className="flex items-center space-x-2">
                          <Shield size={14} className="text-prismatic-purple" />
                          <span>Admins and developers only</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="developers">
                        <div className="flex items-center space-x-2">
                          <Crown size={14} className="text-prismatic-pink" />
                          <span>Developers only</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex space-x-3">
                  <Button
                    onClick={editingId ? handleUpdate : handleCreate}
                    disabled={
                      !formData.title.trim() || !formData.content.trim()
                    }
                    className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                  >
                    <Save size={16} className="mr-2" />
                    {editingId ? "Update" : "Publish"}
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
          </MemberPlus>
        )}

        {/* Posts List */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">🌊</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Nothing here yet, add the first post!
              </h3>
              <p className="text-white/70">
                {canCreatePosts
                  ? "Be the first to share something with the community!"
                  : "Posts will appear here once team members start sharing."}
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <Card
                key={post.id}
                className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300"
              >
                <div className="space-y-4">
                  {/* Post Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-prismatic-purple to-prismatic-cyan rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {post.authorName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-white">
                            {post.authorName}
                          </h4>
                          {post.visibility &&
                            post.visibility !== "everyone" && (
                              <Badge
                                className={cn(
                                  "text-xs border",
                                  post.visibility === "developers" &&
                                    "bg-prismatic-pink/20 text-prismatic-pink border-prismatic-pink/30",
                                  post.visibility === "admins" &&
                                    "bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30",
                                  post.visibility === "members" &&
                                    "bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30",
                                )}
                              >
                                <Eye size={10} className="mr-1" />
                                {post.visibility === "developers" &&
                                  "Developers only"}
                                {post.visibility === "admins" && "Admins+"}
                                {post.visibility === "members" && "Members+"}
                              </Badge>
                            )}
                        </div>
                        <p className="text-sm text-white/60">
                          {new Date(post.createdAt).toLocaleDateString()} •{" "}
                          {new Date(post.createdAt).toLocaleTimeString()}
                          {post.updatedAt && (
                            <span className="text-white/40"> (edited)</span>
                          )}
                        </p>
                      </div>
                    </div>
                    {canEditPost(post) && (
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleEdit(post)}
                          size="sm"
                          variant="ghost"
                          className="glass hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                        >
                          <Edit2 size={14} />
                        </Button>
                        <Button
                          onClick={() => handleDelete(post.id)}
                          size="sm"
                          variant="ghost"
                          className="glass-emergency hover:glass-emergency border-0 text-white hover:scale-105 transition-all duration-300"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Post Content */}
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {post.title}
                    </h3>
                    <p className="text-white/80 leading-relaxed whitespace-pre-wrap">
                      {post.content}
                    </p>
                  </div>

                  {/* Post Actions */}
                  <div className="flex items-center space-x-6 pt-4 border-t border-white/10">
                    <Button
                      onClick={() => handleLike(post.id, post.likes)}
                      variant="ghost"
                      size="sm"
                      className="glass hover:glass-medium border-0 text-white/70 hover:text-prismatic-pink hover:scale-105 transition-all duration-300"
                    >
                      <Heart size={16} className="mr-2" />
                      {post.likes || 0}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="glass hover:glass-medium border-0 text-white/70 hover:text-prismatic-cyan hover:scale-105 transition-all duration-300"
                    >
                      <MessageCircle size={16} className="mr-2" />
                      {post.comments || 0}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="glass hover:glass-medium border-0 text-white/70 hover:text-prismatic-green hover:scale-105 transition-all duration-300"
                    >
                      <Share2 size={16} className="mr-2" />
                      Share
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
