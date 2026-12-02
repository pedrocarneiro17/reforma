/**
 * Tipos compartilhados — ReformaCalc
 */

export type TipoSetor = 'comercio' | 'industria' | 'servico' | 'misto'
export type TipoRegime = 'simples_nacional' | 'lucro_presumido' | 'lucro_real' | 'mei' | 'profissional_liberal' | 'produtor_rural'
export type AnexoSimples = 'I' | 'II' | 'III' | 'IV' | 'V'
export type PerfilClientes = 'b2c' | 'b2b' | 'misto'
export type FonteAliquota = 'estimada' | 'real'

// ─── Setor ───────────────────────────────────────────────────────────────────
export interface Setor {
  value: string
  label: string
  grupo: string
  reducao: number
  tipo: TipoSetor
  fatorR?: boolean              // true = sujeito ao Fator R no Simples Nacional (Anexo III ou V)
  anexoFixo?: AnexoSimples      // anexo fixado por lei no Simples (ex.: advocacia → Anexo IV §5-C), sobrepõe inferência/seleção
  naoContribuinte?: boolean         // true = não é contribuinte de IBS/CBS por lei (LC 214 art. 26) — ex.: transportador autônomo de carga PF (art. 169)
  anexoSimplesPadrao?: AnexoSimples // anexo usual da atividade quando o usuário não escolhe — ao contrário do anexoFixo, a seleção manual vence
  tipoReceitaSimples?: import('./data/tiposReceitaSimples').CodigoTipoReceitaSN // tpRBSN da receita interna típica (padrão 1); ex.: livros → 2 (sem IBS/CBS)
  duasVersoesMedicina?: boolean // medicina: alterna redução IBS/CBS entre 30% (serviço profissional) e 60% (serviço de saúde)
  baseReduzidaMargem?: boolean  // true = CBS incide só na margem (bens usados de PF — Cap. X Dec. 12.955/2026)
  presuncaoLPIRPJ?: number      // override da presunção IRPJ no LP (padrão: 8% comércio/indústria, 32% serviço)
  presuncaoLPCSLL?: number      // override da presunção CSLL no LP (padrão: 12% comércio/indústria, 32% serviço)
  monofasico?: boolean          // true = IVA recolhido upstream; posto varejista não cobra CBS/IBS na saída
  creditoVedadoComprador?: boolean  // Art. 401/407 Dec. 12.955: comprador B2B NÃO pode creditar CBS (restaurantes, hotelaria, parques)
  baseReduzidaRepasse?: boolean     // Art. 418 Dec. 12.955: CBS incide sobre margem (repasse deduzido) — agências de turismo
  regimeImobiliario?: boolean       // Arts. 369-376 Dec. 12.955: base reduzida por redutor de ajuste + redutor social
  impostSeletivo?: boolean          // Anexo XVII LC 214/2025: bem/serviço sujeito ao IS (alíquota a ser fixada por lei ordinária)
  produtorRural?: boolean           // Arts. 164-168: se true o setor segue regime do produtor rural (não-contribuinte abaixo de R$3,6M)
  transporteAutonomo?: boolean      // Art. 169: setor contrata transportadores autônomos PF (crédito presumido disponível)
  cashbackConsumidor?: boolean      // Art. 118 LC 214/2025: setor cujos consumidores PF de baixa renda (CadÚnico) recebem devolução elevada (energia, água, esgoto, gás, telecom)
  vendeMedicamentos?: boolean       // Art. 133 LC 214/2025: setor cuja receita inclui medicamentos (60% de redução) misturados a itens de alíquota cheia — ex: farmácias/drogarias
  cestaMista?: boolean              // setor de cesta mista (supermercados): parte alíquota zero (cesta básica/hortifruti), parte 60% (Anexo VII/VIII), parte cheia
  regimeAutomotivo?: boolean        // Arts. 309-316 LC 214/2025: setor pode ter projeto habilitado ao crédito presumido automotivo (Lei 9.440/1997)
  zfm?: boolean                     // Arts. 439-457 LC 214/2025: indústria incentivada na Zona Franca de Manaus (créditos presumidos IBS/CBS)
  vedadoSimples?: boolean           // true = atividade impedida de optar pelo Simples Nacional (LC 123/2006 Art. 17 ou Art. 3º §4º)
  receitaMistaReducao?: boolean     // true = parte da receita fica FORA do regime específico e paga alíquota cheia — ex.: bebidas alcoólicas e bebidas/alimentos de terceiros sem preparo em hotel/restaurante (LC 214 art. 273 §2º); informe o % em pctReceitaAliquotaCheia
  insumosComposicao?: boolean       // true = aceita a composição das compras (pctInsumosAliquotaZero / pctInsumosReduzidos): hotelaria, restaurantes e parques compram muito alimento da cesta básica
  creditoInsumosAliquotaCheia?: boolean // true = o crédito das compras usa a alíquota cheia de referência (o fornecedor cobra cheia), não a alíquota reduzida das vendas do próprio setor — ex.: hotelaria compra insumos sem redução
}

