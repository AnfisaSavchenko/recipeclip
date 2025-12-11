import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

// High-quality red velvet cake image
const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=800&q=80';

export default function HomeScreen() {
  const handleImportScreenshot = () => {
    // TODO: Implement image picker functionality
    console.log('Import Screenshot pressed');
  };

  const handleScanCamera = () => {
    // TODO: Implement camera functionality
    console.log('Scan via Camera pressed');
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
              >
                <Text style={styles.ghostButtonText}>Import Screenshot</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.ghostButton,
                  pressed && styles.ghostButtonPressed,
                ]}
                onPress={handleScanCamera}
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
