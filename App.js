import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  TextInput
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {

  /* ===== STATES ===== */
  const [users, setUsers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFavOnly, setShowFavOnly] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');

  /* ===== EFFECT ===== */
  useEffect(() => {
    loadData();
  }, []);

  /* ===== DATA LOADING ===== */
  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        'https://jsonplaceholder.typicode.com/users'
      );
      setUsers(response.data);

      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données');
    } finally {
      setIsLoading(false);
    }
  };

  /* ===== FAVORITES ===== */
  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        newFavorites = [...favorites, userId];
      }

      setFavorites(newFavorites);
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(newFavorites)
      );
    } catch (error) {
      console.error('Erreur AsyncStorage', error);
    }
  };

  /* ===== CLEAR STORAGE ===== */
  const clearAll = async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      setFavorites([]);
      Alert.alert('Succès', 'Favoris supprimés');
    } catch (error) {
      console.error(error);
    }
  };

  /* ===== API POST ===== */
  const addFakeUser = async () => {
    if (!newName || !newEmail) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    try {
      const response = await axios.post(
        'https://jsonplaceholder.typicode.com/users',
        {
          name: newName,
          email: newEmail
        }
      );

      setUsers([...users, response.data]);
      setNewName('');
      setNewEmail('');
    } catch (error) {
      Alert.alert('Erreur', 'Ajout impossible');
    }
  };

  /* ===== FILTER ===== */
  const displayedUsers = showFavOnly
    ? users.filter(u => favorites.includes(u.id))
    : users;

  /* ===== RENDER ITEM ===== */
  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);

    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[
            styles.favButton,
            isFav ? styles.favActive : styles.favInactive
          ]}
        >
          <Text style={styles.favText}>
            {isFav ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  /* ===== UI ===== */
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      {/* FORMULAIRE */}
      <View style={styles.form}>
        <TextInput
          placeholder="Nom"
          value={newName}
          onChangeText={setNewName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={newEmail}
          onChangeText={setNewEmail}
          style={styles.input}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addFakeUser}>
          <Text style={styles.btnText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {/* ACTIONS */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setShowFavOnly(!showFavOnly)}
        >
          <Text>
            {showFavOnly ? 'Afficher tout' : 'Afficher favoris'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.danger]}
          onPress={clearAll}
        >
          <Text>Effacer tout</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" />
          <Text>Chargement...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </SafeAreaView>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  header: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },

  form: { marginBottom: 10 },
  input: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6
  },
  addBtn: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  btnText: { color: '#fff', fontWeight: 'bold' },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10
  },
  actionBtn: {
    backgroundColor: '#ddd',
    padding: 10,
    borderRadius: 8
  },
  danger: { backgroundColor: '#f8d7da' },

  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  name: { fontSize: 16, fontWeight: 'bold' },
  email: { color: '#666' },

  favButton: { padding: 8, borderRadius: 20 },
  favActive: { backgroundColor: '#fff3cd' },
  favInactive: { backgroundColor: '#eee' },
  favText: { fontSize: 22 }
});