// Tipo de bem produzido pela indústria incentivada da ZFM — define o % do crédito presumido de IBS (Art. 450 §1º LC 214/2025)
export type TipoBemZFM = 'consumo_final' | 'capital' | 'intermediario' | 'informatica'

// ─── Dados de entrada ────────────────────────────────────────────────────────
export interface DadosMes {
  key: string
  label: string
  faturamento: number
  insumos: number
  impostos: number
  exportacoes: number
}

export interface DadosEntrada {
  regime: TipoRegime
  setor: Setor
  faturamentoMensal: number
  insumosMensais: number
  perfilClientes: PerfilClientes
  pctClientesPJ?: number             // % das vendas a empresas (PJ) quando perfilClientes === 'misto' (0–100)
  aliquotaAtualOverride?: number | null
  dadosMensais?: DadosMes[] | null
  exportacoesMensais?: number
  /** Simples: exportação direta (tpRBSN 3) ou via comercial exportadora/ZPE/depósito (tpRBSN 4) */
  tipoExportacao?: import('./data/tiposReceitaSimples').TipoExportacaoSimples
  empresasGrupo?: EmpresaGrupo[]
  nomePrincipal?: string
  analiseHolding?: AnaliseHolding | null
  uf?: string
  anexoSimples?: AnexoSimples
  anexoForcado?: AnexoSimples   // força o anexo no cálculo, ignorando o Fator R e a seleção manual (usado para desdobrar III/V no comparador)
  pctFornecedoresSimples?: number
  // Imóveis — redutor de ajuste + social (Arts. 369-376 Dec. 12.955/2026)
  pctCustoImovel?: number        // % do faturamento que representa custo/redutor de ajuste (ex: 70%)
  redutorSocialMensal?: number   // R$100k × unidades residenciais/mês ou R$30k × lotes/mês
  // Agências de turismo — base sobre margem (Art. 418 Dec. 12.955/2026)
  pctRepasseAgencia?: number     // % do faturamento repassado a fornecedores (deduzido da base CBS)
  // Vendas ao governo (Arts. 441-443 Dec. 12.955/2026)
  pctVendasGoverno?: number      // % da receita proveniente de compras governamentais
  sociosAdministradores?: SocioAdministrador[]
  distribuicaoLucrosMensal?: number  // lucros/dividendos distribuídos por mês (tributação de dividendos — Lei 15.270/2025)
  versaoMedicina?: 'profissional' | 'saude'  // medicina: 'profissional' → redução 30%; 'saude' → redução 60%
  folhaMensal?: number       // folha de pagamento mensal — usado no Fator R (Simples Nacional serviços §5-I)
  anexoSimples2?: AnexoSimples  // segundo anexo quando empresa tem atividades mistas (LC 123/2006 Art. 18 §4-A)
  pctAnexo1?: number            // % da receita no primeiro anexo (0–100); restante vai para anexoSimples2
  // Gorjeta — excluída da base IBS/CBS para bares/restaurantes (Art. 274 LC 214/2025)
  pctGorjeta?: number            // % do faturamento que representa gorjeta (0–15); apenas para setor restaurantes_bares
  // Crédito presumido — Art. 168 LC 214/2025 (produtor rural) e Art. 169 (transportador autônomo PF)
  pctInsumosProdutorRural?: number    // % dos insumos adquiridos de produtor rural não-contribuinte
  pctFreteAutonomo?: number           // % do custo logístico via transportador autônomo PF
  // Bens de capital usados — venda de ativo imobilizado (Arts. 406-407 LC 214/2025)
  vendaImobilizadoMensal?: number     // receita mensal prevista com venda de bens do ativo imobilizado
  // Art. 108 LC 214/2025 — crédito integral e imediato na aquisição de bens de capital
  // IMPORTANTE: não incluir estes valores em insumosMensais (seria dupla contagem)
  investimentoCapitalMensal?: number  // compras mensais de máquinas, equipamentos e instalações para o ativo imobilizado
  // Art. 110 LC 214/2025 — alíquota zero na venda de maquinário agrícola para produtor rural não-contribuinte
  // e veículos de carga para transportador autônomo PF não-contribuinte
  pctVendasAliqZeroRural?: number     // % do faturamento em vendas de maquinário agrícola para produtor rural não-contribuinte
  pctVendasAliqZeroTransp?: number    // % do faturamento em vendas de veículos de carga para transportador autônomo PF
  // Despesas operacionais que hoje não geram crédito de PIS/COFINS mas gerarão crédito de IBS/CBS
  // (não-cumulatividade ampla: aluguel, energia, seguros, marketing, serviços administrativos, TI, etc.)
  despesasCrediteisAdicionais?: number  // R$/mês em despesas que migram de sem-crédito para com-crédito
  // Regime Automotivo — crédito presumido CBS (Arts. 309-316 LC 214/2025)
  regimeAutomotivoHabilitado?: boolean  // projeto habilitado à fruição (Lei 9.440/1997) — só montadoras com ato concessório
  faseRegimeAutomotivo?: 1 | 2 | 3      // fase de fruição: 1=até 12º mês (11,6%), 2=13º-48º (10%), 3=49º-60º (8,7%)
  // Zona Franca de Manaus — indústria incentivada (Arts. 439-457 LC 214/2025)
  tipoBemZFM?: TipoBemZFM                // tipo de bem produzido — define o % do crédito presumido de IBS (Art. 450 §1º)
  // Farmácias/drogarias — cesta mista (Art. 133 LC 214/2025)
  pctMedicamentos?: number              // % do faturamento em medicamentos (60% de redução); o restante fica na alíquota cheia
  // Hotelaria/restaurantes — receita fora do regime específico (LC 214 art. 273 §2º, art. 280 p.u.)
  pctReceitaAliquotaCheia?: number      // % do faturamento em bebidas alcoólicas e bebidas/alimentos de terceiros sem preparo (alíquota cheia, sem os 40% de redução)
  // Alíquota de referência (IBS+CBS): a lei não a fixa; cada resolução do Senado a define por ano (LC 214, arts. 14 e 18)
  aliquotaReferencia?: number           // total IBS+CBS em fração (0,265 = 26,5%, padrão). Define débito, crédito e a carga de 2033
  aliquotaCBSReferencia?: number        // parte da CBS dentro do total, em fração (padrão 0,0925). Só muda como o IVA se divide na transição 2027–2032
  // Ano da transição que o resultado descreve (2026 a 2033). Sem informar vale 2033, o regime pleno.
  anoAnalise?: number
  // Hotelaria/restaurantes/parques — composição das COMPRAS (só vale em setores com insumosComposicao)
  pctInsumosAliquotaZero?: number       // % das compras em itens de alíquota zero (cesta básica: carnes, hortifrúti, arroz, feijão, ovos): não geram crédito
  pctInsumosReduzidos?: number          // % das compras em itens com 60% de redução (demais alimentos do Anexo VII): crédito a 10,6%; o resto vem com alíquota cheia
  // Supermercados — composição da cesta (Arts. 125/148 + Art. 128 LC 214/2025)
  pctCestaZero?: number                 // % da receita em itens de alíquota zero (cesta básica, hortifruti, frutas, ovos)
  pctCestaReduzida?: number             // % da receita em itens de redução 60% (demais alimentos Anexo VII, higiene/limpeza Anexo VIII)
  // Lucro Real — apuração efetiva de IRPJ/CSLL
  folhaPagamentoLRMensal?: number       // folha total (salários + encargos) — dedutível da base IRPJ/CSLL
  aliquotaICMSEfetiva?: number          // alíquota efetiva líquida de créditos (ex: 0.08 para 8%)
  aliquotaISSEfetiva?: number           // alíquota efetiva do ISSQN (ex: 0.03 para 3%)
  despesasOperacionaisMensais?: number  // aluguel, energia, marketing, adm, depreciação etc. — dedutíveis da base IRPJ/CSLL
}

