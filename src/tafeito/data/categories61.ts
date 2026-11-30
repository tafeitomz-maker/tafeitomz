export type CategoryGroup =
  | "Casa e manutenção"
  | "Agricultura e Jardim"
  | "Construção"
  | "Transporte"
  | "Serviços pessoais"
  | "Tecnologia"
  | "Comércio e Negócios"
  | "Eventos"
  | "Saúde e Bem-Estar"
  | "Educação e Explicações"
  | "Burocracia e Despachantes"
  | "Segurança e Vigilância"
  | "Animais de Estimação (Pets)"
  | "Auto e Motorista";

export interface ServiceCategoryItem {
  id: string;
  name: string;
  group: CategoryGroup;
  basePriceMt: number;
  priceUnit: "/h" | "/dia" | "/turno" | "";
  priceLabel: string;
  typicalDuration: string;
  unitLabel: string;
  minQty: number;
  maxQty: number;
  includes: string[];
  excludes: string[];
}

function makeItem(
  id: string,
  name: string,
  group: CategoryGroup,
  basePriceMt: number,
  priceUnit: "/h" | "/dia" | "/turno" | "",
  typicalDuration: string,
  unitLabel = priceUnit === "/h"
    ? "Horas"
    : priceUnit === "/dia"
      ? "Dias"
      : priceUnit === "/turno"
        ? "Turnos"
        : "Serviços",
  minQty = 1,
  maxQty = priceUnit === "/h" ? 8 : 5,
  includes?: string[],
  excludes?: string[],
): ServiceCategoryItem {
  return {
    id,
    name,
    group,
    basePriceMt,
    priceUnit,
    priceLabel: `desde ${basePriceMt} MT${priceUnit}`,
    typicalDuration,
    unitLabel,
    minQty,
    maxQty,
    includes: includes ?? [
      "Mão de obra qualificada no local",
      "Avaliação inicial e limpeza básica da área",
      "Garantia de conclusão conforme combinado",
    ],
    excludes: excludes ?? [
      "Materiais de substituição ou peças novas",
      "Taxas de condomínio ou estacionamento",
    ],
  };
}

