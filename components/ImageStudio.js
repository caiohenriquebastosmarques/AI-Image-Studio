import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  Dimensions 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ImageStudio({ navigation }) {
  const [inputImage, setInputImage] = useState(null);
  const [editedImage, setEditedImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [currentEffect, setCurrentEffect] = useState(null);

  // Função para tirar uma foto
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua câmera para tirar fotos.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setInputImage(result.assets[0].uri);
      setEditedImage(null);
      setCurrentEffect(null);
    }
  };

  // Função para escolher uma imagem da galeria
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para selecionar imagens.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setInputImage(result.assets[0].uri);
      setEditedImage(null);
      setCurrentEffect(null);
    }
  };

  const resetStudio = () => {
    setInputImage(null);
    setEditedImage(null);
    setCurrentEffect(null);
  };

  const handleApplyEffect = async (effect) => {
    if (!inputImage) {
      Alert.alert('Atenção', 'Por favor, selecione uma imagem primeiro.');
      return;
    }

    setBusy(true);
    setCurrentEffect(effect);
    setEditedImage(null);

    try {
      // Convertendo a URI para blob
      const response = await fetch(inputImage);
      const blob = await response.blob();
      
      const formData = new FormData();
      formData.append('imagem', blob, 'image.jpg');
      formData.append('tema', effect);

      const apiResponse = await fetch('https://api-mural.onrender.com/api/editar-imagem', {
        method: 'POST',
        body: formData,
      });

      if (!apiResponse.ok) {
        throw new Error('Erro ao processar a imagem. Tente novamente.');
      }

      const result = await apiResponse.json();
      setEditedImage(result.novaImagemUrl);

    } catch (error) {
      console.error('Erro na requisição:', error);
      Alert.alert('Erro', 'Falha ao aplicar o efeito: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  const effects = [
    { name: 'ghibli', label: 'Estilo Ghibli', icon: 'brush' },
    { name: 'pixelart', label: 'Pixel Art', icon: 'grid' },
    { name: 'caderno de colorir', label: 'Desenho', icon: 'color-palette' },
    { name: 'cyberpunk', label: 'Cyberpunk', icon: 'hardware-chip' },
    { name: 'pistache', label: 'Pistache', icon: 'leaf' },
    { name: 'vintage', label: 'Vintage', icon: 'time' },
    { name: 'preto e branco', label: 'P&B', icon: 'contrast' }
  ];

  return (
    <LinearGradient
      colors={['#4A00E0', '#8E2DE2', '#000000']}
      style={styles.gradient}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Image Studio</Text>
        </View>

        <View style={styles.buttonGroup}>
          {/* Botão para escolher da galeria */}
          <TouchableOpacity 
            style={[styles.button, busy && styles.buttonDisabled]} 
            onPress={pickImage}
            disabled={busy}
          >
            <Ionicons name="image" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.buttonText}/>
          </TouchableOpacity>
          
          {/* Novo botão para tirar foto */}
          <TouchableOpacity 
            style={[styles.button, busy && styles.buttonDisabled]} 
            onPress={takePhoto}
            disabled={busy}
          >
            <Ionicons name="camera" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.buttonText}></Text>
          </TouchableOpacity>

          {/* Botão de resetar */}
          <TouchableOpacity 
            style={[styles.button, styles.resetButton, busy && styles.buttonDisabled]} 
            onPress={resetStudio}
            disabled={busy}
          >
            <Ionicons name="refresh" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Resetar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imagesContainer}>
          {inputImage && (
            <View style={styles.imageBox}>
              <Text style={styles.imageLabel}>Imagem Original</Text>
              <Image source={{ uri: inputImage }} style={styles.image} />
            </View>
          )}
          
          {busy && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.loadingText}>Aplicando efeito "{currentEffect}"...</Text>
            </View>
          )}

          {editedImage && (
            <View style={styles.imageBox}>
              <Text style={styles.imageLabel}>Imagem Editada</Text>
              <Image source={{ uri: editedImage }} style={styles.image} />
              <TouchableOpacity 
                style={styles.downloadButton}
                onPress={() => Alert.alert('Download', 'Funcionalidade em desenvolvimento')}
              >
                <Ionicons name="download" size={20} color="white" />
                <Text style={styles.downloadText}>Salvar Imagem</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {inputImage && (
          <View style={styles.effectsContainer}>
            <Text style={styles.effectsTitle}>Efeitos Disponíveis</Text>
            <View style={styles.effectsGrid}>
              {effects.map((effect) => (
                <TouchableOpacity
                  key={effect.name}
                  onPress={() => handleApplyEffect(effect.name)}
                  style={[
                    styles.effectButton,
                    busy && styles.effectButtonDisabled
                  ]}
                  disabled={busy}
                >
                  <Ionicons name={effect.icon} size={24} color="white" />
                  <Text style={styles.effectButtonText}>{effect.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {!inputImage && (
          <View style={styles.placeholderContainer}>
            <Ionicons name="images" size={60} color="rgba(255,255,255,0.3)" />
            <Text style={styles.placeholderText}>
              Selecione uma imagem ou tire uma foto para começar a editar
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
    marginTop: 10,
    position: 'relative',
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    padding: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 30,
    width: '100%',
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 100, 100, 0.3)',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  imagesContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  imageBox: {
    alignItems: 'center',
    marginBottom: 30,
    width: '100%',
    maxWidth: 400,
  },
  imageLabel: {
    color: 'white',
    fontSize: 18,
    marginBottom: 15,
    fontWeight: '600',
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 15,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  downloadText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: '500',
  },
  loadingContainer: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 15,
    fontStyle: 'italic',
  },
  effectsContainer: {
    width: '100%',
    marginBottom: 40,
  },
  effectsTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  effectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  effectButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    width: width / 3.5,
    minHeight: 90,
    justifyContent: 'center',
  },
  effectButtonDisabled: {
    opacity: 0.5,
  },
  effectButtonText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  placeholderText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 15,
    maxWidth: 250,
  },
});