// ─── Pró-labore — LP e Lucro Real ────────────────────────────────────────────
export interface SocioAdministrador {
  id: string
  nome: string
  prolaboreMensal: number
}

export interface DetalheSocio {
  socio: SocioAdministrador
  irpfMensal: number
  inssEmpregado: number   // 11% × min(prolabore, teto) — segurado contribuinte individual (empresa recolhe os 20% patronais)
  inssPatronal: number    // 20% × prolabore — custo da empresa
  custoTotal: number      // irpf + inssEmpregado + inssPatronal
}

export interface AnaliseProlabore {
  socios: SocioAdministrador[]
  detalhes: DetalheSocio[]
  totalProlabore: number
  totalIrpf: number
  totalInssEmpregado: number
  totalInssPatronal: number
  beneficioFiscalEmpresa: number  // 0 para LP; totalProlabore × 24% para LR
  custoTotalBruto: number
  custoLiquido: number
  regime: 'lucro_presumido' | 'lucro_real'
}

// ─── Fator R — Simples Nacional (serviços) ────────────────────────────────────
export interface AnaliseFatorR {
  aplicavel: boolean
  folhaMensal: number
  faturamentoMensal: number
  fatorR: number
  anexo: 'III' | 'V'
  aliquotaAnexoIII: number
  aliquotaAnexoV: number
  diferencaMensal: number       // imposto Anexo V − Anexo III (positivo = III vantajoso)
  folhaMinimaPara28pct: number  // folha mínima (pró-labore) para cruzar o limiar de 28%
  jaEstaNoIII: boolean
  // Planejamento do Anexo III (pró-labore necessário para manter o Fator R ≥ 28% + impacto no IRPF)
  proLaboreParaAnexoIIIMensal: number    // pró-labore alvo = 28% do faturamento
  proLaboreAdicionalMensal: number       // quanto falta de folha para atingir os 28%
  irpfProLaboreMensal: number            // IRPF do sócio sobre esse pró-labore (impacto do Fator R)
  inssSeguradoProLaboreMensal: number    // INSS segurado 11% sobre esse pró-labore
  custoManterAnexoIIIMensal: number      // IRPF + INSS segurado (custo pessoal de subir o pró-labore)
  economiaDASNoIIIMensal: number         // economia no DAS ao ficar no III em vez do V (= diferencaMensal)
  valeManterAnexoIII: boolean            // economia no DAS supera o custo pessoal?
}

