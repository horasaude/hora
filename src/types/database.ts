export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      sorteios: {
        Row: {
          conta_desde: string | null
          created_at: string
          detalhe: string | null
          ganhadora_id: string | null
          id: string
          pontos_minimos: number
          premio: string
          sorteado_em: string | null
          sorteia_em: string
          titulo: string
        }
        Insert: {
          conta_desde?: string | null
          created_at?: string
          detalhe?: string | null
          ganhadora_id?: string | null
          id?: string
          pontos_minimos?: number
          premio: string
          sorteado_em?: string | null
          sorteia_em: string
          titulo: string
        }
        Update: {
          conta_desde?: string | null
          created_at?: string
          detalhe?: string | null
          ganhadora_id?: string | null
          id?: string
          pontos_minimos?: number
          premio?: string
          sorteado_em?: string | null
          sorteia_em?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'sorteios_ganhadora_id_fkey'
            columns: ['ganhadora_id']
            isOneToOne: false
            referencedRelation: 'perfis'
            referencedColumns: ['id']
          },
        ]
      }
      balanco_habitos: {
        Row: { ativo: boolean; created_at: string; id: string; nome: string; ordem: number }
        Insert: { ativo?: boolean; created_at?: string; id?: string; nome: string; ordem?: number }
        Update: { ativo?: boolean; created_at?: string; id?: string; nome?: string; ordem?: number }
        Relationships: []
      }
      antes_depois: {
        Row: { id: string; perfil_id: string; antes_frente: string; antes_lado: string; depois_frente: string; depois_lado: string; autoriza_uso: boolean; status: string; motivo: string | null; decidido_por: string | null; decidido_em: string | null; created_at: string }
        Insert: { id?: string; perfil_id: string; antes_frente?: string; antes_lado?: string; depois_frente?: string; depois_lado?: string; autoriza_uso?: boolean; status?: string; motivo?: string | null; decidido_por?: string | null; decidido_em?: string | null; created_at: string }
        Update: { id?: string; perfil_id?: string; antes_frente?: string; antes_lado?: string; depois_frente?: string; depois_lado?: string; autoriza_uso?: boolean; status?: string; motivo?: string | null; decidido_por?: string | null; decidido_em?: string | null; created_at: string }
        Relationships: [
          {
            foreignKeyName: 'antes_depois_perfil_id_fkey'
            columns: ['perfil_id']
            isOneToOne: false
            referencedRelation: 'perfis'
            referencedColumns: ['id']
          },
        ]
      }
      suplementacoes: {
        Row: { atualizado_em: string; dia: string; itens: string[]; perfil_id: string }
        Insert: { atualizado_em?: string; dia?: string; itens?: string[]; perfil_id: string }
        Update: { atualizado_em?: string; dia?: string; itens?: string[]; perfil_id?: string }
        Relationships: []
      }
      balancos: {
        Row: {
          atualizado_em: string
          dia: string
          fome: number | null
          habitos: string[]
          perfil_id: string
          sono_horas: number | null
        }
        Insert: {
          atualizado_em?: string
          dia?: string
          fome?: number | null
          habitos?: string[]
          perfil_id: string
          sono_horas?: number | null
        }
        Update: {
          atualizado_em?: string
          dia?: string
          fome?: number | null
          habitos?: string[]
          perfil_id?: string
          sono_horas?: number | null
        }
        Relationships: []
      }
      acessos_liberados: {
        Row: {
          created_at: string
          fim: string
          id: string
          inicio: string
          liberado_por: string | null
          perfil_id: string
        }
        Insert: {
          created_at?: string
          fim: string
          id?: string
          inicio: string
          liberado_por?: string | null
          perfil_id: string
        }
        Update: {
          created_at?: string
          fim?: string
          id?: string
          inicio?: string
          liberado_por?: string | null
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "acessos_liberados_liberado_por_fkey"
            columns: ["liberado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acessos_liberados_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      agua_registros: {
        Row: {
          created_at: string
          dia: string
          id: string
          ml: number
          perfil_id: string
        }
        Insert: {
          created_at?: string
          dia?: string
          id?: string
          ml: number
          perfil_id?: string
        }
        Update: {
          created_at?: string
          dia?: string
          id?: string
          ml?: number
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agua_registros_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      alimentos: {
        Row: {
          busca: string | null
          carboidrato: number | null
          codigo_taco: number | null
          created_at: string
          fibra: number | null
          gordura: number | null
          grupo: string
          id: string
          kcal: number | null
          nome: string
          origem: string
          proteina: number | null
          updated_at: string
        }
        Insert: {
          busca?: string | null
          carboidrato?: number | null
          codigo_taco?: number | null
          created_at?: string
          fibra?: number | null
          gordura?: number | null
          grupo?: string
          id?: string
          kcal?: number | null
          nome: string
          origem?: string
          proteina?: number | null
          updated_at?: string
        }
        Update: {
          busca?: string | null
          carboidrato?: number | null
          codigo_taco?: number | null
          created_at?: string
          fibra?: number | null
          gordura?: number | null
          grupo?: string
          id?: string
          kcal?: number | null
          nome?: string
          origem?: string
          proteina?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      anamnese_respostas: {
        Row: {
          anamnese_id: string
          created_at: string
          enviada_em: string | null
          perfil_id: string
          respostas: Json
          updated_at: string
        }
        Insert: {
          anamnese_id: string
          created_at?: string
          enviada_em?: string | null
          perfil_id?: string
          respostas?: Json
          updated_at?: string
        }
        Update: {
          anamnese_id?: string
          created_at?: string
          enviada_em?: string | null
          perfil_id?: string
          respostas?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "anamnese_respostas_anamnese_id_fkey"
            columns: ["anamnese_id"]
            isOneToOne: false
            referencedRelation: "anamneses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anamnese_respostas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      anamneses: {
        Row: {
          area: string
          created_at: string
          descricao: string
          id: string
          perguntas: Json
          publicada: boolean
          titulo: string
          updated_at: string
        }
        Insert: {
          area?: string
          created_at?: string
          descricao?: string
          id?: string
          perguntas?: Json
          publicada?: boolean
          titulo: string
          updated_at?: string
        }
        Update: {
          area?: string
          created_at?: string
          descricao?: string
          id?: string
          perguntas?: Json
          publicada?: boolean
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      arquivos_aluna: {
        Row: {
          caminho: string
          created_at: string
          enviado_por: string | null
          id: string
          nome: string
          perfil_id: string
          tamanho: number | null
          tipo: string
        }
        Insert: {
          caminho: string
          created_at?: string
          enviado_por?: string | null
          id?: string
          nome: string
          perfil_id: string
          tamanho?: number | null
          tipo: string
        }
        Update: {
          caminho?: string
          created_at?: string
          enviado_por?: string | null
          id?: string
          nome?: string
          perfil_id?: string
          tamanho?: number | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "arquivos_aluna_enviado_por_fkey"
            columns: ["enviado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "arquivos_aluna_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      assinaturas: {
        Row: {
          created_at: string
          id: string
          inadimplente_desde: string | null
          mp_assinatura_id: string
          parcelas_pagas: number
          pedido_id: string
          proxima_cobranca: string | null
          status: string
          ultima_cobranca_em: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          inadimplente_desde?: string | null
          mp_assinatura_id: string
          parcelas_pagas?: number
          pedido_id: string
          proxima_cobranca?: string | null
          status?: string
          ultima_cobranca_em?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inadimplente_desde?: string | null
          mp_assinatura_id?: string
          parcelas_pagas?: number
          pedido_id?: string
          proxima_cobranca?: string | null
          status?: string
          ultima_cobranca_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: true
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      aula_materiais: {
        Row: {
          aula_id: string
          caminho: string
          created_at: string
          id: string
          nome: string
          ordem: number
          tamanho: number | null
          tipo: string
        }
        Insert: {
          aula_id: string
          caminho: string
          created_at?: string
          id?: string
          nome: string
          ordem?: number
          tamanho?: number | null
          tipo: string
        }
        Update: {
          aula_id?: string
          caminho?: string
          created_at?: string
          id?: string
          nome?: string
          ordem?: number
          tamanho?: number | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aula_materiais_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      aulas: {
        Row: {
          capa_path: string | null
          bloqueado: boolean
          created_at: string
          descricao: string
          dia_liberacao: number
          duracao_minutos: number | null
          etapa_id: string
          id: string
          libera_em: string | null
          ordem: number
          profissional: string | null
          publicado: boolean
          titulo: string
          updated_at: string
          video_url: string
        }
        Insert: {
          capa_path?: string | null
          bloqueado?: boolean
          created_at?: string
          descricao?: string
          dia_liberacao: number
          duracao_minutos?: number | null
          etapa_id: string
          id?: string
          libera_em?: string | null
          ordem?: number
          profissional?: string | null
          publicado?: boolean
          titulo: string
          updated_at?: string
          video_url: string
        }
        Update: {
          capa_path?: string | null
          bloqueado?: boolean
          created_at?: string
          descricao?: string
          dia_liberacao?: number
          duracao_minutos?: number | null
          etapa_id?: string
          id?: string
          libera_em?: string | null
          ordem?: number
          profissional?: string | null
          publicado?: boolean
          titulo?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
        ]
      }
      aulas_concluidas: {
        Row: {
          aula_id: string
          created_at: string
          perfil_id: string
        }
        Insert: {
          aula_id: string
          created_at?: string
          perfil_id?: string
        }
        Update: {
          aula_id?: string
          created_at?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_concluidas_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aulas_concluidas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      aulas_progresso: {
        Row: {
          aula_id: string
          duracao: number
          perfil_id: string
          posicao: number
          trechos: Json
          updated_at: string
        }
        Insert: {
          aula_id: string
          duracao?: number
          perfil_id?: string
          posicao?: number
          trechos?: Json
          updated_at?: string
        }
        Update: {
          aula_id?: string
          duracao?: number
          perfil_id?: string
          posicao?: number
          trechos?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_progresso_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aulas_progresso_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      avisos: {
        Row: {
          created_at: string
          id: string
          publicado: boolean
          publicar_em: string
          texto: string
          titulo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          publicado?: boolean
          publicar_em?: string
          texto: string
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          publicado?: boolean
          publicar_em?: string
          texto?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      cardapios: {
        Row: {
          tema_id: string | null
          busca: string | null
          created_at: string
          descricao: string
          id: string
          lista_compras: Json
          modelo: string
          objetivo: string
          pdf_nome: string | null
          pdf_path: string | null
          publicado: boolean
          refeicoes: Json
          titulo: string
          updated_at: string
        }
        Insert: {
          tema_id?: string | null
          busca?: string | null
          created_at?: string
          descricao?: string
          id?: string
          lista_compras?: Json
          modelo?: string
          objetivo: string
          pdf_nome?: string | null
          pdf_path?: string | null
          publicado?: boolean
          refeicoes?: Json
          titulo: string
          updated_at?: string
        }
        Update: {
          tema_id?: string | null
          busca?: string | null
          created_at?: string
          descricao?: string
          id?: string
          lista_compras?: Json
          modelo?: string
          objetivo?: string
          pdf_nome?: string | null
          pdf_path?: string | null
          publicado?: boolean
          refeicoes?: Json
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      checkins: {
        Row: {
          created_at: string
          dia: string
          duracao_minutos: number | null
          foto_apagada_em: string | null
          precisao_m: number | null
          verificado_em: string | null
          foto_path: string | null
          id: string
          invalidado_em: string | null
          invalidado_por: string | null
          motivo_invalidacao: string | null
          perfil_id: string
          refeicao: string | null
          tipo: string
          tipo_treino: string | null
        }
        Insert: {
          created_at?: string
          dia?: string
          duracao_minutos?: number | null
          foto_apagada_em?: string | null
          precisao_m?: number | null
          verificado_em?: string | null
          foto_path?: string | null
          id?: string
          invalidado_em?: string | null
          invalidado_por?: string | null
          motivo_invalidacao?: string | null
          perfil_id: string
          refeicao?: string | null
          tipo: string
          tipo_treino?: string | null
        }
        Update: {
          created_at?: string
          dia?: string
          duracao_minutos?: number | null
          foto_apagada_em?: string | null
          precisao_m?: number | null
          verificado_em?: string | null
          foto_path?: string | null
          id?: string
          invalidado_em?: string | null
          invalidado_por?: string | null
          motivo_invalidacao?: string | null
          perfil_id?: string
          refeicao?: string | null
          tipo?: string
          tipo_treino?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checkins_invalidado_por_fkey"
            columns: ["invalidado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkins_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      lembretes_aluna: {
        Row: { created_at: string; criado_por: string | null; id: string; item: string; perfil_id: string }
        Insert: { created_at?: string; criado_por?: string | null; id?: string; item: string; perfil_id: string }
        Update: { created_at?: string; criado_por?: string | null; id?: string; item?: string; perfil_id?: string }
        Relationships: []
      }
      tema_materiais: {
        Row: { caminho: string; created_at: string; id: string; nome: string; ordem: number; tamanho: number | null; tema_id: string; tipo: string }
        Insert: { caminho: string; created_at?: string; id?: string; nome: string; ordem?: number; tamanho?: number | null; tema_id: string; tipo: string }
        Update: { caminho?: string; created_at?: string; id?: string; nome?: string; ordem?: number; tamanho?: number | null; tema_id?: string; tipo?: string }
        Relationships: []
      }
      material_arquivos: {
        Row: {
          caminho: string
          created_at: string
          id: string
          material_id: string
          nome: string
          ordem: number
          tamanho: number | null
          tipo: string
        }
        Insert: {
          caminho: string
          created_at?: string
          id?: string
          material_id: string
          nome: string
          ordem?: number
          tamanho?: number | null
          tipo: string
        }
        Update: {
          caminho?: string
          created_at?: string
          id?: string
          material_id?: string
          nome?: string
          ordem?: number
          tamanho?: number | null
          tipo?: string
        }
        Relationships: []
      }
      materiais_nutricao: {
        Row: {
          area: string
          tema_id: string | null
          created_at: string
          id: string
          ordem: number
          publicado: boolean
          texto: string
          titulo: string
          updated_at: string
        }
        Insert: {
          area?: string
          tema_id?: string | null
          created_at?: string
          id?: string
          ordem?: number
          publicado?: boolean
          texto?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          area?: string
          tema_id?: string | null
          created_at?: string
          id?: string
          ordem?: number
          publicado?: boolean
          texto?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      comece_materiais: {
        Row: {
          caminho: string
          created_at: string
          id: string
          nome: string
          ordem: number
          tamanho: number | null
          tipo: string
        }
        Insert: {
          caminho: string
          created_at?: string
          id?: string
          nome: string
          ordem?: number
          tamanho?: number | null
          tipo: string
        }
        Update: {
          caminho?: string
          created_at?: string
          id?: string
          nome?: string
          ordem?: number
          tamanho?: number | null
          tipo?: string
        }
        Relationships: []
      }
      comece_aqui: {
        Row: {
          id: boolean
          texto: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          id?: boolean
          texto?: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          id?: boolean
          texto?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      comece_aqui_feitos: {
        Row: {
          created_at: string
          item: string
          perfil_id: string
        }
        Insert: {
          created_at?: string
          item: string
          perfil_id?: string
        }
        Update: {
          created_at?: string
          item?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comece_aqui_feitos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      conexao_google: {
        Row: {
          conectado_em: string
          conta: string
          id: number
          refresh_token: string
        }
        Insert: {
          conectado_em?: string
          conta: string
          id?: number
          refresh_token: string
        }
        Update: {
          conectado_em?: string
          conta?: string
          id?: number
          refresh_token?: string
        }
        Relationships: []
      }
      configuracoes: {
        Row: {
          agua_meta_ml: number
          id: boolean
          oferta_fim: string
          oferta_inicio: string
          parcelado_cheio: number
          parcelado_oferta: number
          pix_cheio: number
          pix_oferta: number
          privacidade: Json
          privacidade_atualizado_em: string
          recorrente_cheio: number
          recorrente_oferta: number
          termos: Json
          termos_atualizado_em: string
          updated_at: string
        }
        Insert: {
          agua_meta_ml?: number
          id?: boolean
          oferta_fim: string
          oferta_inicio: string
          parcelado_cheio: number
          parcelado_oferta: number
          pix_cheio: number
          pix_oferta: number
          privacidade: Json
          privacidade_atualizado_em?: string
          recorrente_cheio: number
          recorrente_oferta: number
          termos: Json
          termos_atualizado_em?: string
          updated_at?: string
        }
        Update: {
          agua_meta_ml?: number
          id?: boolean
          oferta_fim?: string
          oferta_inicio?: string
          parcelado_cheio?: number
          parcelado_oferta?: number
          pix_cheio?: number
          pix_oferta?: number
          privacidade?: Json
          privacidade_atualizado_em?: string
          recorrente_cheio?: number
          recorrente_oferta?: number
          termos?: Json
          termos_atualizado_em?: string
          updated_at?: string
        }
        Relationships: []
      }
      cupons: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          id: string
          limite_usos: number | null
          planos: string[]
          tipo: string
          updated_at: string
          valido_ate: string | null
          valor: number
        }
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          id?: string
          limite_usos?: number | null
          planos?: string[]
          tipo: string
          updated_at?: string
          valido_ate?: string | null
          valor: number
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          id?: string
          limite_usos?: number | null
          planos?: string[]
          tipo?: string
          updated_at?: string
          valido_ate?: string | null
          valor?: number
        }
        Relationships: []
      }
      denuncias_checkin: {
        Row: {
          checkin_id: string
          created_at: string
          perfil_id: string
        }
        Insert: {
          checkin_id: string
          created_at?: string
          perfil_id?: string
        }
        Update: {
          checkin_id?: string
          created_at?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_checkin_checkin_id_fkey"
            columns: ["checkin_id"]
            isOneToOne: false
            referencedRelation: "checkins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_checkin_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      desafio_checkins: {
        Row: {
          created_at: string
          desafio_id: string
          dia: string
          foto_path: string | null
          perfil_id: string
          valor: number | null
        }
        Insert: {
          created_at?: string
          desafio_id: string
          dia?: string
          foto_path?: string | null
          perfil_id?: string
          valor?: number | null
        }
        Update: {
          created_at?: string
          desafio_id?: string
          dia?: string
          foto_path?: string | null
          perfil_id?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "desafio_checkins_desafio_id_fkey"
            columns: ["desafio_id"]
            isOneToOne: false
            referencedRelation: "desafios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "desafio_checkins_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      desafio_participantes: {
        Row: {
          desafio_id: string
          entrou_em: string
          perfil_id: string
        }
        Insert: {
          desafio_id: string
          entrou_em?: string
          perfil_id?: string
        }
        Update: {
          desafio_id?: string
          entrou_em?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "desafio_participantes_desafio_id_fkey"
            columns: ["desafio_id"]
            isOneToOne: false
            referencedRelation: "desafios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "desafio_participantes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      desafios: {
        Row: {
          tema_id: string | null
          bonus_conclusao: number
          created_at: string
          descricao: string
          encerrado_em: string | null
          fim: string
          id: string
          inicio: string
          meta_diaria: number | null
          meta_dias: number
          nome: string
          pontos_por_dia: number
          premio: string
          premio_surpresa: boolean
          publicado: boolean
          publico: Database["public"]["Enums"]["publico_desafio"]
          tipo_checkin: Database["public"]["Enums"]["tipo_checkin"]
          unidade: string | null
          updated_at: string
        }
        Insert: {
          tema_id?: string | null
          bonus_conclusao?: number
          created_at?: string
          descricao?: string
          encerrado_em?: string | null
          fim: string
          id?: string
          inicio: string
          meta_diaria?: number | null
          meta_dias: number
          nome: string
          pontos_por_dia?: number
          premio?: string
          premio_surpresa?: boolean
          publicado?: boolean
          publico?: Database["public"]["Enums"]["publico_desafio"]
          tipo_checkin: Database["public"]["Enums"]["tipo_checkin"]
          unidade?: string | null
          updated_at?: string
        }
        Update: {
          tema_id?: string | null
          bonus_conclusao?: number
          created_at?: string
          descricao?: string
          encerrado_em?: string | null
          fim?: string
          id?: string
          inicio?: string
          meta_diaria?: number | null
          meta_dias?: number
          nome?: string
          pontos_por_dia?: number
          premio?: string
          premio_surpresa?: boolean
          publicado?: boolean
          publico?: Database["public"]["Enums"]["publico_desafio"]
          tipo_checkin?: Database["public"]["Enums"]["tipo_checkin"]
          unidade?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      etapas: {
        Row: {
          chave: string | null
          cor: string | null
          created_at: string
          descricao: string
          id: string
          ordem: number
          publicado: boolean
          tema_id: string
          titulo: string
          updated_at: string
        }
        Insert: {
          chave?: string | null
          cor?: string | null
          created_at?: string
          descricao?: string
          id?: string
          ordem: number
          publicado?: boolean
          tema_id: string
          titulo: string
          updated_at?: string
        }
        Update: {
          chave?: string | null
          cor?: string | null
          created_at?: string
          descricao?: string
          id?: string
          ordem?: number
          publicado?: boolean
          tema_id?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "etapas_tema_id_fkey"
            columns: ["tema_id"]
            isOneToOne: false
            referencedRelation: "temas"
            referencedColumns: ["id"]
          },
        ]
      }
      etapas_iniciadas: {
        Row: {
          etapa_id: string
          iniciada_em: string
          perfil_id: string
        }
        Insert: {
          etapa_id: string
          iniciada_em?: string
          perfil_id: string
        }
        Update: {
          etapa_id?: string
          iniciada_em?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etapas_iniciadas_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etapas_iniciadas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_pagamento: {
        Row: {
          created_at: string
          dados: Json
          erro: string | null
          id: string
          pedido_id: string | null
          processado_em: string | null
          recurso_id: string
          status: string
          tipo: string
        }
        Insert: {
          created_at?: string
          dados?: Json
          erro?: string | null
          id?: string
          pedido_id?: string | null
          processado_em?: string | null
          recurso_id: string
          status?: string
          tipo: string
        }
        Update: {
          created_at?: string
          dados?: Json
          erro?: string | null
          id?: string
          pedido_id?: string | null
          processado_em?: string | null
          recurso_id?: string
          status?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_pagamento_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      exercicios: {
        Row: {
          created_at: string
          equipamento: string
          erros_comuns: string
          foto_path: string | null
          grupo: string
          id: string
          instrucoes: string
          nome: string
          updated_at: string
          video_url: string
        }
        Insert: {
          created_at?: string
          equipamento?: string
          erros_comuns?: string
          foto_path?: string | null
          grupo: string
          id?: string
          instrucoes?: string
          nome: string
          updated_at?: string
          video_url?: string
        }
        Update: {
          created_at?: string
          equipamento?: string
          erros_comuns?: string
          foto_path?: string | null
          grupo?: string
          id?: string
          instrucoes?: string
          nome?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      exercicios_favoritos: {
        Row: {
          created_at: string
          exercicio_id: string
          perfil_id: string
        }
        Insert: {
          created_at?: string
          exercicio_id: string
          perfil_id?: string
        }
        Update: {
          created_at?: string
          exercicio_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercicios_favoritos_exercicio_id_fkey"
            columns: ["exercicio_id"]
            isOneToOne: false
            referencedRelation: "exercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercicios_favoritos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_curtidas: {
        Row: {
          created_at: string
          perfil_id: string
          resposta_id: string
        }
        Insert: {
          created_at?: string
          perfil_id: string
          resposta_id: string
        }
        Update: {
          created_at?: string
          perfil_id?: string
          resposta_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_curtidas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_curtidas_resposta_id_fkey"
            columns: ["resposta_id"]
            isOneToOne: false
            referencedRelation: "forum_respostas"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_denuncias: {
        Row: {
          created_at: string
          id: string
          motivo: string | null
          perfil_id: string
          resolucao: string | null
          resolvida_em: string | null
          resposta_id: string | null
          topico_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          motivo?: string | null
          perfil_id: string
          resolucao?: string | null
          resolvida_em?: string | null
          resposta_id?: string | null
          topico_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          motivo?: string | null
          perfil_id?: string
          resolucao?: string | null
          resolvida_em?: string | null
          resposta_id?: string | null
          topico_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "forum_denuncias_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_denuncias_resposta_id_fkey"
            columns: ["resposta_id"]
            isOneToOne: false
            referencedRelation: "forum_respostas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_denuncias_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "forum_topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_respostas: {
        Row: {
          created_at: string
          da_equipe: boolean
          id: string
          motivo_ocultar: string | null
          oculto_em: string | null
          oculto_por: string | null
          perfil_id: string
          texto: string
          topico_id: string
        }
        Insert: {
          created_at?: string
          da_equipe?: boolean
          id?: string
          motivo_ocultar?: string | null
          oculto_em?: string | null
          oculto_por?: string | null
          perfil_id: string
          texto: string
          topico_id: string
        }
        Update: {
          created_at?: string
          da_equipe?: boolean
          id?: string
          motivo_ocultar?: string | null
          oculto_em?: string | null
          oculto_por?: string | null
          perfil_id?: string
          texto?: string
          topico_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_respostas_oculto_por_fkey"
            columns: ["oculto_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_respostas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_respostas_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "forum_topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_topicos: {
        Row: {
          aula_id: string | null
          categoria: string
          created_at: string
          id: string
          motivo_ocultar: string | null
          oculto_em: string | null
          oculto_por: string | null
          perfil_id: string
          prazo_em: string
          respondida_em: string | null
          respondida_por: string | null
          resposta_vista_em: string | null
          texto: string
          ultima_resposta_equipe_em: string | null
          util_em: string | null
          util_por: string | null
        }
        Insert: {
          aula_id?: string | null
          categoria: string
          created_at?: string
          id?: string
          motivo_ocultar?: string | null
          oculto_em?: string | null
          oculto_por?: string | null
          perfil_id: string
          prazo_em?: string
          respondida_em?: string | null
          respondida_por?: string | null
          resposta_vista_em?: string | null
          texto: string
          ultima_resposta_equipe_em?: string | null
          util_em?: string | null
          util_por?: string | null
        }
        Update: {
          aula_id?: string | null
          categoria?: string
          created_at?: string
          id?: string
          motivo_ocultar?: string | null
          oculto_em?: string | null
          oculto_por?: string | null
          perfil_id?: string
          prazo_em?: string
          respondida_em?: string | null
          respondida_por?: string | null
          resposta_vista_em?: string | null
          texto?: string
          ultima_resposta_equipe_em?: string | null
          util_em?: string | null
          util_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "forum_topicos_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_topicos_oculto_por_fkey"
            columns: ["oculto_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_topicos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_topicos_respondida_por_fkey"
            columns: ["respondida_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_topicos_util_por_fkey"
            columns: ["util_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      grupo_whatsapp: {
        Row: {
          id: boolean
          link: string | null
          updated_at: string
        }
        Insert: {
          id?: boolean
          link?: string | null
          updated_at?: string
        }
        Update: {
          id?: boolean
          link?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      indicacoes: {
        Row: {
          compra_confirmada_em: string
          created_at: string
          garantia_ate: string
          id: string
          indicada_cpf: string | null
          indicada_email: string
          indicada_id: string | null
          indicada_nome: string
          indicadora_id: string
          motivo_cancelamento: string | null
          status: string
        }
        Insert: {
          compra_confirmada_em?: string
          created_at?: string
          garantia_ate?: string
          id?: string
          indicada_cpf?: string | null
          indicada_email: string
          indicada_id?: string | null
          indicada_nome?: string
          indicadora_id: string
          motivo_cancelamento?: string | null
          status?: string
        }
        Update: {
          compra_confirmada_em?: string
          created_at?: string
          garantia_ate?: string
          id?: string
          indicada_cpf?: string | null
          indicada_email?: string
          indicada_id?: string | null
          indicada_nome?: string
          indicadora_id?: string
          motivo_cancelamento?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicacoes_indicada_id_fkey"
            columns: ["indicada_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicacoes_indicadora_id_fkey"
            columns: ["indicadora_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      interessadas: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          origem: string | null
          plano_escolhido: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          whatsapp: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          nome: string
          origem?: string | null
          plano_escolhido: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          whatsapp: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          origem?: string | null
          plano_escolhido?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      lancamentos_pontos: {
        Row: {
          acao: string
          created_at: string
          criado_por: string | null
          dia: string
          estorna: string | null
          id: string
          motivo: string | null
          origem: string
          perfil_id: string
          pontos: number
          referencia: string | null
        }
        Insert: {
          acao: string
          created_at?: string
          criado_por?: string | null
          dia?: string
          estorna?: string | null
          id?: string
          motivo?: string | null
          origem: string
          perfil_id: string
          pontos: number
          referencia?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          criado_por?: string | null
          dia?: string
          estorna?: string | null
          id?: string
          motivo?: string | null
          origem?: string
          perfil_id?: string
          pontos?: number
          referencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_pontos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_pontos_estorna_fkey"
            columns: ["estorna"]
            isOneToOne: true
            referencedRelation: "lancamentos_pontos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_pontos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      lista_compras_marcados: {
        Row: {
          cardapio_id: string
          created_at: string
          item: string
          perfil_id: string
        }
        Insert: {
          cardapio_id: string
          created_at?: string
          item: string
          perfil_id?: string
        }
        Update: {
          cardapio_id?: string
          created_at?: string
          item?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lista_compras_marcados_cardapio_id_fkey"
            columns: ["cardapio_id"]
            isOneToOne: false
            referencedRelation: "cardapios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lista_compras_marcados_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      lives: {
        Row: {
          capa_path: string | null
          convite_seq: number
          created_at: string
          data: string
          descricao: string
          duracao_minutos: number
          gravacao_url: string | null
          id: string
          lembrete_push_em: string | null
          profissionais: string[]
          publicado: boolean
          tema: string
          updated_at: string
        }
        Insert: {
          capa_path?: string | null
          convite_seq?: number
          created_at?: string
          data: string
          descricao?: string
          duracao_minutos?: number
          gravacao_url?: string | null
          id?: string
          lembrete_push_em?: string | null
          profissionais?: string[]
          publicado?: boolean
          tema: string
          updated_at?: string
        }
        Update: {
          capa_path?: string | null
          convite_seq?: number
          created_at?: string
          data?: string
          descricao?: string
          duracao_minutos?: number
          gravacao_url?: string | null
          id?: string
          lembrete_push_em?: string | null
          profissionais?: string[]
          publicado?: boolean
          tema?: string
          updated_at?: string
        }
        Relationships: []
      }
      lives_convidadas: {
        Row: {
          created_at: string
          email: string
          id: string
          live_id: string
          nome: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          live_id: string
          nome: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          live_id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "lives_convidadas_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      lives_convites: {
        Row: {
          email: string
          enviado_em: string
          live_id: string
          metodo: string
          nome: string | null
          seq: number
        }
        Insert: {
          email: string
          enviado_em?: string
          live_id: string
          metodo: string
          nome?: string | null
          seq: number
        }
        Update: {
          email?: string
          enviado_em?: string
          live_id?: string
          metodo?: string
          nome?: string | null
          seq?: number
        }
        Relationships: [
          {
            foreignKeyName: "lives_convites_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      lives_lembretes: {
        Row: {
          created_at: string
          live_id: string
          perfil_id: string
        }
        Insert: {
          created_at?: string
          live_id: string
          perfil_id?: string
        }
        Update: {
          created_at?: string
          live_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lives_lembretes_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lives_lembretes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      lives_presencas: {
        Row: {
          created_at: string
          live_id: string
          perfil_id: string
        }
        Insert: {
          created_at?: string
          live_id: string
          perfil_id: string
        }
        Update: {
          created_at?: string
          live_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lives_presencas_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lives_presencas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      lives_salas: {
        Row: {
          google_sala: string | null
          link_url: string | null
          live_id: string
          updated_at: string
        }
        Insert: {
          google_sala?: string | null
          link_url?: string | null
          live_id: string
          updated_at?: string
        }
        Update: {
          google_sala?: string | null
          link_url?: string | null
          live_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lives_salas_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: true
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      loja_cliques: {
        Row: {
          created_at: string
          id: number
          perfil_id: string
          produto_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          perfil_id: string
          produto_id: string
        }
        Update: {
          created_at?: string
          id?: never
          perfil_id?: string
          produto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loja_cliques_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loja_cliques_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "loja_produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      loja_parceiros: {
        Row: {
          ativo: boolean
          created_at: string
          cupom: string | null
          descricao: string
          id: string
          logo_path: string | null
          nome: string
          site_url: string | null
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          cupom?: string | null
          descricao?: string
          id?: string
          logo_path?: string | null
          nome: string
          site_url?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          cupom?: string | null
          descricao?: string
          id?: string
          logo_path?: string | null
          nome?: string
          site_url?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      loja_produtos: {
        Row: {
          categoria: string
          created_at: string
          cupom: string | null
          descricao: string
          destaque: boolean
          foto_path: string | null
          id: string
          link_url: string
          nome: string
          parceiro_id: string
          preco_centavos: number
          preco_final_centavos: number
          publicado: boolean
          updated_at: string
        }
        Insert: {
          categoria: string
          created_at?: string
          cupom?: string | null
          descricao?: string
          destaque?: boolean
          foto_path?: string | null
          id?: string
          link_url: string
          nome: string
          parceiro_id: string
          preco_centavos: number
          preco_final_centavos: number
          publicado?: boolean
          updated_at?: string
        }
        Update: {
          categoria?: string
          created_at?: string
          cupom?: string | null
          descricao?: string
          destaque?: boolean
          foto_path?: string | null
          id?: string
          link_url?: string
          nome?: string
          parceiro_id?: string
          preco_centavos?: number
          preco_final_centavos?: number
          publicado?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loja_produtos_parceiro_id_fkey"
            columns: ["parceiro_id"]
            isOneToOne: false
            referencedRelation: "loja_parceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      avaliacoes_corporais: {
        Row: {
          ajustada_por: string | null
          altura_cm: number
          antebraco: number | null
          braco: number | null
          cintura: number | null
          confianca: string | null
          coxa: number | null
          created_at: string
          dia: string
          foto_frente: string
          foto_lado: string
          gordura_pct: number | null
          id: string
          idade: number
          motivo: string | null
          panturrilha: number | null
          perfil_id: string
          peso: number
          quadril: number | null
          status: string
        }
        Insert: {
          ajustada_por?: string | null
          altura_cm: number
          antebraco?: number | null
          braco?: number | null
          cintura?: number | null
          confianca?: string | null
          coxa?: number | null
          created_at?: string
          dia?: string
          foto_frente: string
          foto_lado: string
          gordura_pct?: number | null
          id?: string
          idade: number
          motivo?: string | null
          panturrilha?: number | null
          perfil_id: string
          peso: number
          quadril?: number | null
          status: string
        }
        Update: {
          ajustada_por?: string | null
          altura_cm?: number
          antebraco?: number | null
          braco?: number | null
          cintura?: number | null
          confianca?: string | null
          coxa?: number | null
          created_at?: string
          dia?: string
          foto_frente?: string
          foto_lado?: string
          gordura_pct?: number | null
          id?: string
          idade?: number
          motivo?: string | null
          panturrilha?: number | null
          perfil_id?: string
          peso?: number
          quadril?: number | null
          status?: string
        }
        Relationships: []
      }
      medidas: {
        Row: {
          braco: number | null
          cintura: number | null
          coxa: number | null
          created_at: string
          dia: string
          foto_path: string | null
          id: string
          perfil_id: string
          peso: number | null
          quadril: number | null
        }
        Insert: {
          braco?: number | null
          cintura?: number | null
          coxa?: number | null
          created_at?: string
          dia?: string
          foto_path?: string | null
          id?: string
          perfil_id?: string
          peso?: number | null
          quadril?: number | null
        }
        Update: {
          braco?: number | null
          cintura?: number | null
          coxa?: number | null
          created_at?: string
          dia?: string
          foto_path?: string | null
          id?: string
          perfil_id?: string
          peso?: number | null
          quadril?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "medidas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      medidas_caseiras: {
        Row: {
          alimento_id: string
          gramas: number
          id: string
          nome: string
          ordem: number
        }
        Insert: {
          alimento_id: string
          gramas: number
          id?: string
          nome: string
          ordem?: number
        }
        Update: {
          alimento_id?: string
          gramas?: number
          id?: string
          nome?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "medidas_caseiras_alimento_id_fkey"
            columns: ["alimento_id"]
            isOneToOne: false
            referencedRelation: "alimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos: {
        Row: {
          aprovado_em: string | null
          boas_vindas_em: string | null
          cancelamento_motivo: string | null
          cancelamento_pedido_em: string | null
          cancelamento_tipo: string | null
          codigo_acesso: string
          codigo_indicacao: string | null
          cpf: string
          cupom_id: string | null
          created_at: string
          desconto_centavos: number
          email: string
          encerrado_em: string | null
          id: string
          lembrete_pix_em: string | null
          meses_acesso: number
          mp_assinatura_id: string | null
          mp_pagamento_id: string | null
          nome: string
          oferta: boolean
          parcelas: number
          perfil_id: string | null
          pix_copia_cola: string | null
          pix_expira_em: string | null
          plano: string
          status: string
          status_detalhe: string | null
          updated_at: string
          utms: Json
          valor_centavos: number
          whatsapp: string
        }
        Insert: {
          aprovado_em?: string | null
          boas_vindas_em?: string | null
          cancelamento_motivo?: string | null
          cancelamento_pedido_em?: string | null
          cancelamento_tipo?: string | null
          codigo_acesso?: string
          codigo_indicacao?: string | null
          cpf: string
          cupom_id?: string | null
          created_at?: string
          desconto_centavos?: number
          email: string
          encerrado_em?: string | null
          id?: string
          lembrete_pix_em?: string | null
          meses_acesso: number
          mp_assinatura_id?: string | null
          mp_pagamento_id?: string | null
          nome: string
          oferta?: boolean
          parcelas?: number
          perfil_id?: string | null
          pix_copia_cola?: string | null
          pix_expira_em?: string | null
          plano: string
          status?: string
          status_detalhe?: string | null
          updated_at?: string
          utms?: Json
          valor_centavos: number
          whatsapp: string
        }
        Update: {
          aprovado_em?: string | null
          boas_vindas_em?: string | null
          cancelamento_motivo?: string | null
          cancelamento_pedido_em?: string | null
          cancelamento_tipo?: string | null
          codigo_acesso?: string
          codigo_indicacao?: string | null
          cpf?: string
          cupom_id?: string | null
          created_at?: string
          desconto_centavos?: number
          email?: string
          encerrado_em?: string | null
          id?: string
          lembrete_pix_em?: string | null
          meses_acesso?: number
          mp_assinatura_id?: string | null
          mp_pagamento_id?: string | null
          nome?: string
          oferta?: boolean
          parcelas?: number
          perfil_id?: string | null
          pix_copia_cola?: string | null
          pix_expira_em?: string | null
          plano?: string
          status?: string
          status_detalhe?: string | null
          updated_at?: string
          utms?: Json
          valor_centavos?: number
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis: {
        Row: {
          meta_evento: string | null
          meta_evento_data: string | null
          termo_responsabilidade_em: string | null
          bio: string | null
          desenvolvedora: boolean
          acesso_fim_em: string | null
          acesso_inicio_em: string | null
          acesso_liberado_em: string | null
          acesso_liberado_por: string | null
          acesso_suspenso_em: string | null
          apelido: string | null
          avatar_path: string | null
          codigo_indicacao: string
          consentimento_saude_em: string | null
          cpf: string | null
          created_at: string
          especialidade: string | null
          forum_regras_em: string | null
          foto_path: string | null
          id: string
          nome: string
          ocultar_ranking: boolean
          papel: Database["public"]["Enums"]["papel"]
          tema_atual_id: string | null
          titulo_profissional: string | null
          treino_local: string | null
          treino_nivel: string | null
          ultimo_acesso_em: string | null
          updated_at: string
        }
        Insert: {
          meta_evento?: string | null
          meta_evento_data?: string | null
          termo_responsabilidade_em?: string | null
          bio?: string | null
          desenvolvedora?: boolean
          acesso_fim_em?: string | null
          acesso_inicio_em?: string | null
          acesso_liberado_em?: string | null
          acesso_liberado_por?: string | null
          acesso_suspenso_em?: string | null
          apelido?: string | null
          avatar_path?: string | null
          codigo_indicacao?: string
          consentimento_saude_em?: string | null
          cpf?: string | null
          created_at?: string
          especialidade?: string | null
          forum_regras_em?: string | null
          foto_path?: string | null
          id: string
          nome?: string
          ocultar_ranking?: boolean
          papel?: Database["public"]["Enums"]["papel"]
          tema_atual_id?: string | null
          titulo_profissional?: string | null
          treino_local?: string | null
          treino_nivel?: string | null
          ultimo_acesso_em?: string | null
          updated_at?: string
        }
        Update: {
          meta_evento?: string | null
          meta_evento_data?: string | null
          termo_responsabilidade_em?: string | null
          bio?: string | null
          desenvolvedora?: boolean
          acesso_fim_em?: string | null
          acesso_inicio_em?: string | null
          acesso_liberado_em?: string | null
          acesso_liberado_por?: string | null
          acesso_suspenso_em?: string | null
          apelido?: string | null
          avatar_path?: string | null
          codigo_indicacao?: string
          consentimento_saude_em?: string | null
          cpf?: string | null
          created_at?: string
          especialidade?: string | null
          forum_regras_em?: string | null
          foto_path?: string | null
          id?: string
          nome?: string
          ocultar_ranking?: boolean
          papel?: Database["public"]["Enums"]["papel"]
          tema_atual_id?: string | null
          titulo_profissional?: string | null
          treino_local?: string | null
          treino_nivel?: string | null
          ultimo_acesso_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_acesso_liberado_por_fkey"
            columns: ["acesso_liberado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_tema_atual_id_fkey"
            columns: ["tema_atual_id"]
            isOneToOne: false
            referencedRelation: "temas"
            referencedColumns: ["id"]
          },
        ]
      }
      push_inscricoes: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          lembrete_agua: boolean
          lembrete_live: boolean
          p256dh: string
          perfil_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          lembrete_agua?: boolean
          lembrete_live?: boolean
          p256dh: string
          perfil_id?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          lembrete_agua?: boolean
          lembrete_live?: boolean
          p256dh?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_inscricoes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      receita_itens: {
        Row: {
          alimento_id: string
          gramas: number
          id: string
          ordem: number
          receita_id: string
        }
        Insert: {
          alimento_id: string
          gramas: number
          id?: string
          ordem?: number
          receita_id: string
        }
        Update: {
          alimento_id?: string
          gramas?: number
          id?: string
          ordem?: number
          receita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receita_itens_alimento_id_fkey"
            columns: ["alimento_id"]
            isOneToOne: false
            referencedRelation: "alimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receita_itens_receita_id_fkey"
            columns: ["receita_id"]
            isOneToOne: false
            referencedRelation: "receitas"
            referencedColumns: ["id"]
          },
        ]
      }
      receitas: {
        Row: {
          tema_id: string | null
          busca: string | null
          calcular: boolean
          created_at: string
          foto_path: string | null
          id: string
          ingredientes: string
          nome: string
          objetivos: string[]
          porcoes: number
          preparo: string
          publicado: boolean
          refeicoes: string[]
          tags: string[]
          tempo_minutos: number | null
          updated_at: string
        }
        Insert: {
          tema_id?: string | null
          busca?: string | null
          calcular?: boolean
          created_at?: string
          foto_path?: string | null
          id?: string
          ingredientes?: string
          nome: string
          objetivos?: string[]
          porcoes?: number
          preparo?: string
          publicado?: boolean
          refeicoes?: string[]
          tags?: string[]
          tempo_minutos?: number | null
          updated_at?: string
        }
        Update: {
          tema_id?: string | null
          busca?: string | null
          calcular?: boolean
          created_at?: string
          foto_path?: string | null
          id?: string
          ingredientes?: string
          nome?: string
          objetivos?: string[]
          porcoes?: number
          preparo?: string
          publicado?: boolean
          refeicoes?: string[]
          tags?: string[]
          tempo_minutos?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      receitas_favoritas: {
        Row: {
          created_at: string
          perfil_id: string
          receita_id: string
        }
        Insert: {
          created_at?: string
          perfil_id?: string
          receita_id: string
        }
        Update: {
          created_at?: string
          perfil_id?: string
          receita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receitas_favoritas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receitas_favoritas_receita_id_fkey"
            columns: ["receita_id"]
            isOneToOne: false
            referencedRelation: "receitas"
            referencedColumns: ["id"]
          },
        ]
      }
      refeicoes_modelo: {
        Row: {
          busca: string | null
          created_at: string
          horario: string | null
          id: string
          itens: Json
          nome: string
          observacao: string
          tipo: Database["public"]["Enums"]["tipo_refeicao"]
          updated_at: string
        }
        Insert: {
          busca?: string | null
          created_at?: string
          horario?: string | null
          id?: string
          itens?: Json
          nome: string
          observacao?: string
          tipo: Database["public"]["Enums"]["tipo_refeicao"]
          updated_at?: string
        }
        Update: {
          busca?: string | null
          created_at?: string
          horario?: string | null
          id?: string
          itens?: Json
          nome?: string
          observacao?: string
          tipo?: Database["public"]["Enums"]["tipo_refeicao"]
          updated_at?: string
        }
        Relationships: []
      }
      regras_pontos: {
        Row: {
          acao: string
          ativo: boolean
          limite_qtd: number | null
          limite_tipo: string
          nome: string
          ordem: number
          pontos: number
          propria: boolean
          updated_at: string
        }
        Insert: {
          acao: string
          ativo?: boolean
          limite_qtd?: number | null
          limite_tipo: string
          nome: string
          ordem?: number
          pontos: number
          propria?: boolean
          updated_at?: string
        }
        Update: {
          acao?: string
          ativo?: boolean
          limite_qtd?: number | null
          limite_tipo?: string
          nome?: string
          ordem?: number
          pontos?: number
          propria?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      rotina_treinos: {
        Row: {
          dia_semana: number | null
          id: string
          ordem: number | null
          rotina_id: string
          treino_id: string
        }
        Insert: {
          dia_semana?: number | null
          id?: string
          ordem?: number | null
          rotina_id: string
          treino_id: string
        }
        Update: {
          dia_semana?: number | null
          id?: string
          ordem?: number | null
          rotina_id?: string
          treino_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_treinos_rotina_id_fkey"
            columns: ["rotina_id"]
            isOneToOne: false
            referencedRelation: "rotinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rotina_treinos_treino_id_fkey"
            columns: ["treino_id"]
            isOneToOne: false
            referencedRelation: "treinos"
            referencedColumns: ["id"]
          },
        ]
      }
      rotinas: {
        Row: {
          created_at: string
          descricao: string
          id: string
          local: string
          nivel: string
          nome: string
          objetivo: string | null
          orientacoes: string
          publicado: boolean
          tema_id: string
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descricao?: string
          id?: string
          local: string
          nivel: string
          nome: string
          objetivo?: string | null
          orientacoes?: string
          publicado?: boolean
          tema_id: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string
          id?: string
          local?: string
          nivel?: string
          nome?: string
          objetivo?: string | null
          orientacoes?: string
          publicado?: boolean
          tema_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotinas_tema_id_fkey"
            columns: ["tema_id"]
            isOneToOne: false
            referencedRelation: "temas"
            referencedColumns: ["id"]
          },
        ]
      }
      temas: {
        Row: {
          dias_liberado: number
          capa_path: string | null
          bloqueado: boolean
          chave: string | null
          cor: string | null
          created_at: string
          descricao: string
          id: string
          libera_em: string | null
          objetivo: string | null
          ordem: number
          publicado: boolean
          tipo: string
          titulo: string
          updated_at: string
        }
        Insert: {
          dias_liberado?: number
          capa_path?: string | null
          bloqueado?: boolean
          chave?: string | null
          cor?: string | null
          created_at?: string
          descricao?: string
          id?: string
          libera_em?: string | null
          objetivo?: string | null
          ordem?: number
          publicado?: boolean
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          dias_liberado?: number
          capa_path?: string | null
          bloqueado?: boolean
          chave?: string | null
          cor?: string | null
          created_at?: string
          descricao?: string
          id?: string
          libera_em?: string | null
          objetivo?: string | null
          ordem?: number
          publicado?: boolean
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      treino_exercicios: {
        Row: {
          alternativo_id: string | null
          carga: string
          combinado: number | null
          descanso_segundos: number
          exercicio_id: string
          id: string
          observacao: string
          ordem: number
          repeticoes: string
          series: number
          series_detalhe: Json
          treino_id: string
        }
        Insert: {
          alternativo_id?: string | null
          carga?: string
          combinado?: number | null
          descanso_segundos?: number
          exercicio_id: string
          id?: string
          observacao?: string
          ordem?: number
          repeticoes?: string
          series?: number
          series_detalhe?: Json
          treino_id: string
        }
        Update: {
          alternativo_id?: string | null
          carga?: string
          combinado?: number | null
          descanso_segundos?: number
          exercicio_id?: string
          id?: string
          observacao?: string
          ordem?: number
          repeticoes?: string
          series?: number
          series_detalhe?: Json
          treino_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treino_exercicios_alternativo_id_fkey"
            columns: ["alternativo_id"]
            isOneToOne: false
            referencedRelation: "exercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treino_exercicios_exercicio_id_fkey"
            columns: ["exercicio_id"]
            isOneToOne: false
            referencedRelation: "exercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treino_exercicios_treino_id_fkey"
            columns: ["treino_id"]
            isOneToOne: false
            referencedRelation: "treinos"
            referencedColumns: ["id"]
          },
        ]
      }
      treinos: {
        Row: {
          alongamento: string
          aquecimento: string
          categoria: string
          created_at: string
          descricao: string
          duracao_minutos: number | null
          id: string
          local: string
          nivel: string
          nome: string
          orientacoes: string
          publicado: boolean
          tema_id: string
          updated_at: string
        }
        Insert: {
          alongamento?: string
          aquecimento?: string
          categoria?: string
          created_at?: string
          descricao?: string
          duracao_minutos?: number | null
          id?: string
          local: string
          nivel: string
          nome: string
          orientacoes?: string
          publicado?: boolean
          tema_id: string
          updated_at?: string
        }
        Update: {
          alongamento?: string
          aquecimento?: string
          categoria?: string
          created_at?: string
          descricao?: string
          duracao_minutos?: number | null
          id?: string
          local?: string
          nivel?: string
          nome?: string
          orientacoes?: string
          publicado?: boolean
          tema_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treinos_tema_id_fkey"
            columns: ["tema_id"]
            isOneToOne: false
            referencedRelation: "temas"
            referencedColumns: ["id"]
          },
        ]
      }
      treinos_feitos: {
        Row: {
          concluido_em: string | null
          created_at: string
          data: string
          id: string
          iniciado_em: string | null
          perfil_id: string
          retomado_em: string | null
          series: Json
          treino_id: string
        }
        Insert: {
          concluido_em?: string | null
          created_at?: string
          data?: string
          id?: string
          iniciado_em?: string | null
          perfil_id?: string
          retomado_em?: string | null
          series?: Json
          treino_id: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          data?: string
          id?: string
          iniciado_em?: string | null
          perfil_id?: string
          retomado_em?: string | null
          series?: Json
          treino_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treinos_feitos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treinos_feitos_treino_id_fkey"
            columns: ["treino_id"]
            isOneToOne: false
            referencedRelation: "treinos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      usos: {
        Args: { c: Database["public"]["Tables"]["cupons"]["Row"] }
        Returns: number
      }
      acesso_do_link: {
        Args: { p_codigo: string }
        Returns: {
          email: string
          tem_senha: boolean
        }[]
      }
      alunas_em_desafios_ativos: { Args: never; Returns: number }
      aprovar_pedido: {
        Args: { p_aprovado_em: string; p_pedido: string; p_perfil: string }
        Returns: boolean
      }
      atualizar_etapas: { Args: { p_perfil: string }; Returns: undefined }
      aula_liberada: { Args: { p_aula: string }; Returns: boolean }
      aulas_da_etapa: { Args: { p_etapa: string }; Returns: Json }
      aulas_previa: { Args: { p_dia: number; p_etapa: string }; Returns: Json }
      cancelar_assinatura: { Args: { p_pedido: string }; Returns: string }
      cancelar_indicacao: {
        Args: { p_indicacao: string; p_motivo: string }
        Returns: undefined
      }
      checkin_desafio: {
        Args: { p_desafio: string; p_foto_path?: string; p_valor?: number }
        Returns: number
      }
      cliques_por_semana: {
        Args: { p_produto: string; p_semanas?: number }
        Returns: {
          cliques: number
          semana: string
        }[]
      }
      cobranca_assinatura: {
        Args: {
          p_aprovada: boolean
          p_pedido: string
          p_proxima: string
          p_quando: string
        }
        Returns: Json
      }
      conceder_pontos: {
        Args: {
          p_acao: string
          p_criado_por?: string
          p_motivo?: string
          p_origem: string
          p_perfil: string
          p_pontos?: number
          p_referencia?: string
        }
        Returns: string
      }
      consultar_cupom: {
        Args: { p_codigo: string }
        Returns: {
          codigo: string
          id: string
          planos: string[]
          tipo: string
          valor: number
        }[]
      }
      confirmar_indicacoes: { Args: never; Returns: number }
      criar_acao: {
        Args: {
          p_limite_qtd: number
          p_limite_tipo: string
          p_nome: string
          p_pontos: number
        }
        Returns: string
      }
      dar_pontos_acao: {
        Args: { p_acao: string; p_perfis: string[] }
        Returns: number
      }
      dia_atual_de: {
        Args: { p_agora: string; p_inicio: string }
        Returns: number
      }
      dia_de_acesso: { Args: never; Returns: number }
      dias_cumpridos: {
        Args: { p_desafio: string; p_perfil: string }
        Returns: number
      }
      duplicar_alimento: { Args: { p_id: string }; Returns: string }
      editar_profissional: {
        Args: {
          p_especialidade: string
          p_nome: string
          p_perfil: string
          p_titulo: string
        }
        Returns: undefined
      }
      eh_admin: { Args: never; Returns: boolean }
      ajustar_gordura: {
        Args: { p_avaliacao: string; p_gordura: number }
        Returns: undefined
      }
      encerrar_parceria: { Args: { p_perfil: string }; Returns: undefined }
      encerrar_pedido: {
        Args: { p_pedido: string; p_status: string }
        Returns: boolean
      }
      entrar_desafio: { Args: { p_desafio: string }; Returns: undefined }
      entrar_live: { Args: { p_live: string }; Returns: Json }
      salvar_convidadas: { Args: { p_lista: Json; p_live: string }; Returns: undefined }
      escolher_tema: { Args: { p_tema: string }; Returns: undefined }
      estornar_lancamento: {
        Args: { p_criado_por: string; p_lancamento: string; p_motivo: string }
        Returns: string
      }
      etapa_pode_avancar: {
        Args: { p_etapa: string; p_perfil: string }
        Returns: boolean
      }
      fazer_checkin: {
        Args: {
          p_duracao?: number
          p_foto_path?: string
          p_refeicao?: string
          p_tipo: string
          p_tipo_treino?: string
        }
        Returns: {
          id: string
          pontos: number
        }[]
      }
      verificar_treino: { Args: { p_precisao: number }; Returns: boolean }
      compartilhei_no_instagram: { Args: never; Returns: number }
      publicar_story: { Args: { p_foto: string; p_legenda: string }; Returns: Json }
      stories_no_ar: {
        Args: never
        Returns: {
          id: string
          perfil_id: string
          autor: string
          foto_path: string
          legenda: string | null
          created_at: string
          minha: boolean
          visto: boolean
          curtidas: number
          curti: boolean
          comentarios: number
        }[]
      }
      marcar_story_visto: { Args: { p_story: string }; Returns: undefined }
      curtir_story: { Args: { p_story: string }; Returns: boolean }
      comentar_story: { Args: { p_story: string; p_texto: string }; Returns: string }
      comentarios_story: {
        Args: { p_story: string }
        Returns: { id: string; autor: string; texto: string; created_at: string; meu: boolean }[]
      }
      apagar_story: { Args: { p_story: string }; Returns: boolean }
      ocultar_story: { Args: { p_story: string; p_motivo: string }; Returns: boolean }
      ocultar_comentario_story: { Args: { p_comentario: string }; Returns: boolean }
      publicar_conquista: {
        Args: { p_tipo: string; p_texto: string; p_foto: string | null }
        Returns: string
      }
      mural: {
        Args: { p_antes: string | null; p_minhas: boolean }
        Returns: {
          id: string
          perfil_id: string
          autor: string
          tipo: string
          texto: string
          foto_path: string | null
          created_at: string
          curtidas: number
          curti: boolean
          comentarios: number
          minha: boolean
        }[]
      }
      curtir_conquista: { Args: { p_id: string }; Returns: boolean }
      comentar_conquista: { Args: { p_id: string; p_texto: string }; Returns: string }
      comentarios_conquista: {
        Args: { p_id: string }
        Returns: { id: string; autor: string; texto: string; created_at: string; meu: boolean }[]
      }
      apagar_conquista: { Args: { p_id: string }; Returns: boolean }
      ocultar_conquista: { Args: { p_id: string }; Returns: boolean }
      ocultar_comentario_conquista: { Args: { p_comentario: string }; Returns: boolean }
      forum_aceitar_regras: { Args: never; Returns: undefined }
      forum_curtir: {
        Args: { p_curtir: boolean; p_resposta: string }
        Returns: undefined
      }
      forum_denunciar: {
        Args: { p_motivo?: string; p_resposta: string; p_topico: string }
        Returns: undefined
      }
      forum_exigir_acesso: { Args: never; Returns: boolean }
      forum_listar: {
        Args: {
          p_aula?: string
          p_busca?: string
          p_categoria?: string
          p_id?: string
          p_limite?: number
          p_minhas?: boolean
        }
        Returns: {
          aula_id: string
          aula_titulo: string
          autora: string
          categoria: string
          created_at: string
          id: string
          minha: boolean
          oculto: boolean
          prazo_em: string
          respondida_em: string
          respostas: Json
          texto: string
          total_respostas: number
          util: boolean
        }[]
      }
      forum_manter: {
        Args: { p_resposta: string; p_topico: string }
        Returns: undefined
      }
      forum_marcar_util: { Args: { p_topico: string }; Returns: boolean }
      forum_marcar_vista: { Args: { p_topico: string }; Returns: undefined }
      forum_minhas_respondidas: {
        Args: never
        Returns: {
          id: string
          respondida_em: string
          texto: string
        }[]
      }
      forum_excluir: {
        Args: { p_resposta: string; p_topico: string }
        Returns: undefined
      }
      forum_ocultar: {
        Args: { p_motivo: string; p_resposta: string; p_topico: string }
        Returns: undefined
      }
      forum_perguntar: {
        Args: { p_aula?: string; p_categoria: string; p_texto: string }
        Returns: string
      }
      forum_responder: {
        Args: { p_texto: string; p_topico: string }
        Returns: string
      }
      google_conectado: {
        Args: never
        Returns: {
          conectado_em: string
          conta: string
        }[]
      }
      hoje_brasilia: { Args: never; Returns: string }
      invalidar_checkin: {
        Args: { p_checkin: string; p_motivo: string }
        Returns: number
      }
      lancar_ajuste: {
        Args: { p_motivo: string; p_perfil: string; p_pontos: number }
        Returns: string
      }
      lembretes_de_agua: {
        Args: never
        Returns: {
          auth: string
          endpoint: string
          inscricao: string
          meta: number
          p256dh: string
          total: number
        }[]
      }
      lembretes_de_live: {
        Args: never
        Returns: {
          auth: string
          data: string
          endpoint: string
          inscricao: string
          live: string
          p256dh: string
          tema: string
        }[]
      }
      liberar_acesso: {
        Args: { p_inicio: string; p_perfil: string }
        Returns: undefined
      }
      marcar_fotos_apagadas: { Args: { p_ids: string[] }; Returns: undefined }
      marcar_pedido: {
        Args: { p_detalhe: string; p_pedido: string; p_status: string }
        Returns: boolean
      }
      minha_pendencia: {
        Args: never
        Returns: {
          fatura_url: string
          pausado: boolean
        }[]
      }
      meus_desafios: {
        Args: never
        Returns: {
          tema_id: string | null
          bonus_conclusao: number
          descricao: string
          dias_feitos: number
          encerrado: boolean
          feito_hoje: boolean
          fim: string
          id: string
          inicio: string
          meta_diaria: number
          meta_dias: number
          nome: string
          participando: boolean
          participantes: number
          pontos_por_dia: number
          premio: string
          premio_surpresa: boolean
          tipo_checkin: string
          unidade: string
        }[]
      }
      meus_pontos_do_dia: {
        Args: never
        Returns: {
          acao: string
          feitas_hoje: number
          limite_qtd: number
          limite_tipo: string
          nome: string
          ordem: number
          pontos: number
          pontos_hoje: number
          propria: boolean
        }[]
      }
      mover_aula: {
        Args: { p_direcao: number; p_id: string }
        Returns: undefined
      }
      mover_etapa: {
        Args: { p_direcao: number; p_id: string }
        Returns: undefined
      }
      pendencias_aluna: {
        Args: { p_perfil: string }
        Returns: {
          andamento: boolean
          feito: boolean
          item: string
          lembrada_em: string | null
          nome: string
        }[]
      }
      meus_lembretes: {
        Args: never
        Returns: { item: string; lembrada_em: string; nome: string; para: string }[]
      }
      lembrar_aluna: {
        Args: { p_perfil: string; p_item: string }
        Returns: { nome: string; novo: boolean; para: string }[]
      }
      etapa_do_tema: { Args: { p_tema: string }; Returns: string }
      inicio_do_tema: { Args: { p_tema: string }; Returns: number }
      tema_aberto: { Args: { p_tema: string }; Returns: boolean }
      salvar_materiais_apoio: {
        Args: { p_itens: Json; p_material: string }
        Returns: undefined
      }
      salvar_materiais_tema: { Args: { p_tema: string; p_itens: Json }; Returns: undefined }
      ordenar_temas: {
        Args: { p_ids: string[] }
        Returns: undefined
      }
      mover_tema: {
        Args: { p_direcao: number; p_id: string }
        Returns: undefined
      }
      objetivo_da_aluna: { Args: never; Returns: string }
      painel_alunas: {
        Args: never
        Returns: {
          acesso_fim_em: string
          acesso_inicio_em: string
          apelido: string
          aulas_concluidas: number
          aulas_liberadas: number
          cobranca: string
          dia: number
          id: string
          nome: string
          parceira: boolean
          ultimo_acesso_em: string
        }[]
      }
      painel_denuncias_forum: {
        Args: never
        Returns: {
          autora: string
          motivos: string[]
          resposta_id: string
          texto: string
          topico_id: string
          total: number
          ultima: string
        }[]
      }
      painel_desafios: {
        Args: never
        Returns: {
          concluintes: number
          id: string
          participantes: number
        }[]
      }
      painel_equipe: {
        Args: never
        Returns: {
          convite_pendente: boolean
          email: string
          especialidade: string
          eu: boolean
          foto_path: string
          id: string
          nome: string
          titulo_profissional: string
          ultimo_acesso: string
        }[]
      }
      painel_forum: {
        Args: never
        Returns: {
          abertas: number
          perto: number
          respondidas_semana: number
          vencidas: number
        }[]
      }
      painel_loja: {
        Args: never
        Returns: {
          cliques_mes: number
          mais_clicado: string
          mais_clicado_cliques: number
          parceiros_ativos: number
          publicados: number
        }[]
      }
      painel_pontos: {
        Args: never
        Returns: {
          checkins_hoje: number
          fotos_denunciadas: number
          indicacoes_mes: number
          pontos_mes: number
        }[]
      }
      participantes_desafio: {
        Args: { p_desafio: string }
        Returns: {
          apelido: string
          dias: number
          meta: number
          nome: string
          perfil_id: string
        }[]
      }
      perfil_por_email: { Args: { p_email: string }; Returns: string }
      perguntas_validas: { Args: { p: Json }; Returns: boolean }
      ranking_desafio: {
        Args: { p_desafio: string }
        Returns: {
          apelido: string
          dias: number
          eu: boolean
          posicao: number
        }[]
      }
      ranking_pontos: {
        Args: { p_periodo: string }
        Returns: {
          apelido: string
          avatar_path: string
          eu: boolean
          pontos: number
          posicao: number
        }[]
      }
      registrar_acesso: { Args: never; Returns: undefined }
      registrar_agua: {
        Args: { p_ml: number }
        Returns: {
          meta: number
          pontos: number
          total: number
        }[]
      }
      registrar_assinatura: {
        Args: { p_mp_assinatura: string; p_pedido: string; p_proxima: string }
        Returns: undefined
      }
      registrar_clique_loja: { Args: { p_produto: string }; Returns: undefined }
      registrar_indicacao: {
        Args: {
          p_codigo: string
          p_cpf: string
          p_email: string
          p_indicada?: string
          p_nome: string
        }
        Returns: string
      }
      remover_profissional: { Args: { p_perfil: string }; Returns: undefined }
      resumo_treinos: { Args: never; Returns: Json }
      retomar_treino: { Args: { p_treino: string }; Returns: Json }
      minha_reavaliacao: {
        Args: never
        Returns: { intervalo: number; proxima: string; ultima: string }[]
      }
      definir_evento: { Args: { p_evento: string | null; p_data: string | null }; Returns: undefined }
      minha_oferta_antes_depois: { Args: never; Returns: { disponivel: boolean; status: string | null }[] }
      enviar_antes_depois: {
        Args: {
          p_antes_frente: string
          p_antes_lado: string
          p_depois_frente: string
          p_depois_lado: string
          p_autoriza: boolean
        }
        Returns: string
      }
      decidir_antes_depois: {
        Args: { p_id: string; p_aprovar: boolean; p_motivo: string | null }
        Returns: boolean
      }
      salvar_suplementacao: { Args: { p_itens: string[] }; Returns: number }
      salvar_balanco: {
        Args: { p_fome: number | null; p_habitos: string[]; p_sono: number | null }
        Returns: number
      }
      denunciar_story: { Args: { p_story: string }; Returns: boolean }
      denuncias_stories: {
        Args: never
        Returns: { denuncias: number; story_id: string }[]
      }
      perfil_da_turma: {
        Args: { p_perfil: string }
        Returns: { avatar_path: string | null; bio: string | null; nome: string }[]
      }
      meus_sorteios: {
        Args: never
        Returns: {
          detalhe: string | null
          ganhadora: string | null
          ganhei: boolean
          id: string
          participo: boolean
          premio: string | null
          sorteado: boolean
          sorteia_em: string
          titulo: string
        }[]
      }
      sortear_vencidos: { Args: never; Returns: number }
      registrar_dia_atrasado: { Args: { p_dia: string; p_tipo: string }; Returns: number }
      aceitar_termo: { Args: never; Returns: string }
      salvar_alimento: {
        Args: { p_alimento: Json; p_medidas: Json }
        Returns: string
      }
      salvar_materiais_comece: {
        Args: { p_itens: Json }
        Returns: undefined
      }
      salvar_materiais: {
        Args: { p_aula: string; p_itens: Json }
        Returns: undefined
      }
      salvar_perfil_equipe: {
        Args: {
          p_especialidade: string
          p_foto_path: string
          p_nome: string
          p_titulo: string
        }
        Returns: undefined
      }
      salvar_receita_itens: {
        Args: { p_itens: Json; p_receita: string }
        Returns: undefined
      }
      salvar_rotina: { Args: { p_dias: Json; p_rotina: Json }; Returns: string }
      salvar_treino: {
        Args: { p_itens: Json; p_treino: Json }
        Returns: string
      }
      series_validas: { Args: { p: Json }; Returns: boolean }
      situacao_pedido: { Args: { p_pedido: string }; Returns: Json }
      suspender_inadimplentes: { Args: never; Returns: number }
      definir_objetivo: {
        Args: { p_objetivo: string; p_peso: number | null; p_meta: number | null }
        Returns: undefined
      }
      meu_plano: { Args: never; Returns: Json }
      resumo_trilhas: { Args: never; Returns: Json }
      tem_acesso_ativo: { Args: never; Returns: boolean }
      tema_do_treino_da_aluna: { Args: never; Returns: string }
      texto_busca: { Args: { valor: string }; Returns: string }
      treino_visivel: { Args: { p_treino: string }; Returns: boolean }
      trilha_aluna: { Args: never; Returns: Json }
      trilha_previa: { Args: { p_dia: number; p_tema?: string }; Returns: Json }
      vencedoras_desafio: {
        Args: { p_desafio: string }
        Returns: {
          apelido: string
          dias: number
          nome: string
          perfil_id: string
        }[]
      }
    }
    Enums: {
      papel: "aluna" | "admin"
      publico_desafio: "todas" | "inscritas"
      tipo_checkin: "sim_nao" | "foto" | "numero"
      tipo_refeicao:
        | "cafe"
        | "lanche"
        | "almoco"
        | "jantar"
        | "ceia"
        | "pre_treino"
        | "pos_treino"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      papel: ["aluna", "admin"],
      publico_desafio: ["todas", "inscritas"],
      tipo_checkin: ["sim_nao", "foto", "numero"],
      tipo_refeicao: [
        "cafe",
        "lanche",
        "almoco",
        "jantar",
        "ceia",
        "pre_treino",
        "pos_treino",
      ],
    },
  },
} as const
