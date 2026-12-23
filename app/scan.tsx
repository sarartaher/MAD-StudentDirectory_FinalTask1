import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { scanResult } from "../services/scan-result";

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const done = useRef(false); // "did I already get an ID?"

  // runs each time the camera sees a QR code
  const handleScan = ({ data }: { data: string }) => {
    if (done.current) return; // already got it
    if (!/^\d{2}-\d{5}-\d$/.test(data)) return; // wrong shape
    done.current = true;
    scanResult.id = data; // write on the sticky note
    router.back(); // go back to the form
  };

  // camera not allowed yet
  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text>Camera permission is needed to scan.</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Allow Camera</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  // camera allowed: show it
  return (
    <CameraView
      style={{ flex: 1 }}
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={handleScan}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", padding: 20 },
  button: {
    backgroundColor: "#0D9488",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
});
