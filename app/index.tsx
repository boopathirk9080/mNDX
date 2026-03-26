import { colors } from "@/lib/colors";
import { Note, useNotes } from "@/lib/NotesContext";
import { Link, Stack, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const { width } = Dimensions.get("window");
const COLUMN_COUNT = 2;
const CARD_WIDTH = (width - 32 - 16) / COLUMN_COUNT;

const formatDateTime = (isoString: string) => {
  const date = new Date(isoString);
  const formattedDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const formattedTime = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { date: formattedDate, time: formattedTime };
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const NoteCard = ({ note, onPress, onDelete }: { 
  note: Note; 
  onPress: () => void; 
  onDelete: () => void 
}) => {
  const { date, time } = formatDateTime(note.createdAt);
  
  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={onPress}
      onLongPress={onDelete}
    >
      <Text style={styles.cardTitle} numberOfLines={2}>
        {note.title || "Untitled"}
      </Text>
      <Text style={styles.cardDescription} numberOfLines={3}>
        {note.description || "No description"}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>{date}</Text>
        <Text style={styles.cardTime}>{time}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default function Index() {
  const router = useRouter();
  const { notes, deleteNote } = useNotes();
  const [refreshing, setRefreshing] = useState(false);
  const [shuffledNotes, setShuffledNotes] = useState<Note[]>([]);

  const shuffleNotes = useCallback(() => {
    const shuffled = shuffleArray(notes);
    setShuffledNotes(shuffled);
  }, [notes]);

  useFocusEffect(
    useCallback(() => {
      shuffleNotes();
    }, [shuffleNotes])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    shuffleNotes();
    setRefreshing(false);
  };

  const handleDelete = (noteId: string) => {
    Alert.alert(
      "Delete Note",
      "Are you sure you want to delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteNote(noteId);
          },
        },
      ]
    );
  };

  const renderNote = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      onPress={() => router.push(`/note/${item.id}`)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No notes yet</Text>
      <Text style={styles.emptySubtext}>Tap "Add Notes" to create your first note</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerTitle: "Notes" }} />
      
      <FlatList
        data={shuffledNotes}
        renderItem={renderNote}
        keyExtractor={(item) => item.id}
        numColumns={COLUMN_COUNT}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.text}
          />
        }
      />
      
      <Link href="/note/new" asChild>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: "#aaa",
    marginBottom: 12,
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  cardDate: {
    fontSize: 12,
    color: colors.sub,
  },
  cardTime: {
    fontSize: 12,
    color: colors.sub,
  },
  addButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addButtonText: {
    fontSize: 32,
    color: colors.text,
    fontWeight: "300",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 20,
    color: colors.text,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    paddingHorizontal: 32,
  },
});
