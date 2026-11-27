import { StyleSheet } from "react-native";

export const Color:string='#3b82f6'

export const form = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    maxHeight:'70%',
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginVertical:10, 
    paddingVertical:20
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginVertical: 6,
    borderRadius: 8,
    padding: 10
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    marginBottom:30
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  }
});

export const estilos = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginVertical: 6,
    borderRadius: 8,
    padding: 10
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  }
});

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  reloadButtonContainer: {
    width: '95%',
    alignSelf: 'center', // Centraliza o container do botão
    marginVertical: 10,
  },
  reloadButton: {
    borderRadius: 16, // Mais arredondado
    width: '100%',
    padding: 12, // Um pouco menos de padding para não ser tão grande
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6', // Cor azul mais consistente com Tailwind bg-blue-600
  },
  reloadButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  notificationItem: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8, // Um pouco menos arredondado
    marginVertical: 4, // Margem menor entre os itens
    width: '100%',
    flexWrap: 'wrap',
    alignSelf: 'center', // Garante que o item ocupe a largura total disponível
  },
  notificationSeen: {
    backgroundColor: '#e0f2fe', // bg-blue-100
  },
  notificationUnseen: {
    backgroundColor: '#93c5fd', // bg-blue-300
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937', // text-gray-800
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#4b5563', // text-gray-600
  },
  notificationTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 5,
    textAlign: 'right', // Alinha a hora à direita
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50, // Espaçamento do topo
  },
  emptyListText: {
    fontSize: 16,
    color: '#777',
  },
});