// ─── Resultado das projeções ─────────────────────────────────────────────────
export interface ProjecaoAno {
  ano: number
  impostoMensal: number
  impostoAnual: number
  parcelaAtual: number
  parcelaAtualAnual: number
  parcelaNovaAnual: number
  aliquotaEfetiva: number
  /** carga do ano menos a carga de hoje (mensal); positivo = a empresa paga mais */
  variacaoMensal: number
  variacaoPercentual: number
  /** reajuste de preço que mantém a margem de hoje com a carga deste ano (%) */
  reajustePrecoNecessario: number
  /** alíquotas de IBS/CBS em vigor no ano (como fração da receita, antes das reduções do setor) */
  aliquotaCBS: number
  aliquotaIBS: number
  /** parte do ICMS/ISS que ainda existe (1 = inteiro, 0 = extinto) */
  fracaoLegadoIcmsIss: number
  /** IBS/CBS líquido do regime regular neste ano (débito − crédito), mensal */
  ivaLiquidoMensal: number
  /** tributos sobre consumo de hoje que ainda existem no ano (PIS/COFINS até 2026, ICMS/ISS até 2032), mensal */
  legadoConsumoMensal: number
  /** IRPJ + CSLL do ano (Lucro Presumido/Real; migram da base de hoje para a pós-reforma), mensal */
  irpjCsllMensal: number
  /** Simples/MEI com clientes B2B: o que a opção pelo híbrido representa neste ano */
  hibrido: {
    vale: boolean
    custoAdicionalMensal: number
    creditoPlenoCliente: number
    creditoClienteSimplesPuro: number
    creditoIncrementalCliente: number
  } | null
}

export interface AnaliseSimplesHibrido {
  vale: boolean
  ivaHibridoLiquido: number
  custoAdicionalMensal: number
  /** crédito pleno que o cliente PJ teria no híbrido (IBS/CBS pagos por fora) */
  creditoDisponibilizadoAoCliente: number
  /** crédito que o cliente PJ já tem no Simples puro: só o CBS/IBS embutido no DAS, pela alíquota da tabela do Simples */
  creditoClienteSimplesPuro: number
  /** o que o híbrido acrescenta para o cliente: crédito pleno − crédito do Simples puro */
  creditoIncrementalCliente: number
  /** CBS + IBS embutidos no DAS no ano analisado, como fração da venda interna (o que o cliente credita no Simples puro) */
  aliquotaEmbutidaNoDAS: number
  aliquotaIVABruta: number
}

export interface AlertaMEI {
  acimaDaFaixa: boolean
  faturamentoAnualProjetado: number
  dasFixoMensal: number
  limiteAnual: number
  limitePercentual: number
}

export interface ProjecaoMes {
  label: string
  faturamento: number
  insumos: number
  impostosReais: number
  exportacoes: number
  ivaDebito: number
  ivaCredito: number
  ivaLiquido: number
  aliquotaEfetivaReal: number | null
  aliquotaIVAEfetiva: number
}

// ─── Resultado completo do cálculo ───────────────────────────────────────────
/** Exportações no Simples — tipo de receita bruta (tpRBSN 3 ou 4, NT 2026.005) */
export interface ExportacaoSimples {
  tipoExportacao: import('./data/tiposReceitaSimples').TipoExportacaoSimples
  tipoReceita: import('./data/tiposReceitaSimples').CodigoTipoReceitaSN
  tipoReceitaDescricao: string
  valorMensal: number          // receita de exportação considerada (limitada ao faturamento)
  reducaoDASMensal: number     // parcela de CBS/IBS (hoje PIS/COFINS/ICMS/ISS) + IPI que sai do DAS
  reducaoIPIMensal: number     // do total acima, a parte do IPI (Anexo II — indústria)
  suspensoMensal: number       // exportação indireta: CBS/IBS calculados e suspensos até a exportação
  aliquotaEfetivaMercadoInterno: number  // alíquota efetiva do DAS pelo RBT12 do mercado interno
  aliquotaEfetivaExportacao: number  // alíquota efetiva do DAS pelo RBT12 da exportação (LC 123 art. 3º §15), antes da redução do art. 18 §14
  dasMensal: number            // DAS da receita exportada (só IRPJ, CSLL e CPP)
  rbt12MercadoInterno: number  // RBT12 do mercado interno (receita total − exportação, anualizada)
  rbt12Exportacao: number      // RBT12 da exportação (anualizada)
}

/** Receita interna do Simples sem IBS/CBS no DAS (tpRBSN 2 — ex.: livros, jornais e periódicos) */
export interface ReceitaSemIBSCBSSimples {
  tipoReceita: import('./data/tiposReceitaSimples').CodigoTipoReceitaSN
  tipoReceitaDescricao: string
  valorMensal: number
  reducaoDASMensal: number  // parcela de CBS/IBS (hoje PIS/COFINS/ICMS/ISS) que sai do DAS
}

