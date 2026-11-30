import { X } from "lucide-react";
import { Button } from "../ui/button";

export type LegalDocType = "terms" | "privacy" | null;

interface LegalModalProps {
  doc: LegalDocType;
  onClose: () => void;
  onAccept?: (doc: Exclude<LegalDocType, null>) => void;
}

const privacyRows: [string, string][] = [
  [
    "Nome, número de telemóvel, email (opcional) e palavra-passe (guardada cifrada)",
    "Criar e proteger a conta; verificar o número por SMS.",
  ],
  [
    "Localização do cliente: o local do serviço",
    "Calcular o preço e encontrar profissionais próximos. A morada exata só é mostrada ao profissional que aceita.",
  ],
  [
    "Localização do profissional (precisa)",
    "Enquanto está disponível: encontrar pedidos perto. Durante um serviço, desde que toca em «Estou a caminho» até chegar, também com a app em segundo plano: mostrar ao cliente a chegada e confirmar que chegou ao local. A partilha em tempo real termina à chegada. Durante a execução, a app regista pontos de localização espaçados (por omissão, um por minuto) e a posição no momento de cada passo (chegada, início, fotos, pedido de conclusão), para confirmar que o serviço foi feito no local.",
  ],
  [
    "Provas do serviço: fotos e vídeos curtos tirados com a câmara pelo profissional (antes, durante e depois), lista de tarefas, códigos de início e de conclusão e registo de cada passo com data, hora e dispositivo",
    "Confirmar a presença, o início e a conclusão do serviço, proteger cliente e profissional e resolver disputas. Os códigos são guardados cifrados. Os clientes podem juntar fotos a uma disputa.",
  ],
  [
    "Pedidos, mensagens de suporte, avaliações e disputas",
    "Prestar o serviço, resolver problemas e manter a confiança na plataforma.",
  ],
  [
    "Carregamentos da carteira (profissionais): número M-Pesa, valor, estado",
    "Processar pagamentos e manter o registo contabilístico.",
  ],
  [
    "Documento de identificação (profissionais): fotografia do BI ou passaporte, tipo, número, nome, data de nascimento e validade",
    "Verificar a identidade antes de receber pedidos. Os dados são lidos automaticamente nos nossos servidores e o profissional confirma-os ou corrige-os; a equipa compara-os com a fotografia.",
  ],
  [
    "CV e certificados (profissionais, opcional)",
    "Verificar a experiência e as certificações exigidas por alguns serviços e mostrar um selo no perfil.",
  ],
  [
    "Respostas às perguntas de cada serviço e adicionais escolhidos (clientes)",
    "Descrever o trabalho ao profissional e calcular a estimativa.",
  ],
  [
    "Aceitação dos Termos e desta política: versão aceite, data, endereço IP e versão da app",
    "Provar qual a versão aceite e pedir nova aceitação quando os documentos mudam.",
  ],
  ["Sugestões de novos serviços", "Avaliar que serviços acrescentar à TáFeito."],
  [
    "Estatísticas de visitas do site e da Web App: identificador aleatório do navegador, páginas vistas, botões tocados, origem da visita (anúncio, campanha ou site de onde veio) e tipo de dispositivo, sistema e navegador. Não guardamos o endereço IP nem usamos cookies de terceiros. Com «Do Not Track» ou «Global Privacy Control» ligados, não recolhemos nada.",
    "Saber de onde vêm as visitas (por exemplo, que anúncios funcionam) e melhorar o site e a app. Ao entrar na Web App com a sua conta, a origem da primeira visita fica associada à conta.",
  ],
  [
    "Dias em que usou a app e em que plataforma (Android, iPhone ou Web App)",
    "Contar utilizadores ativos e decidir onde investir (por exemplo, na versão iPhone).",
  ],
  [
    "Identificador do dispositivo e token de notificações",
    "Enviar notificações e prevenir fraude (por exemplo, várias contas no mesmo dispositivo).",
  ],
];

