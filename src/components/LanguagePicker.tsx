import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { LANGUAGES, type Language } from "../data/languages";
import { triggerHaptic } from "../utils/haptics";

type LanguagePickerProps = {
  visible: boolean;
  title: string;
  selectedCode: string;
  onSelect: (lang: Language) => void;
  onClose: () => void;
};

export function LanguagePicker({
  visible,
  title,
  selectedCode,
  onSelect,
  onClose,
}: LanguagePickerProps) {
  const [query, setQuery] = useState("");

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-end">
        <Pressable
          onPress={handleClose}
          className="absolute inset-0 bg-black/75"
        />

        <View className="w-full max-h-[78%] rounded-t-4xl border-t border-x border-line bg-surface pb-8">
          {/* Drag Handle */}
          <View className="h-1 w-10 self-center rounded-full bg-white/20 mt-3" />

          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-5 pb-3">
            <View>
              <Text className="text-xl font-bold text-white tracking-tight">
                {title}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {LANGUAGES.length} neural voice languages
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerHaptic("light");
                handleClose();
              }}
              hitSlop={12}
              accessibilityLabel="Close language picker"
              className="h-10 w-10 items-center justify-center rounded-full bg-surface2 border border-line"
            >
              <Ionicons name="close" size={18} color="#fff" />
            </Pressable>
          </View>

          {/* Search input */}
          <View className="mx-5 mb-3 flex-row items-center rounded-2xl border border-line bg-glass px-3.5 py-2.5">
            <Ionicons name="search" size={16} color="rgba(255,255,255,0.45)" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search language or script…"
              placeholderTextColor="rgba(255,255,255,0.38)"
              className="ml-2.5 flex-1 text-sm text-white"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery("")}>
                <Ionicons name="close-circle" size={16} color="#D7EB26" />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            data={filteredLanguages}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="px-5 pb-4"
            renderItem={({ item }) => {
              const selected = item.code === selectedCode;
              return (
                <Pressable
                  onPress={() => {
                    triggerHaptic("selection");
                    onSelect(item);
                    handleClose();
                  }}
                  className={`flex-row items-center justify-between rounded-2xl px-4 py-3.5 mb-2 border ${
                    selected
                      ? "border-accent/60 bg-accent/10"
                      : "border-line bg-glass"
                  }`}
                >
                  <View className="flex-row items-center flex-1">
                    <Text className="text-2xl mr-3">{item.flag}</Text>
                    <View>
                      <Text
                        className={`text-[15px] ${
                          selected
                            ? "text-accent font-semibold"
                            : "text-white font-medium"
                        }`}
                      >
                        {item.name}
                      </Text>
                      <Text className="text-xs text-muted mt-0.5">
                        {item.nativeName}
                      </Text>
                    </View>
                  </View>
                  {selected ? (
                    <Ionicons name="checkmark-circle" size={22} color="#D7EB26" />
                  ) : (
                    <Text className="text-[11px] font-medium uppercase text-subtle">
                      {item.code}
                    </Text>
                  )}
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}