export interface ResultadoCalculo {
  regime: TipoRegime
  setor: Setor
  faturamentoMensal: number
  faturamentoAnual: number
  insumosMensais: number
  exportacoesMensais: number
  /** Simples: efeito do tipo de receita (tpRBSN) das exportações sobre o DAS — null sem exportação */
  exportacaoSimples: ExportacaoSimples | null
  /** Simples com RBT12 do mercado interno acima do sublimite de R$ 3,6 mi: ICMS/ISS são pagos por fora do DAS (LC 123 art. 20 §1º) */
  sublimiteExcedido: boolean
  /** ICMS + ISS estimados pagos por fora do DAS acima do sublimite (já somados em impostoAtualMensal) */
  icmsIssPorForaSimplesMensal: number
  /** Parte IBS do IVA regular que substitui o ICMS/ISS por fora (integral em 2033) */
  ibsRegularSublimiteMensal: number
  /** Simples: receita interna sem IBS/CBS no DAS (tpRBSN 2, ex.: livros) — null quando não se aplica */
  receitaSemIBSCBSSimples: ReceitaSemIBSCBSSimples | null
  /** Simples: receita que carrega a parcela de CBS/IBS do DAS (faturamento − exportação − tpRBSN 2) */
  receitaConsumoSimplesMensal: number
  perfilClientes: PerfilClientes
  fracClientesPJ: number             // fração das vendas a PJ (b2b=1, b2c=0, misto=pctClientesPJ/100)
  setorVedadoSimples: boolean        // atividade impedida de optar pelo Simples Nacional
  dadosMensais: DadosMes[] | null

  // Ecos dos dados de entrada — usados pelo comparador de regimes para recalcular LP/LR
  // com o conjunto completo de tributos (folha, ICMS/ISS, despesas, pró-labore)
  folhaPagamentoLRMensal?: number
  folhaMensal?: number                  // folha do Fator R (Simples) — fallback de folha p/ LP/LR no comparador
  tipoExportacao?: import('./data/tiposReceitaSimples').TipoExportacaoSimples  // direta/indireta — cenário Simples do comparador
  aliquotaICMSEfetiva?: number
  aliquotaISSEfetiva?: number
  despesasOperacionaisMensais?: number
  sociosAdministradores?: SocioAdministrador[]
  pctClientesPJ?: number

  aliquotaAtual: number
  aliquotaAtualEstimada: number
  fonteAliquota: FonteAliquota
  impostoAtualMensal: number
  impostoAtualAnual: number
  irpjAdicionalMensal: number
  inssAutonomoMensal: number
  anexoSimples: AnexoSimples | undefined
  /** Atividade do catálogo oficial do Simples (cAtivSN das notas fiscais a partir de 2027) */
  atividadeSimples: import('./data/atividadesSimples').AtividadeSimples | null
  anexoSimples2: AnexoSimples | undefined
  pctAnexo1: number | undefined
  cbsSimplesEfetivo: number | null
  ibsSimplesEfetivo: number | null  // IBS (ICMS/ISS) como alíquota embutida no DAS (LC 123 partilha)
  cenarioHibridoVerdadeiro: {       // Simples fica só IRPJ+CSLL+CPP; CBS/IBS pagos ao IVA pleno
    aliquotaDasReduzido: number
    dasReduzidoMensal: number
    ibsCBSBrutoMensal: number
    creditoMensal: number
    ibsCBSLiquidoMensal: number
    totalMensal: number
    aliquotaEfetiva: number
    custoAdicionalVsSimples: number
  } | null
  baseCalculoEfetiva: number       // base de cálculo real após redutores (imóveis/agências/etc.) e exportações
  exportacoesImunesMensal: number  // exportações excluídas da base do IBS/CBS (imunes — Art. 79 LC 214/2025)
  pctFornecedoresSimples: number
  creditoPerdidoFornecedorSimples: number
  analiseProlabore: AnaliseProlabore | null

  /**
   * Os dados exatamente como entraram no cálculo. O comparador de regimes, a memória de cálculo e o simulador de
   * crescimento recalculam a partir daqui, para usar as mesmas premissas do resultado principal (alíquota real
   * informada, UF, composição de compras etc.) em vez de só os poucos campos que o resultado repete.
   */
  entradaOriginal: DadosEntrada
  /** Alíquota de referência (IBS+CBS) efetivamente usada no cálculo, em fração */
  aliquotaReferencia: number
  /** Parte da CBS dentro dela, em fração */
  aliquotaCBSReferencia: number
  /** Ano da transição que este resultado descreve (2026 a 2033; 2033 = regime pleno) */
  anoAnalise: number
  /** CBS e IBS efetivamente em vigor no ano analisado, em fração (aliquotaCBSAno + aliquotaIBSAno = IVA em vigor) */
  aliquotaCBSAno: number
  aliquotaIBSAno: number
  /** Parte do ICMS/ISS ainda existente no ano (1 até 2028; 0 em 2033) */
  fracaoLegadoIcmsIssAno: number
  /** Alíquota bruta do setor: já é a do ano analisado (CBS + IBS em vigor, com as reduções do setor) */
  aliquotaIVABruta: number
  aliquotaIVAEfetiva: number
  impostoIVABrutoMensal: number
  creditoInsumosMensal: number
  impostoIVALiquidoMensal: number
  impostoIVALiquidoAnual: number

