// components/photo-capture.tsx

import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { showAlert } from "../services/alert";

interface PhotoCaptureProps {
  value: string | null; // the current photo as a data URI, or null
  onChange: (photo: string | null) => void;
}

const pickPhoto = async () => {
  // open the gallery and wait for the user
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.2, // small file size
    base64: true, // give the image as text
  });

  // if the user closed the gallery, do nothing
  if (result.canceled) return;

  // otherwise show the chosen photo
  onChange(`data:image/jpeg;base64,${result.assets[0].base64}`);
};

export default function PhotoCapture({ value, onChange }: PhotoCaptureProps) {
  // The standard permission hook pattern: [status, requestFunction].
  // permission is null for a moment while the OS is being asked.
  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isTaking, setIsTaking] = useState(false);

  const openCamera = async () => {
    // 1) Already granted: open the camera straight away
    if (permission?.granted) {
      setCameraOpen(true);
      return;
    }

    // 2) Not granted yet: ask. This shows the native OS dialog
    //    the first time (status "undetermined").
    const result = await requestPermission();
    if (result.granted) {
      setCameraOpen(true);
    } else {
      // 3) Denied: explain why we need it and what to do next
      showAlert(
        "Camera permission needed",
        "Allow camera access for this app in your device settings to take a profile photo.",
      );
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current || isTaking) return;
    setIsTaking(true);
    try {
      // base64: true gives us the image as text, so it can travel
      // inside the JSON body of the POST request.
      // A low quality keeps the upload small.
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.2,
        base64: true,
      });
      if (photo?.base64) {
        onChange(`data:image/jpeg;base64,${photo.base64}`);
      }
      setCameraOpen(false);
    } catch {
      showAlert("Error", "Could not take the photo. Please try again.");
    } finally {
      setIsTaking(false);
    }
  };

  // ── Live camera view ─────────────────────────────────
  if (cameraOpen) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>Profile Photo</Text>
        <CameraView ref={cameraRef} style={styles.camera} facing="front" />
        <View style={styles.row}>
          <Pressable
            style={[styles.button, styles.primary]}
            onPress={takePhoto}
            disabled={isTaking}
          >
            {isTaking ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryText}>Capture</Text>
            )}
          </Pressable>
          <Pressable
            style={[styles.button, styles.secondary]}
            onPress={() => setCameraOpen(false)}
          >
            <Text style={styles.secondaryText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── Preview + buttons ────────────────────────────────
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Profile Photo</Text>
      <View style={styles.row}>
        {value ? (
          <Image source={{ uri: value }} style={styles.preview} />
        ) : (
          <View style={[styles.preview, styles.placeholder]}>
            <Text style={styles.placeholderText}>No photo</Text>
          </View>
        )}
        <View style={styles.column}>
          <Pressable
            style={[styles.button, styles.secondary]}
            onPress={pickPhoto}
          >
            <Text style={styles.secondaryText}>Choose from Library</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.primary]}
            onPress={openCamera}
          >
            <Text style={styles.primaryText}>
              {value ? "Retake Photo" : "Take Photo"}
            </Text>
            {permission?.canAskAgain === false && !permission.granted && (
              <Pressable
                style={[styles.button, styles.secondary]}
                onPress={() => Linking.openSettings()}
              >
                <Text style={styles.secondaryText}>Open Settings</Text>
              </Pressable>
            )}
          </Pressable>
          {value && (
            <Pressable
              style={[styles.button, styles.secondary]}
              onPress={() => onChange(null)}
            >
              <Text style={styles.secondaryText}>Remove</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: "600", color: "#0D1F4E", marginBottom: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  column: { gap: 8 },
  camera: {
    height: 300,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
  },
  preview: { width: 88, height: 88, borderRadius: 44 },
  placeholder: {
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { fontSize: 11, color: "#64748B" },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  primary: { backgroundColor: "#0D9488" },
  primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  secondary: { backgroundColor: "#F0F4F8" },
  secondaryText: { color: "#0D1F4E", fontWeight: "600", fontSize: 13 },
});
