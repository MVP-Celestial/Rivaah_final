"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { profileApi, UserProfile } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Phone, MapPin, Calendar, Heart, Pencil, Save, X, Loader2, Camera, Upload, Trash2, ArrowLeft } from "lucide-react";

export default function Profile() {
  const { user: authUser, isLoading: authLoading, updateUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isRemovingImage, setIsRemovingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    profile_picture: "",
    location: "",
    wedding_date: "",
    partner_name: "",
    bio: "",
  });

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!authUser) return;

      setIsLoading(true);
      const response = await profileApi.getProfile();

      if (response.data?.user) {
        setProfile(response.data.user);
        setFormData({
          name: response.data.user.name || "",
          phone: response.data.user.phone || "",
          profile_picture: response.data.user.profile_picture || "",
          location: response.data.user.location || "",
          wedding_date: response.data.user.wedding_date
            ? response.data.user.wedding_date.split("T")[0]
            : "",
          partner_name: response.data.user.partner_name || "",
          bio: response.data.user.bio || "",
        });
      } else if (response.error) {
        setError(response.error);
      }

      setIsLoading(false);
    };

    fetchProfile();
  }, [authUser]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle file upload for profile picture
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    setIsUploadingImage(true);
    setError(null);

    try {
      // Convert to base64 for preview and storage
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;

        // Update the form data with the base64 image
        setFormData((prev) => ({ ...prev, profile_picture: base64String }));

        // If not in edit mode, save immediately
        if (!isEditing) {
          const response = await profileApi.updateProfilePicture(base64String);
          if (response.data) {
            setProfile((prev) =>
              prev ? { ...prev, profile_picture: base64String } : null
            );
            // Update auth context so navbar shows new picture
            updateUser({ profile_picture: base64String });
            setSuccessMessage("Profile picture updated successfully!");
          } else if (response.error) {
            setError(response.error);
          }
        }

        setIsUploadingImage(false);
      };
      reader.onerror = () => {
        setError("Failed to read image file");
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Failed to upload image");
      setIsUploadingImage(false);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle remove profile picture
  const handleRemovePhoto = async () => {
    setIsRemovingImage(true);
    setError(null);
    setSuccessMessage(null);

    // If in edit mode, just clear the form field
    if (isEditing) {
      setFormData((prev) => ({ ...prev, profile_picture: "" }));
      setIsRemovingImage(false);
      return;
    }

    // Otherwise, save to server immediately
    const response = await profileApi.updateProfilePicture("");
    if (response.data) {
      setProfile((prev) => (prev ? { ...prev, profile_picture: null } : null));
      setFormData((prev) => ({ ...prev, profile_picture: "" }));
      // Update auth context so navbar shows no picture
      updateUser({ profile_picture: null });
      setSuccessMessage("Profile picture removed successfully!");
    } else if (response.error) {
      setError(response.error);
    }

    setIsRemovingImage(false);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    const response = await profileApi.updateProfile({
      name: formData.name,
      phone: formData.phone || undefined,
      profile_picture: formData.profile_picture || "",
      location: formData.location || undefined,
      wedding_date: formData.wedding_date || undefined,
      partner_name: formData.partner_name || undefined,
      bio: formData.bio || undefined,
    });

    if (response.data?.user) {
      setProfile(response.data.user);
      // Update auth context so navbar updates immediately
      updateUser({
        name: response.data.user.name,
        profile_picture: response.data.user.profile_picture,
        phone: response.data.user.phone,
      });
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
    } else if (response.error) {
      setError(response.error);
    }

    setIsSaving(false);
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        phone: profile.phone || "",
        profile_picture: profile.profile_picture || "",
        location: profile.location || "",
        wedding_date: profile.wedding_date
          ? profile.wedding_date.split("T")[0]
          : "",
        partner_name: profile.partner_name || "",
        bio: profile.bio || "",
      });
    }
    setIsEditing(false);
    setError(null);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not set";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const hasProfilePicture =
    formData.profile_picture && formData.profile_picture.length > 0;

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          Please login to view your profile.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Header with Back Button */}
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <h1 className="font-serif text-3xl font-bold text-foreground">
          My Profile
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage your personal information and wedding details
        </p>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        {/* Profile Card */}
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              Personal Information
            </CardTitle>
            {!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-2"
              >
                <Pencil className="w-4 h-4" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar Section */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group">
                  <Avatar className="w-32 h-32 border-4 border-primary/20">
                    <AvatarImage
                      src={formData.profile_picture || undefined}
                      alt={profile?.name || "Profile"}
                    />
                    <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                      {getInitials(profile?.name || "U")}
                    </AvatarFallback>
                  </Avatar>
                  {/* Upload overlay */}
                  <button
                    onClick={triggerFileUpload}
                    disabled={isUploadingImage}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    {isUploadingImage ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    ) : (
                      <Camera className="w-6 h-6 text-white" />
                    )}
                  </button>
                </div>

                {/* Photo action buttons */}
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={triggerFileUpload}
                    disabled={isUploadingImage || isRemovingImage}
                    className="gap-2"
                  >
                    {isUploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {isUploadingImage ? "Uploading..." : "Change Photo"}
                  </Button>

                  {hasProfilePicture && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRemovePhoto}
                      disabled={isUploadingImage || isRemovingImage}
                      className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      {isRemovingImage ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      {isRemovingImage ? "Removing..." : "Remove Photo"}
                    </Button>
                  )}
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  JPG, PNG or GIF. Max 5MB.
                </p>

                {!isEditing && (
                  <div className="text-center">
                    <h2 className="font-semibold text-lg">{profile?.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {profile?.email}
                    </p>
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="flex-1 grid gap-6">
                {isEditing ? (
                  /* Edit Mode */
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+91 9876543210"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          placeholder="Mumbai, Maharashtra"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wedding_date">Wedding Date</Label>
                        <Input
                          id="wedding_date"
                          name="wedding_date"
                          type="date"
                          value={formData.wedding_date}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="partner_name">Partner&apos;s Name</Label>
                      <Input
                        id="partner_name"
                        name="partner_name"
                        value={formData.partner_name}
                        onChange={handleInputChange}
                        placeholder="Enter your partner's name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        placeholder="Tell us about your wedding journey..."
                        rows={3}
                        maxLength={500}
                      />
                      <p className="text-xs text-muted-foreground text-right">
                        {formData.bio.length}/500
                      </p>
                    </div>
                  </>
                ) : (
                  /* View Mode */
                  <div className="grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <User className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Full Name
                          </p>
                          <p className="font-medium">
                            {profile?.name || "Not set"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Mail className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="font-medium">{profile?.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Phone className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="font-medium">
                            {profile?.phone || "Not set"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <MapPin className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Location
                          </p>
                          <p className="font-medium">
                            {profile?.location || "Not set"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Calendar className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Wedding Date
                          </p>
                          <p className="font-medium">
                            {formatDate(profile?.wedding_date || null)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Heart className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Partner&apos;s Name
                          </p>
                          <p className="font-medium">
                            {profile?.partner_name || "Not set"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {profile?.bio && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">
                          Bio
                        </p>
                        <p className="text-sm">{profile.bio}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Info Card */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Account Type</p>
                <p className="font-medium capitalize">
                  {profile?.role || "User"}
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Member Since</p>
                <p className="font-medium">
                  {formatDate(profile?.created_at || null)}
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="font-medium">
                  {formatDate(profile?.updated_at || null)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}