import { View, Text, StyleSheet, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Recipe } from '@/types/recipe';

export default function PreviewScreen() {
  const params = useLocalSearchParams<{ imageUri: string; recipeData: string }>();

  // Parse the recipe data from params
  let recipe: Recipe | null = null;
  try {
    if (params.recipeData) {
      recipe = JSON.parse(params.recipeData);
    }
  } catch (error) {
    console.error('Error parsing recipe data:', error);
  }

  const handleGoBack = () => {
    router.back();
  };

  const handleSaveRecipe = () => {
    // TODO: Implement save functionality in Phase 3
    console.log('Save Recipe pressed');
    router.back();
  };

  if (!recipe || !params.imageUri) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={Colors.error} />
          <Text style={styles.errorText}>Failed to load recipe data</Text>
          <Pressable style={styles.backButton} onPress={handleGoBack}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleGoBack} style={styles.headerButton}>
          <Ionicons name="chevron-back" size={28} color={Colors.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Preview</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recipe Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: params.imageUri }}
            style={styles.recipeImage}
            resizeMode="cover"
          />
        </View>

        {/* Recipe Title */}
        <Text style={styles.recipeTitle}>{recipe.title}</Text>

        {/* Time Badge */}
        {recipe.time && (
          <View style={styles.timeBadge}>
            <Ionicons name="time-outline" size={16} color={Colors.primary} />
            <Text style={styles.timeText}>{recipe.time}</Text>
          </View>
        )}

        {/* Ingredients Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.length > 0 ? (
            recipe.ingredients.map((ingredient, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.bullet} />
                <Text style={styles.listItemText}>{ingredient}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No ingredients found</Text>
          )}
        </View>

        {/* Steps Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Steps</Text>
          {recipe.steps.length > 0 ? (
            recipe.steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No steps found</Text>
          )}
        </View>

        {/* Raw JSON Debug (temporary) */}
        <View style={styles.debugSection}>
          <Text style={styles.debugTitle}>Raw JSON Data</Text>
          <View style={styles.debugBox}>
            <Text style={styles.debugText}>
              {JSON.stringify(recipe, null, 2)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.saveButtonPressed,
          ]}
          onPress={handleSaveRecipe}
        >
          <Text style={styles.saveButtonText}>Save Recipe</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Typography.fonts.serifBold,
    fontSize: Typography.sizes.lg,
    color: Colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  imageContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  recipeImage: {
    width: '100%',
    height: 250,
    backgroundColor: Colors.background.secondary,
  },
  recipeTitle: {
    fontFamily: Typography.fonts.serifBold,
    fontSize: Typography.sizes.xxl,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.pill,
    alignSelf: 'flex-start',
    marginBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  timeText: {
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Typography.fonts.serifBold,
    fontSize: Typography.sizes.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 8,
    marginRight: Spacing.sm,
  },
  listItemText: {
    flex: 1,
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.md,
    color: Colors.text.primary,
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  stepNumberText: {
    fontFamily: Typography.fonts.sansBold,
    fontSize: Typography.sizes.sm,
    color: Colors.text.light,
  },
  stepText: {
    flex: 1,
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.md,
    color: Colors.text.primary,
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
  },
  emptyText: {
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.md,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  debugSection: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  debugTitle: {
    fontFamily: Typography.fonts.sansBold,
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  debugBox: {
    backgroundColor: Colors.background.secondary,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  debugText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: Colors.text.secondary,
    lineHeight: 16,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    backgroundColor: Colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.pill,
    alignItems: 'center',
  },
  saveButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },
  saveButtonText: {
    fontFamily: Typography.fonts.sansBold,
    fontSize: Typography.sizes.md,
    color: Colors.text.light,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    fontFamily: Typography.fonts.serifBold,
    fontSize: Typography.sizes.lg,
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  backButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.pill,
  },
  backButtonText: {
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.md,
    color: Colors.text.light,
  },
});
