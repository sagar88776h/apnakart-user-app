import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty } from "@/components/Empty";
import { ProductCard } from "@/components/ProductCard";
import { StickyCartBar } from "@/components/StickyCartBar";
import { TRENDING_QUERIES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { autocompleteSuggestions, searchProducts } from "@/utils/search";

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { recentSearches, pushRecentSearch, language } = useApp();
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchProducts(query), [query]);
  const suggestions = useMemo(() => autocompleteSuggestions(query), [query]);

  const handleCommit = (term: string) => {
    setQuery(term);
    pushRecentSearch(term);
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  };

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={
              language === "bn"
                ? "‘দুধ’, ‘পেঁয়াজ’ অথবা ‘বিরিয়ানি’ খুঁজুন"
                : "Search 'milk', 'onion' or 'biryani'"
            }
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground }]}
            autoFocus={false}
            returnKeyType="search"
            onSubmitEditing={() => query && pushRecentSearch(query)}
          />
          {query.length > 0 ? (
            <Pressable hitSlop={8} onPress={() => setQuery("")}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {query.length === 0 ? (
        <FlatList
          data={[]}
          keyExtractor={() => "x"}
          renderItem={() => null}
          contentContainerStyle={{ paddingBottom: 140 + (Platform.OS === "web" ? 84 : 64) }}
          ListHeaderComponent={
            <View>
              {recentSearches.length > 0 ? (
                <View style={styles.block}>
                  <Text style={[styles.blockTitle, { color: colors.foreground }]}>
                    {language === "bn" ? "সাম্প্রতিক" : "Recent searches"}
                  </Text>
                  <View style={styles.chips}>
                    {recentSearches.map((q) => (
                      <Pressable
                        key={q}
                        onPress={() => handleCommit(q)}
                        style={[
                          styles.chip,
                          { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                      >
                        <Feather name="clock" size={12} color={colors.mutedForeground} />
                        <Text style={[styles.chipText, { color: colors.foreground }]}>{q}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={styles.block}>
                <Text style={[styles.blockTitle, { color: colors.foreground }]}>
                  {language === "bn" ? "ট্রেন্ডিং" : "Trending"}
                </Text>
                <View style={styles.chips}>
                  {TRENDING_QUERIES.map((q) => (
                    <Pressable
                      key={q}
                      onPress={() => handleCommit(q)}
                      style={[
                        styles.chip,
                        { backgroundColor: colors.accent, borderColor: colors.accent },
                      ]}
                    >
                      <Feather name="trending-up" size={12} color={colors.primary} />
                      <Text style={[styles.chipText, { color: colors.accentForeground }]}>{q}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.block}>
                <Text style={[styles.blockTitle, { color: colors.foreground }]}>
                  {language === "bn" ? "বাংলায় খুঁজুন" : "Search in Bengali"}
                </Text>
                <View style={styles.chips}>
                  {["পেঁয়াজ", "দুধ", "বিরিয়ানি", "কেক", "সাবান"].map((q) => (
                    <Pressable
                      key={q}
                      onPress={() => handleCommit(q)}
                      style={[
                        styles.chip,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.foreground }]}>{q}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          }
        />
      ) : suggestions.length > 0 && results.length > 0 ? (
        <View style={{ flex: 1 }}>
          <View style={[styles.suggestionList, { backgroundColor: colors.background }]}>
            {suggestions.map((s) => (
              <Pressable
                key={s}
                onPress={() => handleCommit(s)}
                style={({ pressed }) => [
                  styles.suggestionRow,
                  { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Feather name="search" size={14} color={colors.mutedForeground} />
                <Text style={[styles.suggestionText, { color: colors.foreground }]}>{s}</Text>
                <Feather name="arrow-up-left" size={14} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </View>
          <FlatList
            data={results}
            keyExtractor={(p) => p.id}
            numColumns={2}
            columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
            contentContainerStyle={{
              gap: 12,
              paddingTop: 12,
              paddingBottom: 140 + (Platform.OS === "web" ? 84 : 64),
            }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>
      ) : results.length === 0 ? (
        <Empty
          icon="search"
          title={language === "bn" ? "কিছু পাওয়া যায়নি" : "Nothing matches that yet"}
          subtitle={language === "bn" ? "অন্য কিছু চেষ্টা করুন" : "Try a different word or browse categories"}
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          contentContainerStyle={{
            gap: 12,
            paddingTop: 12,
            paddingBottom: 140 + (Platform.OS === "web" ? 84 : 64),
          }}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}

      <StickyCartBar bottomOffset={Platform.OS === "web" ? 84 : 64} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    paddingVertical: 0,
  },
  block: {
    paddingHorizontal: 16,
    marginTop: 22,
  },
  blockTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginBottom: 12,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  suggestionList: {
    paddingHorizontal: 16,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  suggestionText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
});