export function LegalModal({ doc, onClose, onAccept }: LegalModalProps) {
  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 id="legal-modal-title" className="text-xl font-extrabold tracking-tight">
            {doc === "terms" ? "Termos e Condições" : "Política de privacidade"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar">
            <X className="size-5" />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-muted-foreground">
          {doc === "terms" ? (
            <>
              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">O que é a TáFeito</h3>
                <p>
                  A TáFeito liga clientes que precisam de um serviço em casa (limpeza, canalização, eletricidade, entre
                  outros) a profissionais independentes. A TáFeito não presta os serviços: cada serviço é acordado entre
                  o cliente e o profissional.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Conta</h3>
                <p>
                  É responsável pelos dados da sua conta e por manter a palavra-passe segura. Cada pessoa pode ter uma
                  conta. Contas com informação falsa podem ser suspensas.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-bold text-foreground">Preços e pagamentos</h3>
                <p>
                  O preço mostrado antes de confirmar é uma estimativa, calculada a partir do tipo de serviço, duração,
                  distância e horário.
                </p>
                <p>
                  O cliente paga o serviço diretamente ao profissional (dinheiro ou M-Pesa). A TáFeito não cobra
                  comissão ao cliente.
                </p>
                <p>
                  O profissional paga um custo fixo por cada serviço que aceita, debitado da carteira TáFeito, carregada
                  por M-Pesa. O custo é mostrado antes de aceitar.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Cancelamentos</h3>
                <p>
                  O cliente pode cancelar enquanto procura profissional e, depois da aceitação, nas condições indicadas
                  na app. Um profissional que desista de um serviço aceite pode ser penalizado.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Conduta</h3>
                <p>
                  Clientes e profissionais comprometem-se a tratar-se com respeito, a cumprir o combinado e a não usar a
                  plataforma para fins ilegais. As avaliações devem ser honestas.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Problemas e disputas</h3>
                <p>
                  Se um serviço correr mal, abra uma disputa na app. A equipa TáFeito analisa cada caso e pode devolver
                  o custo ao profissional ou tomar medidas sobre a conta envolvida.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Responsabilidade</h3>
                <p>
                  A TáFeito verifica a identidade dos profissionais, mas não garante o resultado de cada serviço, que é
                  da responsabilidade do profissional que o presta.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Alterações</h3>
                <p>Podemos atualizar estes termos. Alterações importantes serão comunicadas na app.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Contacto</h3>
                <p>
                  <a href="mailto:tafeitomz@gmail.com" className="font-semibold text-primary hover:underline">
                    tafeitomz@gmail.com
                  </a>
                  .
                </p>
                <p>
                  Telefones: <a href="tel:+258879251295" className="font-semibold text-primary hover:underline">+258 879251295</a>/
                  <a href="tel:+258852251295" className="font-semibold text-primary hover:underline">852251295</a>.
                </p>
              </section>
            </>
          ) : (
            <>
              <p>
                Esta política explica que dados a TáFeito recolhe quando usa a app (cliente ou profissional), para que
                os usa, com quem os partilha e como pode exercer os seus direitos.
              </p>

              <section className="space-y-3">
                <h3 className="text-base font-bold text-foreground">Dados que recolhemos</h3>
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-muted text-foreground">
                      <tr>
                        <th className="border-b px-3 py-2.5 font-bold">Dados</th>
                        <th className="border-b px-3 py-2.5 font-bold">Para quê</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {privacyRows.map(([dados, paraQue]) => (
                        <tr key={dados} className="align-top">
                          <td className="px-3 py-2.5 font-medium text-foreground">{dados}</td>
                          <td className="px-3 py-2.5">{paraQue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="font-semibold text-foreground">
                  Não vendemos dados pessoais nem os usamos para publicidade.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-bold text-foreground">Com quem partilhamos</h3>
                <p>
                  Entre cliente e profissional, apenas o necessário para o serviço: nome, avaliação, e, depois da
                  aceitação, a morada (cliente) e a posição em tempo real até à chegada (profissional). O cliente vê as
                  fotos e vídeos de prova do seu serviço.
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>M-Pesa: processamento dos carregamentos.</li>
                  <li>MozeSMS: envio do código de verificação por SMS.</li>
                  <li>Mapbox: mapas, moradas e cálculo de rotas.</li>
                  <li>Expo / Apple / Google: entrega de notificações.</li>
                  <li>Autoridades, quando a lei o exigir.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-bold text-foreground">Quanto tempo guardamos</h3>
                <p>
                  A posição em tempo real do profissional expira em minutos. O percurso e os pontos de localização de
                  cada serviço são guardados por 30 dias para suporte e disputas, e depois apagados automaticamente.
                </p>
                <p>
                  Fotos e vídeos de prova: 180 dias, ou até a disputa ficar resolvida, se houver. O registo de passos do
                  serviço (sem fotos): 2 anos.
                </p>
                <p>Estatísticas de visitas e dias de utilização: 13 meses, depois apagadas automaticamente.</p>
                <p>Os dados da conta enquanto a conta estiver ativa. Registos financeiros pelo prazo exigido por lei.</p>
                <p>
                  Documentos de identificação, CV e certificados enquanto a conta de profissional estiver ativa; são
                  apagados com a eliminação da conta, exceto quando a lei obrigue a guardá-los.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Os seus direitos</h3>
                <p>
                  Pode pedir acesso, correção ou eliminação dos seus dados, e retirar a permissão de localização nas
                  definições do telemóvel a qualquer momento (sem ela, algumas funções deixam de estar disponíveis). Para
                  eliminar a conta, veja Eliminar conta.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-bold text-foreground">Segurança</h3>
                <p>
                  As comunicações são cifradas (HTTPS/WSS), as palavras-passe são guardadas com hash e o acesso aos
                  dados é restrito e registado.
                </p>
                <p>
                  Os documentos de identificação, CV e certificados ficam numa área privada dos nossos servidores: não
                  têm endereço público e só o próprio profissional e a equipa TáFeito os podem abrir. Cada abertura pela
                  equipa fica registada. Os clientes veem apenas os selos (por exemplo «Identidade verificada»), nunca os
                  documentos.
                </p>
                <p>
                  Os selos indicam o que a TáFeito verificou; não são uma garantia de segurança física. Os indicadores do
                  profissional (qualidade, pontualidade, atendimento) são calculados a partir de avaliações e serviços
                  reais.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">Contacto</h3>
                <p>
                  Questões sobre privacidade:{" "}
                  <a href="mailto:tafeitomz@gmail.com" className="font-semibold text-primary hover:underline">
                    tafeitomz@gmail.com
                  </a>
                  .
                </p>
                <p>
                  Telefones: <a href="tel:+258879251295" className="font-semibold text-primary hover:underline">+258 879251295</a>/
                  <a href="tel:+258852251295" className="font-semibold text-primary hover:underline">852251295</a>.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Fechar
          </Button>
          {onAccept && (
            <Button
              type="button"
              onClick={() => {
                onAccept(doc);
                onClose();
              }}
            >
              {doc === "terms" ? "Li e aceito os Termos" : "Li a Política"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
