import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import { messagesCollection } from "../firebase";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { launchImageLibrary } from "react-native-image-picker";

type MessageType = {
  id: string;
  text?: string;
  user: string;
  imageUri?: string;
  createdAt?: any;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

const STORAGE_KEY = "localMessages";

export default function ChatScreen({ route, navigation }: Props) {
  const name = route?.params?.name ?? "User";

  const [messages, setMessages] = useState<MessageType[]>([]);
  const [message, setMessage] = useState<string>("");
  const [loadedFromLocal, setLoadedFromLocal] = useState<boolean>(false);

  // ---------- LOGOUT ----------
  const logout = async () => {
    await AsyncStorage.removeItem("savedName");
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  // ---------- 1. LOAD OFFLINE ----------
  useEffect(() => {
    const loadOffline = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setMessages(JSON.parse(stored));
      } catch {}
      setLoadedFromLocal(true);
    };
    loadOffline();
  }, []);

  // ---------- 2. LISTEN FIRESTORE (ONLINE) ----------
  useEffect(() => {
    if (!loadedFromLocal) return; // pastikan offline load selesai dulu

    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(
      q,
      async (snapshot) => {
        const list: MessageType[] = [];
        snapshot.forEach((doc) =>
          list.push({ id: doc.id, ...(doc.data() as Omit<MessageType, "id">) })
        );

        if (list.length > 0) {
          setMessages(list);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        }
      },
      () => {
        console.log("Offline mode: Firestore unavailable");
      }
    );

    return () => unsub();
  }, [loadedFromLocal]);

  // ---------- SEND TEXT ----------
  const sendText = async () => {
    if (!message.trim()) return;

    try {
      await addDoc(messagesCollection, {
        text: message,
        user: name,
        createdAt: serverTimestamp(),
      });
    } catch {
      // fallback local optional
      console.log("Offline send fallback");
    }

    setMessage("");
  };

  // ---------- SEND IMAGE ----------
  const sendImage = () => {
    launchImageLibrary({ mediaType: "photo" }, async (res) => {
      const uri = res?.assets?.[0]?.uri;
      if (!uri) return;

      try {
        await addDoc(messagesCollection, {
          user: name,
          imageUri: uri,
          createdAt: serverTimestamp(),
        });
      } catch {
        console.log("Offline image fallback");
      }
    });
  };

  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msg,
        item.user === name ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user}</Text>
      {item.text && <Text>{item.text}</Text>}
      {item.imageUri && <Image source={{ uri: item.imageUri }} style={styles.img} />}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Chat</Text>
        <Button title="Logout" onPress={logout} />
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />

      {/* Input */}
      <View style={styles.inputRow}>
        <Button title="📷" onPress={sendImage} />
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />
        <Button title="KIRIM" onPress={sendText} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  topTitle: { fontSize: 18, fontWeight: "bold" },

  msg: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: "80%",
  },
  myMsg: {
    backgroundColor: "#d1f0ff",
    alignSelf: "flex-end",
  },
  otherMsg: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  sender: { fontSize: 11, fontWeight: "bold", marginBottom: 3 },
  img: { width: 200, height: 200, borderRadius: 8, marginTop: 4 },

  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
    gap: 6,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    padding: 8,
    borderRadius: 6,
  },
});
