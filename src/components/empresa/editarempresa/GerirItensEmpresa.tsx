import { DialogGerenciarItem } from '@/components/empresa/editarempresa/DialogGerenciarItem'
import { ListaItensGerenciavel } from '@/components/empresa/editarempresa/ListaItensGerenciavel'
import { ScrollView, View } from 'react-native'



const ItemsEmpresa = ({tipo, id}:{tipo:'produto'|'servico', id:string}) => {
    const carregar=async () => {}

  return (
        <ScrollView style={{paddingBottom:20, marginBottom:30}}>
          <DialogGerenciarItem id={id.toString().trim()} tipoPadrao={tipo} onSuccess={carregar} />
          <View style={{height:20}} />
          <ListaItensGerenciavel idEmpresa={id.toString().trim()} tipoFiltro={tipo} />
        </ScrollView>
  )
}

export default ItemsEmpresa