import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef } from "react";
import { Button, Text, View } from "react-native";
import { scanResult } from "../services/scan-result";

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const done = useRef(false); // stops scanning twice

  // no permission yet: show a button to ask for it
  if (!permission?.granted) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
        <Text>Camera permission is needed to scan.</Text>
        <Button title="Allow Camera" onPress={requestPermission} />
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <CameraView
      style={{ flex: 1 }}
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={({ data }) => {
        // ignore anything that is not like 22-12345-1
        if (done.current || !/^\d{2}-\d{5}-\d$/.test(data)) return;
        done.current = true;
        scanResult.id = data; // save it
        router.back(); // return to the form
      }}
    />
  );
}
