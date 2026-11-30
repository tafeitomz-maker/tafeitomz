import limpeza from "../../assets/limpeza.jpg";
import canalizacao from "../../assets/canalizador.jpg";
import eletricidade from "../../assets/eletricista.jpg";
import jardinagem from "../../assets/jardineiro.jpg";
import pintura from "../../assets/pintura.jpg";
import mudancas from "../../assets/mudancas.jpg";
import manutencao from "../../assets/manutencao.jpg";
import maoDeObra from "../../assets/mao-de-obra.jpg";

// Landing catalogue only: request categories and portal logic remain unchanged.
export const landingServices = [
  { name: "Limpeza", description: "Casa a brilhar, do quintal à cozinha.", image: limpeza, alt: "Profissional a limpar uma cozinha", group: "Dentro de casa", available: true },
  { name: "Canalização", description: "Torneira a pingar? Chamamos quem resolve.", image: canalizacao, alt: "Canalizador a reparar um lavatório", group: "Dentro de casa", available: true },
  { name: "Eletricidade", description: "Tomadas, luzes e instalações em boas mãos.", image: eletricidade, alt: "Eletricista a instalar uma tomada", group: "Dentro de casa", available: true },
  { name: "Jardinagem", description: "O seu quintal também merece um mimo.", image: jardinagem, alt: "Jardineiro a trabalhar num jardim", group: "Quintal e mudanças", available: true },
  { name: "Pintura", description: "Uma nova cor, uma casa com outra vida.", image: pintura, alt: "Pintor a pintar uma parede com rolo", group: "Dentro de casa", available: true },
  { name: "Mudanças", description: "Da casa antiga à nova, sem tanta confusão.", image: mudancas, alt: "Equipa de mudanças a transportar um sofá", group: "Quintal e mudanças", available: true },
  { name: "Manutenção", description: "Aqueles arranjos que ficam sempre para amanhã.", image: manutencao, alt: "Profissional a reparar a dobradiça de um armário", group: "Dentro de casa", available: true },
  { name: "Mão de obra", description: "Uma força para carregar, descarregar e ajudar.", image: maoDeObra, alt: "Trabalhadores a descarregar caixas num quintal", group: "Quintal e mudanças", available: true },
] as const;