  variacaoAbsolutaMensal: number
  variacaoPercentual: number
  reajustePrecoNecessario: number

  projecaoAnos: ProjecaoAno[]
  analiseSimplesHibrido: AnaliseSimplesHibrido | null
  alertaMEI: AlertaMEI | null
  projecaoMesAMes: ProjecaoMes[] | null
  analiseGrupoSimples: AnaliseGrupoSimples | null
  analiseHolding: AnaliseHolding | null
  analiseFatorR: AnaliseFatorR | null
  nomePrincipal: string
  analiseICMS: AnaliseICMS | null
  // Gorjeta (Art. 274 LC 214/2025)
  gorjetaMensal: number             // R$ excluídos da base (faturamento × pctGorjeta)
  // Crédito presumido (Arts. 168-169 LC 214/2025)
  creditoProdutorRural: number      // crédito presumido mensal — compras de produtor rural não-contribuinte
  creditoTranspAutonomo: number     // crédito presumido mensal — frete de transportador autônomo PF
  // Imposto Seletivo (Anexo XVII + Arts. 419-423 LC 214/2025)
  alertaImpostoSeletivo: boolean    // true quando setor é sujeito ao IS (alíquota ainda a ser definida por lei ordinária)
  // Produtor rural regime especial (Arts. 164-168 LC 214/2025)
  produtorRuralNaoContribuinte: boolean  // true = não contribuinte (faturamento < R$3,6M ou regime produtor_rural)
  naoContribuinteSetor: boolean          // true = o setor não é contribuinte de IBS/CBS por lei (ex.: transportador autônomo PF)
  nanoempreendedor: boolean              // true = PF com receita anual < 50% do limite do MEI: não é contribuinte (LC 214 art. 26, IV)
  cargaPermanenteMensal: number          // profissional liberal / produtor rural: tributos que continuam após a reforma (não são ICMS/ISS); 0 nos demais regimes
  // Bens de capital usados (Arts. 406-407 LC 214/2025)
  ivaVendaImobilizado: number       // IBS/CBS estimado na venda de bens do ativo imobilizado (alíquota cheia — sem redução no período de transição)
  // Art. 108 — crédito integral e imediato de bens de capital
  creditoCapitalImediato: number    // crédito IBS/CBS na compra de capital = investimento × alíquota efetiva
  creditoCapitalPISCOFINS: number   // comparação: crédito que seria gerado no mês pelo PIS/COFINS (1/48 × 9,25%)
  ganhoFluxoCaixaCapital: number    // creditoCapitalImediato − creditoCapitalPISCOFINS (benefício mensal)
  // Art. 110 — alíquota zero vendas a não-contribuintes
  ivaZeradoVendasRural: number      // IBS/CBS que NÃO será cobrado nas vendas para produtor rural não-contribuinte
  ivaZeradoVendasTransp: number     // IBS/CBS que NÃO será cobrado nas vendas para transportador autônomo PF
  // Não-cumulatividade ampla — despesas adicionais que passam a gerar crédito
  creditoDespesasAdicionais: number // crédito mensal de IBS/CBS sobre despesas que hoje não geram crédito de PIS/COFINS
  // Comparativo PIS/COFINS (dentro do DAS) vs CBS (IVA Dual) — apenas Simples Nacional
  pisCofinsNoDAsMensal: number   // PIS/COFINS embutido no DAS atual (cbsSimplesEfetivo × faturamento)
  cbsIVADualMensal: number       // CBS estimada no IVA Dual (proporção CBS dentro do IVA líquido)
  // IRPJ + CSLL (Lucro Presumido referência) — para Simples Nacional comparar carga total no IVA Dual
  irpjCsllLPMensal: number       // IRPJ + CSLL + adicional que a empresa pagaria se migrasse para LP
  // Alertas informativos
  alertaExportadorHabilitavel: boolean  // true quando exportações > 50% da receita (Art. 82 LC 214/2025)
  alertaContratoAdministrativo: boolean // true quando há vendas ao governo (direito de reequilíbrio Arts. 373-377)
  // Cashback ao consumidor (Art. 118 LC 214/2025)
  alertaCashback: boolean               // true quando o setor tem devolução elevada a consumidores de baixa renda (energia, água, esgoto, gás, telecom)
  // Regime Automotivo — crédito presumido CBS (Arts. 309-316 LC 214/2025)
  creditoRegimeAutomotivo: number       // crédito presumido CBS mensal (% da fase × vendas no mercado interno)
  // Zona Franca de Manaus — créditos presumidos (Art. 450 LC 214/2025)
  creditoZFMIbs: number                 // crédito presumido IBS (% por tipo de bem × IBS devido estimado)
  creditoZFMCbs: number                 // crédito presumido CBS (2% × valor da operação — Art. 450 §2º II)
  // INSS patronal sobre folha (LP e LR) — 20% × folha, custo que não existe no Simples (CPP embutido no DAS)
  inssPatronalFolhaMensal: number
  // IRPJ + CSLL que persistem após a reforma (não são substituídos por CBS/IBS) — LP e LR
  irpjCsllPersistenteMensal: number
  // Carga tributária total pós-reforma: CBS/IBS líquido + IRPJ/CSLL persistente + INSS patronal
  // (substitui impostoIVALiquidoMensal como "carga real" para LP/LR, que não some, só substitui ICMS/ISS/PIS-COFINS)
  cargaTotalReformaMensal: number
  // Contribuição previdenciária patronal (LP e LR) — detalhamento
  terceirosFolhaMensal: number   // terceiros (Sistema S) sobre folha de empregados, conforme atividade
  cppProLaboreMensal: number     // 20% × pró-labore dos sócios (sem terceiros)
  contribPrevidenciariaMensal: number  // CPP folha + terceiros + CPP pró-labore
  cppSimplesAnexoIVMensal: number       // CPP 20% paga POR FORA do DAS no Anexo IV do Simples (§5-C); 0 nos demais
  proLaboreMinimoAplicado: boolean       // true = retirada de pró-labore mínima (1 salário mínimo) foi aplicada automaticamente
  // Tributação de dividendos (Lei 15.270/2025): IRRF 10% sobre a distribuição de lucros acima de R$ 50 mil/mês
  distribuicaoLucrosMensal: number       // lucros distribuídos informados por mês
  dividendosExcedenteMensal: number      // parcela acima de R$ 50.000/mês
  irrfDividendosMensal: number           // IRRF 10% sobre o excedente
  proLaboreConsideradoMensal: number     // pró-labore/folha do sócio considerado (para o risco de reclassificação)
  riscoReclassificacaoNivel: 'nenhum' | 'baixo' | 'medio' | 'alto'  // grau de atenção p/ reclassificação de lucros em pró-labore
  // Despesas creditáveis necessárias para zerar o débito líquido de IBS/CBS (não-cumulatividade ampla)
  despesasParaZerarIVAMensal: number     // despesas creditáveis adicionais que anulam o IVA a pagar
  pctFatParaZerarIVA: number             // essas despesas como % do faturamento
  // ICMS/ISS apurados na carga atual (LP/LR) — alíquotas informadas ou médias
  icmsAtualMensal: number
  issAtualMensal: number
  // Lucro Presumido — detalhamento da carga atual por tributo
  apuracaoLucroPresumido: {
    lucroPresumidoBase: number   // faturamento × presunção IRPJ
    irpj: number                 // 15% × lucro presumido
    irpjAdicional: number        // 10% sobre o que exceder R$ 20 mil/mês
    csll: number                 // 9% × (faturamento × presunção CSLL)
    pisCofins: number            // cumulativo 3,65%
    icms: number                 // ICMS a recolher = débito − crédito (não-cumulativo)
    icmsDebito: number           // alíquota × vendas
    icmsCredito: number          // alíquota × compras de mercadorias informadas
    iss: number                  // alíquota informada no formulário ou média 3%
    ipi: number                  // 5% médio (indústria, apenas quando não informado)
    inssPatronal: number         // 20% × folha de empregados (CPP)
    terceiros: number            // terceiros (Sistema S) × folha de empregados
    cppProLabore: number         // 20% × pró-labore dos sócios
    icmsIssInformado: boolean    // true = usa alíquotas do formulário; false = médias
    totalImpostos: number
  } | null
  // Lucro Real — detalhamento efetivo quando dados reais são fornecidos
  apuracaoLucroReal: {
    pisCofinsLiquido: number
    icmsLiquido: number          // ICMS a recolher = débito − crédito (não-cumulativo)
    icmsDebito: number           // alíquota × vendas
    icmsCredito: number          // alíquota × compras de mercadorias informadas
    issLiquido: number
    inssPatronal: number         // 20% × folha de empregados (CPP)
    terceiros: number            // terceiros (Sistema S) × folha de empregados
    cppProLabore: number         // 20% × pró-labore dos sócios
    proLabore: number            // total de pró-labore dos sócios
    folhaPagamento: number
    despesasOperacionais: number
    lucroRealBase: number
    irpj: number
    irpjAdicional: number
    csll: number
    totalImpostos: number
  } | null
}

