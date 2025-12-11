import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ImageBackground,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { analyzeRecipeImage } from '@/services/recipeService';
import LoadingOverlay from '@/components/LoadingOverlay';

const { width, height } = Dimensions.get('window');

// High-quality red velvet cake image
const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=800&q=80';

export default function HomeScreen() {
  const [isLoading, setIsLoading] = useState(false);

  const requestPermissions = async (type: 'camera' | 'gallery'): Promise<boolean> => {
    if (type === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera permission is needed to take photos of recipes.',
          [{ text: 'OK' }]
        );
        return false;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Photo library permission is needed to select screenshots.',
          [{ text: 'OK' }]
        );
        return false;
      }
    }
    return true;
  };

  const processImage = async (imageUri: string) => {
    setIsLoading(true);

    try {
      const recipe = await analyzeRecipeImage(imageUri);

      // Navigate to preview with the data
      router.push({
        pathname: '/preview',
        params: {
          imageUri,
          recipeData: JSON.stringify(recipe),
        },
      });
    } catch (error) {
      console.error('Error processing image:', error);

      // Provide helpful user feedback based on error type
      const errorMessage = error instanceof Error ? error.message : '';
      let userMessage = "We couldn't read the recipe from this image.";

      if (errorMessage.includes('JSON') || errorMessage.includes('parse')) {
        userMessage = "We had trouble understanding the recipe format. Please try a clearer screenshot with visible text.";
      } else if (errorMessage.includes('No response')) {
        userMessage = "The analysis service is temporarily unavailable. Please try again in a moment.";
      } else if (errorMessage.includes('No valid')) {
        userMessage = "We couldn't find recipe information in this image. Make sure the text is clearly visible.";
      }

      Alert.alert(
        'Recipe Not Found',
        `${userMessage}\n\nTips:\n• Use a clear, well-lit screenshot\n• Ensure recipe text is fully visible\n• Avoid blurry or cropped images`,
        [{ text: 'Try Again', style: 'default' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportScreenshot = async () => {
    const hasPermission = await requestPermissions('gallery');
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to open photo library. Please try again.');
    }
  };

  const handleScanCamera = async () => {
    const hasPermission = await requestPermissions('camera');
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent />

      <ImageBackground
        source={{ uri: BACKGROUND_IMAGE }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Gradient Overlay */}
        <LinearGradient
          colors={[
            'rgba(158, 42, 47, 0.95)',  // Deep Velvet Red
            'rgba(158, 42, 47, 0.85)',
            'rgba(180, 80, 85, 0.7)',    // Mid-tone red
            'rgba(200, 120, 125, 0.4)',  // Lighter red
            'transparent',
          ]}
          locations={[0, 0.2, 0.4, 0.55, 0.75]}
          style={styles.gradientOverlay}
        >
          {/* Content Container */}
          <View style={styles.content}>
            {/* Hero Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.title}>
                Tiktok{' '}
                <Text style={styles.titleItalic}>screenshot recipes</Text>
                {' '}to mobile app
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <Pressable
                style={({ pressed }) => [
                  styles.ghostButton,
                  pressed && styles.ghostButtonPressed,
                ]}
                onPress={handleImportScreenshot}
                disabled={isLoading}
              >
                <Text style={styles.ghostButtonText}>Import Screenshot</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.ghostButton,
                  pressed && styles.ghostButtonPressed,
                ]}
                onPress={handleScanCamera}
                disabled={isLoading}
              >
                <Text style={styles.ghostButtonText}>Scan via Camera</Text>
              </Pressable>
            </View>

            {/* Pagination Dots (decorative) */}
            <View style={styles.paginationContainer}>
              <View style={[styles.dot, styles.dotActive]} />
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>

      {/* Loading Overlay */}
      <LoadingOverlay visible={isLoading} message="Analyzing Recipe..." />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  backgroundImage: {
    flex: 1,
    width: width,
    height: height,
  },
  gradientOverlay: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 80,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  titleContainer: {
    paddingTop: Spacing.xxl,
    paddingHorizontal: Spacing.md,
  },
  title: {
    fontFamily: Typography.fonts.serif,
    fontSize: Typography.sizes.hero,
    color: Colors.text.light,
    textAlign: 'center',
    lineHeight: Typography.sizes.hero * Typography.lineHeights.tight,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  titleItalic: {
    fontFamily: Typography.fonts.serifItalic,
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginTop: Spacing.xxl + Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  ghostButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl + Spacing.md,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    minWidth: 200,
    alignItems: 'center',
  },
  ghostButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: Colors.text.light,
  },
  ghostButtonText: {
    fontFamily: Typography.fonts.sans,
    fontSize: Typography.sizes.md,
    color: Colors.text.light,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  dotActive: {
    backgroundColor: Colors.text.light,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
