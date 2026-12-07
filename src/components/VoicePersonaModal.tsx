import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, Text, View } from "react-native";
import { VOICE_PERSONAS, type VoicePersona } from "../data/personas";
import { PersonaGridCard } from "./ui/PersonaGridCard";

type VoicePersonaModalProps = {
  visible: boolean;
  selectedId: string;
  onSelect: (persona: VoicePersona) => void;
  onClose: () => void;
};

/**
 * 2x2 Frosted Glass Voice Persona picker sheet modeled after Screen 2.
 */
export function VoicePersonaModal({
  visible,
  selectedId,
  onSelect,
  onClose,
}: VoicePersonaModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable
          onPress={onClose}
          className="absolute inset-0 bg-black/75"
        />

        <View className="w-full rounded-t-4xl border-t border-x border-line bg-surface px-5 pt-3 pb-9">
          <View className="h-1 w-10 self-center rounded-full bg-white/20 mb-4" />

          <View className="flex-row items-center justify-between mb-5">
            <View>
              <Text className="text-xl font-bold text-white tracking-tight">
                AI Voice Style
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                Choose how translations sound when spoken
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-surface2 border border-line"
            >
              <Ionicons name="close" size={18} color="#fff" />
            </Pressable>
          </View>

          <View className="flex-row flex-wrap -mx-1.5">
            {VOICE_PERSONAS.map((persona) => (
              <View key={persona.id} className="w-1/2 px-1.5 mb-3">
                <PersonaGridCard
                  title={persona.title}
                  subtitle={persona.subtitle}
                  emoji={persona.emoji}
                  badgeBg={persona.badgeBg}
                  selected={persona.id === selectedId}
                  onPress={() => {
                    onSelect(persona);
                    onClose();
                  }}
                />
              </View>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
