import { colors } from "@/lib/colors";
import { Note, useNotes } from "@/lib/NotesContext";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const NoteEditorScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { notes, addNote, updateNote, getNote } = useNotes();
  const isNew = id === "new";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isNew) {
      const existingNote = getNote(id as string);
      if (existingNote) {
        setTitle(existingNote.title);
        setDescription(existingNote.description);
      }
    }
  }, [id]);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title");
      return;
    }

    const now = new Date().toISOString();
    
    if (isNew) {
      const newNote: Note = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        createdAt: now,
        updatedAt: now,
      };
      addNote(newNote);
    } else {
      const existingNote = getNote(id as string);
      if (existingNote) {
        const updatedNote: Note = {
          ...existingNote,
          title: title.trim(),
          description: description.trim(),
          updatedAt: now,
        };
        updateNote(updatedNote);
      }
    }
    
    router.back();
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Stack.Screen options={{ title: isNew ? "Create Note" : "Edit Note" }} />
      <ScrollView style={{ flex: 1, padding: 16 }}>
        <View>
          <TextInput
            placeholder="Note Title"
            placeholderTextColor={colors.sub}
            value={title}
            onChangeText={setTitle}
            style={{
              backgroundColor: colors.input,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 8,
              padding: 12,
              marginBottom: 16,
              color: colors.text,
              fontSize: 18,
              fontWeight: "600",
            }}
          />
        </View>
        
        <View style={{ flex: 1 }}>
          <TextInput
            placeholder="Note Description"
            placeholderTextColor={colors.sub}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            style={{
              backgroundColor: colors.input,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 8,
              padding: 12,
              minHeight: 200,
              color: colors.text,
              fontSize: 16,
            }}
          />
        </View>

        <TouchableOpacity
          onPress={handleSave}
          style={{
            backgroundColor: colors.accent,
            padding: 16,
            borderRadius: 8,
            alignItems: "center",
            marginTop: 16,
            marginBottom: 32,
          }}
        >
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}>
            Save Note
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default NoteEditorScreen;