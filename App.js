import React, { useState, useEffect } from 'react';
import { 
    StyleSheet, 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    Alert, 
    FlatList,
    ImageBackground,
    Modal,
} from 'react-native';

const apiUrl = 'https://api-mural.onrender.com/recados';
const backgroundImage = { uri: 'https://i.pinimg.com/736x/b9/f6/b4/b9f6b4422e46238114cba0d8a4472052.jpg' };

const App = () => {
    const [recados, setRecados] = useState([]);
    const [autor, setAutor] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [ordenadoPorAutor, setOrdenadoPorAutor] = useState(false);

    useEffect(() => {
        buscarRecados();
    }, []);

    const buscarRecados = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`Erro de rede! Status: ${response.status}`);
            }
            const dados = await response.json();
            setRecados(dados);
        } catch (error) {
            console.error("Falha ao carregar os recados:", error);
            Alert.alert("Erro", "Não foi possível carregar os recados. Tente novamente mais tarde.");
        }
    };

    const handleAdicionarRecado = async () => {
        if (!autor.trim() || !mensagem.trim()) {
            Alert.alert("Atenção", "Por favor, preencha seu nome e a mensagem.");
            return;
        }

        setCarregando(true);

        try {
            const novoRecado = { autor, mensagem };
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(novoRecado)
            });

            if (!response.ok) {
                throw new Error(`Falha ao adicionar o recado. Status: ${response.status}`);
            }

            Alert.alert("Sucesso!", "Seu recado foi publicado no mural.");
            setAutor('');
            setMensagem('');
            setModalVisible(false);
            buscarRecados();
        } catch (error) {
            console.error("Erro ao adicionar recado:", error);
            Alert.alert("Erro", "Não foi possível enviar seu recado. Tente novamente.");
        } finally {
            setCarregando(false);
        }
    };

    const handleOrdenarPorAutor = () => {
        const recadosOrdenados = [...recados].sort((a, b) => {
            const autorA = a.autor.toLowerCase();
            const autorB = b.autor.toLowerCase();
            if (autorA < autorB) return -1;
            if (autorA > autorB) return 1;
            return 0;
        });
        setRecados(recadosOrdenados);
        setOrdenadoPorAutor(true);
    };

    const renderRecado = ({ item }) => {
        const dataFormatada = new Date(item.data_criacao).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return (
            <View style={styles.postItCard}>
                <View style={styles.pin} />
                <Text style={styles.autor}>{item.autor}</Text>
                <Text style={styles.mensagem}>{item.mensagem}</Text>
                <Text style={styles.data}>Postado em: {dataFormatada}</Text>
            </View>
        );
    };

    return (
        <ImageBackground source={backgroundImage} style={styles.background}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Mural de Recados</Text>
                    <TouchableOpacity onPress={handleOrdenarPorAutor} style={styles.btnOrdenar}>
                        <Text style={styles.btnOrdenarText}>Organizar por Autor</Text>
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={recados}
                    renderItem={renderRecado}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listaRecados}
                />

                <TouchableOpacity style={styles.btnAdicionar} onPress={() => setModalVisible(true)}>
                    <Text style={styles.btnAdicionarText}>+</Text>
                </TouchableOpacity>

                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Adicionar Recado</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Seu nome"
                                value={autor}
                                onChangeText={setAutor}
                            />
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Digite seu recado aqui..."
                                value={mensagem}
                                onChangeText={setMensagem}
                                multiline
                            />
                            <TouchableOpacity
                                style={[styles.btnPublicar, carregando && styles.btnDisabled]}
                                onPress={handleAdicionarRecado}
                                disabled={carregando}
                            >
                                <Text style={styles.btnPublicarText}>{carregando ? "Enviando..." : "Publicar Recado"}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.btnFechar} onPress={() => setModalVisible(false)}>
                                <Text style={styles.btnFecharText}>Fechar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#e91e63',
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 3,
    },
    btnOrdenar: {
        backgroundColor: '#c2185b',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        elevation: 3,
    },
    btnOrdenarText: {
        color: 'white',
        fontWeight: 'bold',
    },
    listaRecados: {
        paddingBottom: 80,
    },
    postItCard: {
        backgroundColor: '#f8bbd0',
        padding: 20,
        borderRadius: 5,
        marginBottom: 15,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    pin: {
        width: 15,
        height: 15,
        borderRadius: 10,
        backgroundColor: '#d81b60',
        position: 'absolute',
        top: -7,
        left: '50%',
        zIndex: 1,
        transform: [{ translateX: -7.5 }],
        elevation: 4,
    },
    autor: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ad1457',
        borderBottomWidth: 1,
        borderBottomColor: '#e18aaa',
        paddingBottom: 5,
        marginBottom: 5,
    },
    mensagem: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
        marginBottom: 10,
    },
    data: {
        fontSize: 12,
        fontStyle: 'italic',
        color: '#777',
    },
    btnAdicionar: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#e91e63',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
    },
    btnAdicionarText: {
        color: 'white',
        fontSize: 40,
        lineHeight: 40,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        padding: 20,
        borderRadius: 10,
        width: '90%',
        maxWidth: 400,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#e91e63',
        marginBottom: 15,
        textAlign: 'center',
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    btnPublicar: {
        backgroundColor: '#e91e63',
        padding: 12,
        borderRadius: 5,
        alignItems: 'center',
        marginBottom: 10,
    },
    btnPublicarText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    btnDisabled: {
        backgroundColor: '#c2185b',
    },
    btnFechar: {
        backgroundColor: '#f4f4f4',
        padding: 12,
        borderRadius: 5,
        alignItems: 'center',
    },
    btnFecharText: {
        color: '#555',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default App;