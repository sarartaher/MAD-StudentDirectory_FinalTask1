import { Alert, Platform } from "react-native";

// Alert.alert does nothing in the web browser, so on web
// we fall back to the browser's own alert dialog.
export function showAlert(title: string, message: string) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}