// ─── Resultado com dados comparativos ────────────────────────────────────────
export interface ResultadoComparativo extends ResultadoCalculo {
  melhorAtual: boolean
  melhorIVA: boolean
  menorImpacto: boolean
  inaplicavel: boolean
  acimaDaFaixaSimples: boolean
  acimaDaFaixaMEI: boolean
  vedadoSimplesAtividade: boolean   // Simples vedado pela atividade (LC 123/2006 Art. 17 / Art. 3º §4º)
  anexoComparado?: AnexoSimples     // quando o Simples é desdobrado por anexo (atividades sujeitas ao Fator R), indica III ou V
  anexoAtingivel?: boolean          // no desdobramento III/V: true se a folha atinge o Fator R para esse anexo, false se não, undefined se a folha não foi informada
}

// ─── Ponto na curva de crescimento ───────────────────────────────────────────
export interface PontoCrescimento {
  pct: number
  faturamentoMensal: number
  faturamentoAnual: number
  impostoAtualMensal: number
  impostoIVAMensal: number
  aliquotaAtual: number
  aliquotaIVA: number
  acimaDaFaixaSimples: boolean
}

// ─── ICMS por UF ──────────────────────────────────────────────────────────────

export interface AnaliseICMS {
  uf: string
  aliquotaInterna: number       // alíquota geral do estado
  icmsDebito: number            // faturamento × alíquota
  icmsCredito: number           // insumos × alíquota (crédito nas entradas)
  icmsLiquido: number           // débito − crédito
  aliquotaEfetivaICMS: number   // icmsLiquido / faturamento
  aplicavel: boolean            // false para PF/MEI/Simples (ICMS embutido)
  nota: string                  // observações específicas do estado ou regime
}

