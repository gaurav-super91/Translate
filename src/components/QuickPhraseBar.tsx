import { Pressable, ScrollView, Text } from "react-native";
import { QUICK_PHRASES } from "../services/translate";

type QuickPhraseBarProps = {
  currentInput: string;
  onSelect: (phraseText: string) => void;
};

export function QuickPhraseBar({
  currentInput,
  onSelect,
}: QuickPhraseBarProps) {
  const trimmed = currentInput.trim();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 pt-3.5 pb-1"
    >
      {QUICK_PHRASES.map((phrase) => {
        const active = trimmed === phrase.text;
        return (
          <Pressable
            key={phrase.id}
            onPress={() => onSelect(phrase.text)}
            className={`rounded-full px-3.5 py-2 border ${
              active
                ? "bg-accent/15 border-accent/60"
                : "bg-glass border-line"
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                active ? "text-accent" : "text-white/75"
              }`}
            >
              {phrase.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
