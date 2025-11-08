// FUTURE FEATURE - NOT ACTIVE YET
// This component will allow users to customize their avatar appearance
// Will be activated in a future release

// FEATURE FLAG: Set to true when ready to activate avatar customization
export const AVATAR_CUSTOMIZATION_ENABLED = false;

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, Sparkles, Lock, AlertTriangle } from "lucide-react";
import { validateImageData } from "@/lib/avatarGeneration";

interface AvatarCustomizationProps {
  onSave: (customization: AvatarCustomization) => void;
}

export interface AvatarCustomization {
  skinTone: "light" | "medium" | "tan" | "brown" | "dark";
  hairColor: "blonde" | "brown" | "black" | "red" | "gray" | "white";
  hairStyle: "short" | "medium" | "long" | "bald";
  eyeColor: "blue" | "brown" | "green" | "hazel" | "gray";
  customPrompt?: string; // AI-generated avatar based on description
  selfieData?: string; // Base64 image data (LOCAL ONLY - never uploaded)
}

// PRIVACY NOTE: All avatar data is stored locally in browser storage only.
// Selfie data never leaves the device and cannot be shared with other users.
function AvatarCustomization({ onSave }: AvatarCustomizationProps) {
  const [customization, setCustomization] = useState<AvatarCustomization>({
    skinTone: "medium",
    hairColor: "brown",
    hairStyle: "medium",
    eyeColor: "brown",
  });
  const [customPrompt, setCustomPrompt] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [showPrivacyWarning, setShowPrivacyWarning] = useState(false);

  const handleSelfieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Security check 1: Only allow image files
    if (!file.type.startsWith("image/")) {
      alert("Security Error: Please upload an image file only");
      e.target.value = ""; // Clear the input
      return;
    }

    // Security check 2: File size limit (5MB max for privacy/performance)
    const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSizeInBytes) {
      alert(
        "Security Error: File size must be under 5MB. Please choose a smaller image.",
      );
      e.target.value = ""; // Clear the input
      return;
    }

    // Convert to base64 for validation and LOCAL storage only
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;

      // Security check 3: Validate base64 image data
      if (!validateImageData(base64)) {
        alert(
          "Security Error: Invalid image data. Please try a different image.",
        );
        e.target.value = ""; // Clear the input
        setSelfieFile(null);
        return;
      }

      // All security checks passed
      setShowPrivacyWarning(true);
      setSelfieFile(file);
      setCustomization((prev) => ({ ...prev, selfieData: base64 }));
    };

    reader.onerror = () => {
      alert("Error reading file. Please try again.");
      e.target.value = ""; // Clear the input
    };

    reader.readAsDataURL(file);
  };

  const handlePromptGenerate = () => {
    // Future: Call AI image generation API with customPrompt
    // Generated image will be stored locally, not on servers
    console.log("Generating avatar from prompt:", customPrompt);
  };

  const handleSave = () => {
    // Save to localStorage only (never to server)
    localStorage.setItem(
      "mirrorplay_avatar_customization",
      JSON.stringify(customization),
    );
    onSave(customization);
  };

  return (
    <Card className="w-full max-w-2xl" data-testid="avatar-customization">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Customize Your Avatar
        </CardTitle>
        <CardDescription>
          Make your practice coach look like you or whoever makes you feel
          comfortable
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Privacy Notice */}
        <Alert>
          <Lock className="w-4 h-4" />
          <AlertDescription>
            <strong>Privacy First:</strong> All avatar customization stays on
            your device. Photos and custom avatars are stored locally and never
            uploaded to our servers.
          </AlertDescription>
        </Alert>

        {/* Selfie Upload */}
        <div className="space-y-2">
          <Label htmlFor="selfie-upload" className="flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Upload a Photo (Optional)
          </Label>
          <Input
            id="selfie-upload"
            type="file"
            accept="image/*"
            onChange={handleSelfieUpload}
            data-testid="input-selfie-upload"
          />
          {showPrivacyWarning && (
            <p className="text-sm text-muted-foreground">
              ✓ Photo stored locally on your device only
            </p>
          )}
        </div>

        {/* AI Prompt Generation */}
        <div className="space-y-2">
          <Label htmlFor="avatar-prompt">
            Or Describe Your Avatar (AI-Generated)
          </Label>
          <Textarea
            id="avatar-prompt"
            placeholder="e.g., 'A warm, friendly person with curly hair and glasses' or 'Someone who looks like my favorite teacher'"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            data-testid="input-avatar-prompt"
          />
          <Button
            onClick={handlePromptGenerate}
            disabled={!customPrompt.trim()}
            data-testid="button-generate-avatar"
          >
            Generate Avatar
          </Button>
        </div>

        {/* Manual Customization */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="skin-tone">Skin Tone</Label>
            <Select
              value={customization.skinTone}
              onValueChange={(value: any) =>
                setCustomization((prev) => ({ ...prev, skinTone: value }))
              }
            >
              <SelectTrigger id="skin-tone" data-testid="select-skin-tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="tan">Tan</SelectItem>
                <SelectItem value="brown">Brown</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hair-color">Hair Color</Label>
            <Select
              value={customization.hairColor}
              onValueChange={(value: any) =>
                setCustomization((prev) => ({ ...prev, hairColor: value }))
              }
            >
              <SelectTrigger id="hair-color" data-testid="select-hair-color">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blonde">Blonde</SelectItem>
                <SelectItem value="brown">Brown</SelectItem>
                <SelectItem value="black">Black</SelectItem>
                <SelectItem value="red">Red</SelectItem>
                <SelectItem value="gray">Gray</SelectItem>
                <SelectItem value="white">White</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hair-style">Hair Style</Label>
            <Select
              value={customization.hairStyle}
              onValueChange={(value: any) =>
                setCustomization((prev) => ({ ...prev, hairStyle: value }))
              }
            >
              <SelectTrigger id="hair-style" data-testid="select-hair-style">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="short">Short</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="long">Long</SelectItem>
                <SelectItem value="bald">Bald</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="eye-color">Eye Color</Label>
            <Select
              value={customization.eyeColor}
              onValueChange={(value: any) =>
                setCustomization((prev) => ({ ...prev, eyeColor: value }))
              }
            >
              <SelectTrigger id="eye-color" data-testid="select-eye-color">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="brown">Brown</SelectItem>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="hazel">Hazel</SelectItem>
                <SelectItem value="gray">Gray</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          className="w-full"
          data-testid="button-save-customization"
        >
          Save Avatar Customization
        </Button>

        {/* Security Note */}
        <p className="text-xs text-muted-foreground text-center">
          Your avatar is stored in your browser's local storage and never synced
          to the cloud. This ensures your privacy and prevents anyone from
          sharing avatars based on real people.
        </p>
      </CardContent>
    </Card>
  );
}

// Export with feature flag protection
// Component will throw error if used before feature is enabled
export default function AvatarCustomizationWrapper(
  props: AvatarCustomizationProps,
) {
  if (!AVATAR_CUSTOMIZATION_ENABLED) {
    throw new Error(
      "Avatar customization is not yet enabled. Set AVATAR_CUSTOMIZATION_ENABLED to true to activate this feature. " +
        "Ensure all security validations are in place before enabling.",
    );
  }
  return <AvatarCustomization {...props} />;
}

// Helper function to load avatar customization from localStorage
export function loadAvatarCustomization(): AvatarCustomization | null {
  if (!AVATAR_CUSTOMIZATION_ENABLED) return null;

  try {
    const stored = localStorage.getItem("mirrorplay_avatar_customization");
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// Helper function to clear avatar data (privacy feature)
export function clearAvatarData() {
  localStorage.removeItem("mirrorplay_avatar_customization");
}
