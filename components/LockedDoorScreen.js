import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Animated, Pressable, StyleSheet, Text, View } from 'react-native';

// Définir l'URL de base pour l'API
// Pour un vrai appareil, cela devrait être l'adresse IP de votre serveur backend
// Exemple: const API_BASE_URL = 'http://192.168.1.100:8080/api/door';
const API_BASE_URL = 'http://10.0.2.2:8080/api/door'; // Pour l'émulateur Android

const LockedDoorScreen = () => {
  const [code, setCode] = useState('');
  const [doorStatus, setDoorStatus] = useState('Porte Verrouillée');
  const [isLoading, setIsLoading] = useState(false);
  const maxCodeLength = 4;
  const [doorAnimation] = useState(new Animated.Value(0));
  const [statusColor, setStatusColor] = useState('#d9534f'); // Rouge pour verrouillé

  const handleNumberPress = (num) => {
    if (code.length < maxCodeLength) {
      setCode(code + num);
    }
  };

  const handleDelete = () => {
    setCode(code.slice(0, -1));
  };

  const lockDoor = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (data.success) {
        // Animation de verrouillage
        Animated.timing(doorAnimation, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }).start();
        
        setDoorStatus('Porte Verrouillée');
        setStatusColor('#d9534f'); // Rouge
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (error) {
      Alert.alert('Erreur de connexion', 'Impossible de contacter le serveur');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour déverrouiller la porte
  const handleSubmit = async () => {
    if (code.length !== maxCodeLength) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/unlock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: code }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Animation de déverrouillage
        Animated.timing(doorAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }).start();
        
        setDoorStatus('Porte Déverrouillée');
        setStatusColor('#5cb85c'); // Vert
        
        // Réinitialiser le code après 2 secondes
        setTimeout(() => {
          setCode('');
        }, 2000);
      } else {
        Alert.alert('Code incorrect', data.message);
        setCode('');
      }
    } catch (error) {
      Alert.alert('Erreur de connexion', 'Impossible de contacter le serveur');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderKey = (num) => (
    <Pressable
      key={num}
      style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
      onPress={() => handleNumberPress(num)}
      disabled={isLoading}
    >
      <Text style={styles.keyText}>{num}</Text>
    </Pressable>
  );

  const doorStyle = {
    transform: [
      {
        scaleX: doorAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons 
          name={doorStatus === 'Porte Verrouillée' ? 'lock' : 'lock-open'} 
          size={40} 
          color={statusColor} 
        />
        <Text style={[styles.lockedText, { color: statusColor }]}>{doorStatus}</Text>
      </View>

      <Animated.View style={[styles.door, doorStyle]}>
        <MaterialIcons 
          name={doorStatus === 'Porte Verrouillée' ? 'lock' : 'lock-open'} 
          size={100} 
          color={statusColor} 
        />
      </Animated.View>

      <View style={styles.codeDisplay}>
        <Text style={styles.instructionText}>Entrez votre code à 4 chiffres</Text>
        <Text style={styles.codeText}>
          {code.split('').map(() => '•').join(' ')}
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#0066cc" style={styles.loader} />
      ) : (
        <View style={styles.keypad}>
          {['1', '2', '3'].map(renderKey)}
          {['4', '5', '6'].map(renderKey)}
          {['7', '8', '9'].map(renderKey)}
          <View style={styles.row}>
            <Pressable
              style={({ pressed }) => [
                styles.functionKey,
                pressed && styles.keyPressed,
              ]}
              onPress={handleDelete}
              disabled={isLoading}
            >
              <MaterialIcons name="backspace" size={24} color="#d9534f" />
            </Pressable>

            {renderKey('0')}

            <Pressable
              style={({ pressed }) => [
                styles.functionKey,
                code.length === maxCodeLength && styles.submitActive,
                pressed && code.length === maxCodeLength && styles.submitPressed,
              ]}
              onPress={handleSubmit}
              disabled={code.length !== maxCodeLength || isLoading}
            >
              <MaterialIcons
                name="check"
                size={24}
                color={code.length === maxCodeLength ? '#5cb85c' : '#ccc'}
              />
            </Pressable>
          </View>
        </View>
      )}

      {doorStatus === 'Porte Déverrouillée' && (
        <Pressable
          style={styles.lockButton}
          onPress={lockDoor}
          disabled={isLoading}
        >
          <Text style={styles.lockButtonText}>Verrouiller</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    padding: 20,
    paddingTop: Constants.statusBarHeight,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  lockedText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 10,
  },
  codeDisplay: {
    marginBottom: 20,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  codeText: {
    fontSize: 28,
    letterSpacing: 12,
    color: '#333',
    fontWeight: 'bold',
    minHeight: 40,
  },
  keypad: {
    width: '100%',
    maxWidth: 320,
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
  },
  key: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    margin: 5,
  },
  keyPressed: {
    backgroundColor: '#e0e0e0',
  },
  keyText: {
    fontSize: 26,
    color: '#333',
    fontWeight: '600',
  },
  functionKey: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
  },
  submitActive: {
    backgroundColor: '#e8f5e9',
  },
  submitPressed: {
    backgroundColor: '#c8e6c9',
  },
  door: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  loader: {
    marginVertical: 30,
  },
  lockButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 30,
    backgroundColor: '#d9534f',
    borderRadius: 25,
  },
  lockButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default LockedDoorScreen;