import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-3xl font-bold text-gray-900">Translater</Text>
        <Text className="mt-2 text-center text-base text-gray-500">
          Your translation app starts here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