// ─── Holding Patrimonial (LC 214/2025 Art. 261 + LC 227/2026 Art. 5º) ────────

export type DestinatarioAluguel =
  | 'empresa_grupo'       // empresa operacional do mesmo grupo
  | 'terceiro_pj'         // terceiro pessoa jurídica
  | 'terceiro_pf'         // terceiro pessoa física
  | 'uso_gratuito_socio'  // imóvel cedido gratuitamente ao sócio/familiar

export type RegimeHolding = 'lucro_presumido' | 'lucro_real'

export interface ImovelHolding {
  id: string
  nome: string
  receitaMensalAluguel: number
  destinatario: DestinatarioAluguel
  creditosIBSCBSNaAquisicao: boolean  // LC 227/2026: sem crédito → uso gratuito não é tributado
  residencial?: boolean               // Art. 260 LC 214/2025: locação residencial deduz redutor social de R$ 600/mês da base
}

export interface AnaliseHolding {
  ativo: boolean
  regime: RegimeHolding
  imoveis: ImovelHolding[]
  // Receitas por tipo
  receitaOnerosaTotal: number          // aluguéis onerosos
  receitaGratuitaTributada: number     // uso gratuito COM créditos (base = valor de mercado)
  receitaGratuitaNaoTributada: number  // uso gratuito SEM créditos — não incide IBS/CBS (LC 227/2026)
  receitaTotalMensal: number           // receita tributável (onerosa + gratuita com crédito)
  // Redutor social da locação residencial (Art. 260 LC 214/2025): R$ 600/mês por imóvel residencial
  redutorSocialMensal: number          // total deduzido da base de IBS/CBS
  baseIBSCBSMensal: number             // receitaTotalMensal − redutorSocialMensal
  // IBS/CBS — redução 70% (Art. 261 §único LC 214/2025)
  aliquotaIBSCBS: number               // 26,5% × 30% = 7,95% exato
  ibsCBSMensal: number
  // IRPJ/CSLL/PIS/COFINS (LP ou LR)
  aliquotaTributosCorrentes: number
  tributosCorrMensal: number
  // Carga total na holding
  cargaTotalMensal: number
  cargaTotalPercentual: number
  // Comparação com tributação PF (IRPF carnê-leão)
  cargaPFMensal: number
  cargaPFPercentual: number
  pfEhContribuinteImovel: boolean      // Art. 251 §1º I: PF > 3 imóveis E > R$ 240k/ano → também paga IBS/CBS
  pfIbsCBSMensal: number               // IBS/CBS da PF quando contribuinte (0 quando abaixo do limiar)
  vantagemHolding: boolean
  economiaMensalHolding: number        // positivo = holding vantajosa
  // Alertas LC 227/2026
  imoveisGratuitosSemCredito: ImovelHolding[]
  imoveisGratuitosComCredito: ImovelHolding[]
}

// ─── Grupo societário (Simples Nacional — LC 123/2006 Art. 3º §4º) ───────────

export interface EmpresaGrupo {
  id: string
  nome: string
  faturamentoMensal: number
  participacao: number   // 0–100 (%)
  administrador?: boolean  // LC 123/2006 Art. 3º §4º V: sócio administrador de outra PJ — soma a receita global independente do %
}

export interface AnaliseGrupoSimples {
  ativo: boolean
  empresasGrupo: EmpresaGrupo[]
  faturamentoAnualPrincipal: number
  faturamentoAnualGrupo: number     // soma das que têm participação > 10%
  faturamentoAnualTotal: number     // principal + grupo
  dentroDoLimite: boolean
  limiteAnual: number               // 4_800_000
  percentualUtilizado: number       // 0–100+
  empresasQueContam: EmpresaGrupo[] // participação > 10%
  empresasQueNaoContam: EmpresaGrupo[]
}

// ─── Agregado dos 12 meses (DadosMensais → FormularioEntrada) ────────────────
export interface AggregateMes extends DadosMes {
  // DadosMes já tem todos os campos necessários
}

export interface AggregateMeses {
  meses: AggregateMes[]
  totais: { faturamento: number; insumos: number; impostos: number; exportacoes: number; folha: number }
  medias: { faturamento: number; insumos: number; impostos: number; exportacoes: number; folha: number }
  aliquotaRealApurada: number | null
  temImpostos: boolean
  temExportacoes: boolean
  temFolha: boolean
}
