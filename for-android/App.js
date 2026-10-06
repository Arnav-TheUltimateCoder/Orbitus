import React, { useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, Platform, Dimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const { width } = Dimensions.get('window');

// Change this to your deployed Render URL or local IP (e.g., http://192.168.1.x:3000)
const WEB_URL = 'https://orbitus.onrender.com'; 

// CSS injected into the web app to hide the web navigation so the Native navigation takes over seamlessly
const INJECTED_JS = `
  const style = document.createElement('style');
  style.innerHTML = \`
    aside, header { display: none !important; }
    div[class*="md:pl-[5.5rem]"] { padding-left: 0 !important; }
    main { padding-top: 10px !important; padding-bottom: 120px !important; }
    body { background-color: #050505 !important; }
  \`;
  document.head.appendChild(style);
  true;
`;

// Reusable Hybrid Screen
function HybridScreen({ path }) {
  const [loading, setLoading] = useState(true);
  
  return (
    <View style={styles.screen}>
      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#D4AF37" />
          <Text style={styles.loaderText}>Establishing Link...</Text>
        </View>
      )}
      <WebView 
        source={{ uri: `${WEB_URL}${path}` }}
        injectedJavaScript={INJECTED_JS}
        onMessage={() => {}}
        onLoadEnd={() => setLoading(false)}
        style={[styles.webview, loading && { opacity: 0 }]}
        backgroundColor="#050505"
        sharedCookiesEnabled={true}
      />
    </View>
  );
}

function HomeScreen() {
  return <HybridScreen path="/dashboard" />;
}

function AIScreen() {
  return <HybridScreen path="/ai" />;
}

function HubScreen() {
  return <HybridScreen path="/settings" />;
}

// Custom Fluid Header
function CustomHeader() {
  return (
    <SafeAreaView style={styles.headerSafeArea}>
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu-outline" size={32} color="#ffffff" style={{ opacity: 0.8 }} />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>ORBITUS</Text>
        
        <TouchableOpacity style={styles.headerButton}>
          <View style={styles.notificationDot} />
          <Ionicons name="notifications-outline" size={24} color="#ffffff" style={{ opacity: 0.8 }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// Fluid Island Tab Bar
function TabNavigator() {
  return (
    <View style={{ flex: 1, backgroundColor: '#050505' }}>
      <CustomHeader />
      
      {/* Background ambient radial glow */}
      <View style={styles.ambientGlow} />

      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarBackground: () => (
            <BlurView tint="dark" intensity={100} style={styles.blurBackground} />
          ),
          tabBarIcon: ({ focused }) => {
            let iconName;
            if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
            else if (route.name === 'AI') iconName = focused ? 'sparkles' : 'sparkles-outline';
            else if (route.name === 'Hub') iconName = focused ? 'grid' : 'grid-outline';
            
            return (
              <View style={[styles.tabIconContainer, focused && styles.tabIconActive]}>
                <Ionicons 
                  name={iconName} 
                  size={22} 
                  color={focused ? '#ffffff' : 'rgba(255,255,255,0.4)'} 
                />
              </View>
            );
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="AI" component={AIScreen} />
        <Tab.Screen name="Hub" component={HubScreen} />
      </Tab.Navigator>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="MainTabs" component={TabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#050505',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  loaderText: {
    color: 'rgba(255,255,255,0.4)',
    marginTop: 16,
    fontSize: 12,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  ambientGlow: {
    position: 'absolute',
    top: '20%',
    left: '50%',
    width: width,
    height: width,
    marginLeft: -width / 2,
    borderRadius: width / 2,
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    transform: [{ scale: 1.5 }],
    pointerEvents: 'none',
  },
  
  /* Header */
  headerSafeArea: {
    backgroundColor: '#050505',
    paddingTop: Platform.OS === 'android' ? 48 : 0, 
    zIndex: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 6,
    opacity: 0.9,
  },
  headerButton: {
    padding: 8,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D4AF37',
    zIndex: 2,
  },

  /* Tab Bar (Fluid Island) */
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20,
    left: '15%',
    right: '15%',
    width: '70%',
    elevation: 0,
    backgroundColor: 'transparent',
    borderRadius: 100,
    height: 64,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  blurBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 100,
    overflow: 'hidden',
    backgroundColor: 'rgba(10, 10, 10, 0.6)',
  },
  tabIconContainer: {
    padding: 10,
    borderRadius: 24,
    marginTop: Platform.OS === 'android' ? 0 : 15,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  }
});