export const ALL_61_CATEGORIES: ServiceCategoryItem[] = [
  // Casa e manutenção (17)
  makeItem("limpeza-domestica", "Limpeza doméstica", "Casa e manutenção", 150, "/h", "2–4 horas", "Horas", 2, 8, [
    "Limpeza de chão, pó, cozinha e casas de banho",
    "Organização geral das divisões combinadas",
  ], [
    "Produtos químicos industriais específicos",
    "Limpeza de fachadas em altura",
  ]),
  makeItem("limpeza-pos-obra", "Limpeza pós-obra", "Casa e manutenção", 800, "", "4–8 horas", "Divisões", 1, 10),
  makeItem("canalizacao", "Canalização", "Casa e manutenção", 350, "", "1–3 horas", "Pontos de reparação"),
  makeItem("eletricidade", "Eletricidade", "Casa e manutenção", 400, "", "1–3 horas", "Pontos / circuitos"),
  makeItem("ar-condicionado", "Ar condicionado", "Casa e manutenção", 500, "", "1–2 horas", "Unidades AC", 1, 6, [
    "Limpeza de filtros, unidade interior e verificação de gás",
    "Teste de arrefecimento e drenagem",
  ], [
    "Recarga completa de gás refrigerante (orçamentada à parte)",
    "Peças eletrónicas de substituição",
  ]),
  makeItem("pintura", "Pintura", "Casa e manutenção", 250, "/h", "4–8 horas", "Horas", 2, 10),
  makeItem("manutencao-geral", "Manutenção geral", "Casa e manutenção", 200, "/h", "2–4 horas", "Horas", 1, 8),
  makeItem("serralharia", "Serralharia e fechaduras", "Casa e manutenção", 400, "", "1–2 horas", "Portas / fechaduras"),
  makeItem("carpintaria", "Carpintaria e móveis", "Casa e manutenção", 350, "", "2–4 horas", "Peças / móveis"),
  makeItem("desinfestacao", "Desinfestação e pragas", "Casa e manutenção", 800, "", "1–2 horas", "Divisões", 1, 10),
  makeItem("vidracaria", "Vidraçaria e alumínio", "Casa e manutenção", 450, "", "1–3 horas", "Janelas / portas"),
  makeItem(
    "reparacao-eletrodomesticos",
    "Reparação de eletrodomésticos (geleiras, fogões, máquinas)",
    "Casa e manutenção",
    450,
    "",
    "1–3 horas",
    "Aparelhos",
  ),
  makeItem(
    "tanques-agua-bombas",
    "Instalação e limpeza de tanques de água / bombas",
    "Casa e manutenção",
    500,
    "",
    "2–4 horas",
    "Equipamentos",
  ),
  makeItem(
    "geradores-solares",
    "Instalação e manutenção de geradores / inversores / painéis solares",
    "Casa e manutenção",
    800,
    "",
    "2–5 horas",
    "Sistemas",
  ),
  makeItem(
    "cerca-eletrica-portao",
    "Reparação de cerca elétrica e portão automático",
    "Casa e manutenção",
    600,
    "",
    "1–3 horas",
    "Serviços",
  ),
  makeItem(
    "fossas-desentupimento",
    "Limpeza de fossas sépticas e desentupimento",
    "Casa e manutenção",
    1000,
    "",
    "1–3 horas",
    "Serviços",
  ),
  makeItem(
    "estofador-limpeza-sofas",
    "Estofador e limpeza de sofás/colchões ao domicílio",
    "Casa e manutenção",
    600,
    "",
    "2–4 horas",
    "Peças",
  ),

  // Agricultura e Jardim (5)
  makeItem("jardinagem", "Jardinagem", "Agricultura e Jardim", 150, "/h", "2–5 horas", "Horas", 2, 8, [
    "Corte de relva, poda ligeira e limpeza de canteiros",
    "Remoção de folhas secas no quintal",
  ], [
    "Remoção de árvores de grande porte",
    "Compra de plantas, adubos ou terra",
  ]),
  makeItem("poda-arvores", "Poda de árvores", "Agricultura e Jardim", 500, "", "2–4 horas", "Árvores"),
  makeItem("horta-caseira", "Montagem de horta", "Agricultura e Jardim", 300, "/h", "3–5 horas", "Horas"),
  makeItem("sistema-rega", "Sistema de rega", "Agricultura e Jardim", 450, "", "2–4 horas", "Zonas"),
  makeItem("limpeza-terreno", "Limpeza de terreno / machamba", "Agricultura e Jardim", 200, "/h", "4–8 horas", "Horas", 2, 10),

  // Construção (8)
  makeItem("carregamento-cimento", "Carregamento de cimento", "Construção", 350, "/dia", "Dia completo", "Dias", 1, 7, [
    "Carga e descarga manual de sacos de cimento e materiais",
    "Arrumação segura no estaleiro ou armazém",
  ], [
    "Transporte em camião",
    "Equipamento de elevação mecânica",
  ]),
  makeItem("mao-de-obra-geral", "Mão de obra geral", "Construção", 350, "/dia", "Dia completo", "Dias", 1, 7, [
    "Apoio físico para carregar, descarregar e limpar obra",
    "Auxílio direto às equipas no local",
  ], [
    "Ferramentas elétricas especializadas",
    "Transporte de entulho fora do local",
  ]),
  makeItem("pedreiro", "Pedreiro e alvenaria", "Construção", 350, "/h", "4–8 horas", "Horas", 2, 10),
  makeItem("ladrilho", "Assentamento de mosaico / ladrilho", "Construção", 450, "", "4–8 horas", "Divisões"),
  makeItem("gesso-teto", "Gesso e teto falso", "Construção", 500, "", "4–8 horas", "Divisões"),
  makeItem("impermeabilizacao", "Impermeabilização de placa", "Construção", 600, "", "3–6 horas", "Zonas"),
  makeItem("soldadura", "Soldadura e portões", "Construção", 450, "", "2–4 horas", "Trabalhos"),
  makeItem("demolicao-entulho", "Demolição e remoção de entulho", "Construção", 300, "/h", "3–6 horas", "Horas"),

  // Transporte (5)
  makeItem("mudancas-residenciais", "Mudanças residenciais", "Transporte", 1200, "", "2–5 horas", "Viagens"),
  makeItem("transporte-cargas", "Transporte de cargas ligeiras", "Transporte", 600, "", "1–3 horas", "Viagens"),
  makeItem("entregas-express", "Entregas e estafeta", "Transporte", 250, "", "30–90 min", "Entregas"),
  makeItem("frete-materiais", "Frete de materiais de construção", "Transporte", 900, "", "1–3 horas", "Viagens"),
  makeItem("reboque-ligeiro", "Reboque e assistência", "Transporte", 1500, "", "1–2 horas", "Serviços"),

  // Serviços pessoais (7)
  makeItem("lavandaria-engomadoria", "Lavandaria e engomadoria", "Serviços pessoais", 180, "/h", "2–4 horas", "Horas"),
  makeItem("costura-arranjos", "Costura e arranjos de roupa", "Serviços pessoais", 250, "", "1–2 horas", "Peças"),
  makeItem("cabeleireiro-domicilio", "Cabeleireiro e tranças ao domicílio", "Serviços pessoais", 500, "", "2–4 horas", "Serviços"),
  makeItem("barbeiro-domicilio", "Barbeiro ao domicílio", "Serviços pessoais", 350, "", "45–60 min", "Cortes"),
  makeItem("manicure-pedicure", "Manicure e pedicure", "Serviços pessoais", 400, "", "1–2 horas", "Sessões"),
  makeItem("cozinheiro-casa", "Cozinheiro(a) ao domicílio", "Serviços pessoais", 350, "/h", "3–5 horas", "Horas"),
  makeItem("ama-cuidados", "Apoio e cuidados infantis", "Serviços pessoais", 200, "/h", "3–8 horas", "Horas"),

  // Tecnologia (7)
  makeItem("reparacao-pc", "Reparação de computadores", "Tecnologia", 500, "", "1–2 horas", "Equipamentos"),
  makeItem("redes-wifi", "Instalação de Wi-Fi e redes", "Tecnologia", 450, "", "1–2 horas", "Pontos"),
  makeItem("camaras-cctv", "Câmaras de segurança (CCTV)", "Tecnologia", 800, "", "2–5 horas", "Câmaras"),
  makeItem("antena-tv", "Instalação de TV e descodificador", "Tecnologia", 350, "", "1–2 horas", "Aparelhos"),
  makeItem("reparacao-telemovel", "Assistência a telemóveis", "Tecnologia", 400, "", "1–2 horas", "Aparelhos"),
  makeItem("automacao-residencial", "Domótica e fechaduras digitais", "Tecnologia", 700, "", "2–4 horas", "Equipamentos"),
  makeItem(
    "tinteiros-impressoras",
    "Recarga de tinteiros e reparação de impressoras",
    "Tecnologia",
    400,
    "",
    "1–2 horas",
    "Equipamentos",
  ),

  // Comércio e Negócios (6)
  makeItem("montagem-loja", "Montagem e prateleiras de loja", "Comércio e Negócios", 400, "", "2–5 horas", "Módulos"),
  makeItem("inventario-stock", "Apoio em inventário e stock", "Comércio e Negócios", 200, "/h", "3–6 horas", "Horas"),
  makeItem("limpeza-comercial", "Limpeza de escritórios e lojas", "Comércio e Negócios", 180, "/h", "2–5 horas", "Horas"),
  makeItem("sinaletica-vinil", "Aplicação de vinil e letreiros", "Comércio e Negócios", 500, "", "1–3 horas", "Painéis"),
  makeItem("promocao-panfletos", "Apoio promocional e entregas", "Comércio e Negócios", 180, "/h", "3–6 horas", "Horas"),
  makeItem(
    "contabilidade-pme",
    "Contabilidade e fecho de contas para pequenas empresas",
    "Comércio e Negócios",
    1500,
    "",
    "Serviço mensal / pontual",
    "Serviços",
  ),

  // Eventos (9)
  makeItem("fotografia-evento", "Fotografia de eventos", "Eventos", 1500, "", "3–6 horas", "Eventos"),
  makeItem("decoracao-festas", "Decoração de festas", "Eventos", 1200, "", "2–5 horas", "Eventos"),
  makeItem("garcom-empregado", "Empregado de mesa / Garçom", "Eventos", 250, "/h", "4–8 horas", "Horas"),
  makeItem("som-dj", "Som e DJ", "Eventos", 1800, "", "4–6 horas", "Eventos"),
  makeItem("tendas-cadeiras", "Montagem de tendas e cadeiras", "Eventos", 600, "", "2–4 horas", "Conjuntos"),
  makeItem("catering-churrasco", "Churrasqueiro e apoio de cozinha", "Eventos", 500, "/h", "3–6 horas", "Horas"),
  makeItem("mestre-cerimonias", "Mestre de cerimónias (MC) / Animador", "Eventos", 1500, "", "3–6 horas", "Eventos"),
  makeItem("catering-salgadinhos", "Catering e confeção de salgadinhos / bolos", "Eventos", 1000, "", "Encomenda", "Pacotes"),
  makeItem("aluguer-loica", "Aluguer e montagem de loiça / copos", "Eventos", 500, "", "Por evento", "Conjuntos"),

  // Saúde e Bem-Estar (5)
  makeItem("fisioterapia-domicilio", "Fisioterapia ao domicílio", "Saúde e Bem-Estar", 900, "", "1 hora", "Sessões"),
  makeItem("enfermagem-casa", "Cuidados de enfermagem em casa", "Saúde e Bem-Estar", 700, "", "1–2 horas", "Visitas"),
  makeItem("massagem-relaxante", "Massagem terapêutica", "Saúde e Bem-Estar", 800, "", "1 hora", "Sessões"),
  makeItem("personal-trainer", "Treinador pessoal (Personal Trainer)", "Saúde e Bem-Estar", 500, "/h", "1 hora", "Horas"),
  makeItem("apoio-idosos", "Acompanhamento de idosos", "Saúde e Bem-Estar", 250, "/h", "4–8 horas", "Horas"),

  // Educação e Explicações (3)
  makeItem(
    "explicador-domicilio",
    "Explicador ao domicílio (Ensino Primário e Secundário)",
    "Educação e Explicações",
    250,
    "/h",
    "1–2 horas",
    "Horas",
  ),
  makeItem(
    "aulas-linguas",
    "Aulas de Inglês ou Português para estrangeiros",
    "Educação e Explicações",
    400,
    "/h",
    "1–2 horas",
    "Horas",
  ),
  makeItem(
    "aulas-conducao",
    "Aulas de condução (reforço para encartados)",
    "Educação e Explicações",
    400,
    "/h",
    "1–2 horas",
    "Horas",
  ),

  // Burocracia e Despachantes (2)
  makeItem(
    "despachante-documentos",
    "Despachante / Trâmite de documentos (BI, Passaporte, NUIT, Registos)",
    "Burocracia e Despachantes",
    500,
    "",
    "Conforme trâmite",
    "Processos",
  ),
  makeItem(
    "despachante-aduaneiro",
    "Despachante aduaneiro / Levantamento de encomendas",
    "Burocracia e Despachantes",
    800,
    "",
    "Conforme processo",
    "Processos",
  ),

  // Segurança e Vigilância (1)
  makeItem(
    "guarda-seguranca",
    "Guarda / Segurança para eventos ou residências (temporário)",
    "Segurança e Vigilância",
    500,
    "/turno",
    "Turno de 8–12h",
    "Turnos",
  ),

  // Animais de Estimação (Pets) (2)
  makeItem(
    "veterinario-domicilio",
    "Veterinário ao domicílio (vacinas e consultas)",
    "Animais de Estimação (Pets)",
    800,
    "",
    "30–60 min",
    "Consultas",
  ),
  makeItem(
    "banho-tosquia-caes",
    "Banho, tosquia e passeio de cães",
    "Animais de Estimação (Pets)",
    350,
    "",
    "1–2 horas",
    "Animais",
  ),

  // Auto e Motorista (6)
  makeItem("motorista-particular", "Motorista particular (à hora)", "Auto e Motorista", 300, "/h", "2–8 horas", "Horas"),
  makeItem("motorista-viagem", "Motorista para viagem", "Auto e Motorista", 1500, "", "Dia completo", "Dias"),
  makeItem("lavagem-auto-domicilio", "Lavagem de viatura ao domicílio", "Auto e Motorista", 350, "", "1 hora", "Viaturas"),
  makeItem("mecanico-emergencia", "Mecânico ligeiro ao domicílio", "Auto e Motorista", 600, "", "1–2 horas", "Diagnósticos"),
  makeItem(
    "bate-chapa-pintura",
    "Bate-chapa e pintura automóvel (pequenos retoques)",
    "Auto e Motorista",
    1000,
    "",
    "2–5 horas",
    "Peças / zonas",
  ),
  makeItem(
    "eletricista-auto",
    "Eletricista auto ao domicílio (bateria, motor de arranque)",
    "Auto e Motorista",
    500,
    "",
    "1–2 horas",
    "Diagnósticos",
  ),
];

const groupOrder: CategoryGroup[] = [
  "Casa e manutenção",
  "Agricultura e Jardim",
  "Construção",
  "Transporte",
  "Serviços pessoais",
  "Tecnologia",
  "Comércio e Negócios",
  "Eventos",
  "Saúde e Bem-Estar",
  "Educação e Explicações",
  "Burocracia e Despachantes",
  "Segurança e Vigilância",
  "Animais de Estimação (Pets)",
  "Auto e Motorista",
];

export const CATEGORY_GROUPS: { name: CategoryGroup; count: number }[] = groupOrder.map((name) => ({
  name,
  count: ALL_61_CATEGORIES.filter((item) => item.group === name).length,
}));
