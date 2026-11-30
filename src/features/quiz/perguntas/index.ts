import type { Passo, Respostas } from '../tipos'
import { metas } from './metas'
import { perfil } from './perfil'
import { rotina } from './rotina'
import { treino } from './treino'

export const PASSOS: Passo[] = [...perfil, ...treino, ...rotina, ...metas]

/** Passos que valem para as respostas de agora (alguns só aparecem para um objetivo). */
export const passosPara = (r: Respostas): Passo[] => PASSOS.filter((p) => !p.se || p.se(r))
