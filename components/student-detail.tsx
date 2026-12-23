import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";

interface StudentDetailProps {
  student: Student;
}

export default function StudentDetail({ student }: StudentDetailProps) {
  const { dispatch } = useStudents();

  const [detailStudent, setDetailStudent] = useState<Student>(student);
  const [bio, setBio] = useState(student.bio);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load the latest student details from the server
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await api.get<Student>(`/students/${student.id}`);

        setDetailStudent(response.data);
        setBio(response.data.bio);
      } catch (error) {
        showAlert("Error", "Could not load student details.");
      }
    };

    fetchStudent();
  }, [student.id]);

  // Save updated bio to the server
  const handleSaveBio = async () => {
    if (!bio.trim()) {
      showAlert("Error", "Bio cannot be empty.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await api.patch<Student>(`/students/${student.id}`, {
        bio: bio.trim(),
      });

      // Update local component state
      setDetailStudent(response.data);
      setBio(response.data.bio);

      // Update global students state
      dispatch({
        type: "UPDATE_STUDENT",
        payload: response.data,
      });

      setIsEditing(false);

      showAlert("Success", "Student bio updated successfully.");
    } catch (error: any) {
      console.log("UPDATE BIO ERROR:", error);
      console.log("ERROR RESPONSE:", error.response?.data);
      console.log("ERROR STATUS:", error.response?.status);

      showAlert(
        "Error",
        error.response?.data?.error || error.message || "Could not update bio.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setBio(detailStudent.bio);
    setIsEditing(false);
  };

  // Delete student
  const removeStudent = async () => {
    try {
      await api.delete(`/students/${student.id}`);

      dispatch({
        type: "REMOVE_STUDENT",
        payload: student.id,
      });
    } catch {
      showAlert("Error", "Could not remove student. Is the server running?");
    }
  };

  const handleRemove = () => {
    const message = `Remove ${detailStudent.name} from the directory?`;

    if (Platform.OS === "web") {
      if (window.confirm(message)) removeStudent();
      return;
    }

    Alert.alert("Remove Student", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: removeStudent,
      },
    ]);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.name}>{detailStudent.name}</Text>
      {student.latitude != null && student.longitude != null && (
        <Pressable
          onPress={() =>
            Linking.openURL(
              `https://www.google.com/maps/search/?api=1&query=${student.latitude},${student.longitude}`,
            )
          }
        >
          <Text style={{ color: "#0D9488", fontWeight: "700" }}>
            Open in Maps
          </Text>
        </Pressable>
      )}
      <Text style={styles.department}>{student.department}</Text>
      {student.location ? (
        <Text style={styles.location}>📍 {student.location}</Text>
      ) : null}

      <Text style={styles.idBadge}>ID: {detailStudent.studentId}</Text>

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>About</Text>

      {isEditing ? (
        <View>
          <TextInput
            style={styles.bioInput}
            value={bio}
            onChangeText={setBio}
            multiline
            placeholder="Enter student bio..."
          />

          <View style={styles.editActions}>
            <Pressable
              style={styles.saveButton}
              onPress={handleSaveBio}
              disabled={isSaving}
            >
              <Text style={styles.saveText}>
                {isSaving ? "Saving..." : "Save Bio"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={handleCancelEdit}
              disabled={isSaving}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View>
          <Text style={styles.bio}>{detailStudent.bio}</Text>

          <Pressable
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
          >
            <Text style={styles.editText}>Edit Bio</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.sectionLabel}>Skills</Text>

      <View style={styles.skillsRow}>
        {detailStudent.skills.map((skill, index) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
      </View>

      <Pressable style={styles.removeButton} onPress={handleRemove}>
        <Text style={styles.removeText}>Remove from Directory</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0D1F4E",
    marginBottom: 2,
  },
  department: {
    fontSize: 13,
    color: "#0D9488",
    marginBottom: 6,
  },
  idBadge: {
    fontSize: 11,
    color: "#0D9488",
    backgroundColor: "#E1F5EE",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  bio: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 14,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillBadge: {
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  skillText: {
    fontSize: 12,
    color: "#1D4ED8",
    fontWeight: "500",
  },
  removeButton: {
    marginTop: 16,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  removeText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "600",
  },

  bioInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: "top",
    fontSize: 14,
    marginBottom: 12,
  },

  editActions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },

  editButton: {
    backgroundColor: "#eff6ff",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 10,
  },

  editText: {
    color: "#2563eb",
    fontWeight: "600",
  },

  saveButton: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
  },

  saveText: {
    color: "#ffffff",
    fontWeight: "600",
  },

  cancelButton: {
    backgroundColor: "#e5e7eb",
    padding: 12,
    borderRadius: 8,
  },

  cancelText: {
    color: "#374151",
    fontWeight: "600",
  },
  location: { fontSize: 13, color: "#64748B", marginTop: 4 },
});
