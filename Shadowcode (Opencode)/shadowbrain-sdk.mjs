/**
 * SHADOWBRAIN SDK - Para agentes conectados
 * 
 * Este módulo permite a cualquier agente leer/escribir
 * en el ShadowBrain compartido de Hoja.
 */

import admin from 'firebase-admin';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Inicializar Firebase (usar credenciales locales o de entorno)
import fs from 'fs';

function initFirebase() {
  try {
    // Buscar en múltiples ubicaciones
    const possiblePaths = [
      '../shadowmaster-service-account.json',
      'C:/Users/kv122/Desktop/Shadowflow/shadowmaster-service-account.json'
    ];
    
    let serviceAccount = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        serviceAccount = p;
        break;
      }
    }
    
    if (serviceAccount && !admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      console.log('[ShadowBrain] Firebase inicializado');
    } else if (!admin.apps.length) {
      throw new Error('No se encontró archivo de credenciales');
    }
  } catch (error) {
    console.warn('[ShadowBrain] Firebase no inicializado:', error.message);
  }
}

// ============================================================================
// CLASE SHADOWBRAIN CLIENT
// ============================================================================

export class ShadowBrainClient {
  constructor(userId = '8217398607') {
    this.userId = userId;
    this.db = null;
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;
    initFirebase();
    this.db = admin.firestore();
    this.initialized = true;
    console.log(`[ShadowBrain] Conectado como agente. UserID: ${this.userId}`);
  }

  // ==========================================================================
  // MÉTODOS DE IDENTIDAD
  // ==========================================================================

  async getIdentity() {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    return doc.exists ? doc.data().identity : null;
  }

  async updateIdentity(updates) {
    await this.init();
    await this.db.collection('shadowbrains').doc(this.userId)
      .update({ identity: updates });
    return { success: true, message: 'Identidad actualizada' };
  }

  // ==========================================================================
  // MÉTODOS DE MEMORIA
  // ==========================================================================

  async getMemory() {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    return doc.exists ? doc.data().memory : { learned_preferences: [], goals: [], history: [], insights: [] };
  }

  async addPreference(preference) {
    await this.init();
    const ref = this.db.collection('shadowbrains').doc(this.userId);
    await ref.update({
      'memory.learned_preferences': admin.firestore.FieldValue.arrayUnion({
        ...preference,
        timestamp: new Date().toISOString(),
        source: 'shadowcode'
      })
    });
    return { success: true, message: 'Preferencia guardada' };
  }

  async addGoal(goal) {
    await this.init();
    const ref = this.db.collection('shadowbrains').doc(this.userId);
    await ref.update({
      'memory.goals': admin.firestore.FieldValue.arrayUnion({
        ...goal,
        timestamp: new Date().toISOString(),
        source: 'shadowcode'
      })
    });
    return { success: true, message: 'Meta guardada' };
  }

  async addInsight(insight) {
    await this.init();
    const ref = this.db.collection('shadowbrains').doc(this.userId);
    await ref.update({
      'memory.insights': admin.firestore.FieldValue.arrayUnion({
        ...insight,
        timestamp: new Date().toISOString(),
        source: 'shadowcode'
      })
    });
    return { success: true, message: 'Insight guardado' };
  }

  // ==========================================================================
  // MÉTODOS DE CONTEXTO ACTIVO
  // ==========================================================================

  async getActiveContext() {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    return doc.exists ? doc.data().active_context : { current_projects: {}, pending_tasks: [], recent_discussions: [] };
  }

  async addTask(task) {
    await this.init();
    const ref = this.db.collection('shadowbrains').doc(this.userId);
    await ref.update({
      'active_context.pending_tasks': admin.firestore.FieldValue.arrayUnion({
        ...task,
        created: new Date().toISOString(),
        created_by: 'shadowcode'
      })
    });
    return { success: true, message: 'Tarea agregada' };
  }

  async completeTask(taskId) {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    if (!doc.exists) return { success: false, message: 'No encontrado' };
    
    const context = doc.data().active_context;
    const tasks = context.pending_tasks || [];
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, completed: true, completed_at: new Date().toISOString() } : t
    );
    
    await this.db.collection('shadowbrains').doc(this.userId)
      .update({ 'active_context.pending_tasks': updatedTasks });
    
    return { success: true, message: 'Tarea completada' };
  }

  async addDiscussion(discussion) {
    await this.init();
    const ref = this.db.collection('shadowbrains').doc(this.userId);
    await ref.update({
      'active_context.recent_discussions': admin.firestore.FieldValue.arrayUnion({
        ...discussion,
        timestamp: new Date().toISOString(),
        source: 'shadowcode'
      })
    });
    
    // Mantener solo últimos 20
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    if (doc.exists) {
      const discussions = doc.data().active_context.recent_discussions || [];
      if (discussions.length > 20) {
        discussions.shift();
        await this.db.collection('shadowbrains').doc(this.userId)
          .update({ 'active_context.recent_discussions': discussions });
      }
    }
    
    return { success: true, message: 'Discusión guardada' };
  }

  // ==========================================================================
  // MÉTODOS DE ESTADO DEL SISTEMA
  // ==========================================================================

  async getSystemState() {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    return doc.exists ? doc.data().system_state : null;
  }

  async updateSystemState(updates) {
    await this.init();
    await this.db.collection('shadowbrains').doc(this.userId)
      .update({ system_state: updates });
    return { success: true, message: 'Estado actualizado' };
  }

  async incrementStat(statName, value = 1) {
    await this.init();
    const path = `system_state.${statName}`;
    await this.db.collection('shadowbrains').doc(this.userId)
      .update({
        [path]: admin.firestore.FieldValue.increment(value)
      });
    return { success: true, message: `${statName} incrementado` };
  }

  // ==========================================================================
  // MÉTODO COMPREHENSIVO - OBTENER TODO
  // ==========================================================================

  async getFullContext() {
    await this.init();
    const doc = await this.db.collection('shadowbrains').doc(this.userId).get();
    if (!doc.exists) {
      return {
        identity: null,
        memory: null,
        active_context: null,
        system_state: null,
        protocols: null
      };
    }
    return doc.data();
  }

  // ==========================================================================
  // LOG DE ACTIVIDAD
  // ==========================================================================

  async logActivity(activity) {
    await this.init();
    await this.db.collection('shadowbrains').doc(this.userId)
      .collection('logs').add({
        ...activity,
        agent: 'shadowcode',
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });
    return { success: true, message: 'Actividad logueada' };
  }

  // ==========================================================================
  // HELPERS
  // ==========================================================================

  async whatDoIKnowAboutHoja() {
    const memory = await this.getMemory();
    const context = await this.getActiveContext();
    const identity = await this.getIdentity();
    
    return {
      hoa_name: identity?.user_name || 'Hoja',
      hoa_title: identity?.user_title || 'Desconocido',
      hoa_philosophy: identity?.philosophy || 'Desconocida',
      preferences: memory?.learned_preferences || [],
      goals: memory?.goals || [],
      insights: memory?.insights || [],
      projects: context?.current_projects || {},
      pendingTasks: context?.pending_tasks || []
    };
  }

  async learnAboutHoja(category, content, metadata = {}) {
    const entry = {
      category,
      content,
      ...metadata,
      timestamp: new Date().toISOString()
    };
    
    switch(category) {
      case 'preference':
        return this.addPreference(entry);
      case 'goal':
        return this.addGoal(entry);
      case 'insight':
        return this.addInsight(entry);
      case 'discussion':
        return this.addDiscussion(entry);
      case 'task':
        return this.addTask(entry);
      default:
        return this.addInsight({ ...entry, category: 'general' });
    }
  }

  // ==========================================================================
  // MÉTODOS DE SHADOWCARDS - Accesibles por todos los agentes
  // ==========================================================================

  async saveShadowCardPrompt(prompt) {
    await this.init();
    const docRef = this.db.collection('shadowcard_prompts').doc(prompt.character_id);
    const existing = await docRef.get();
    
    const data = {
      ...prompt,
      created_at: existing.exists ? existing.data().created_at : new Date(),
      updated_at: new Date(),
      source_agent: 'shadowcode'
    };
    
    await docRef.set(data, { merge: true });
    return { success: true, prompt_id: prompt.character_id, message: 'Prompt guardado' };
  }

  async getShadowCardPrompt(characterId) {
    await this.init();
    const doc = await this.db.collection('shadowcard_prompts').doc(characterId).get();
    return doc.exists ? doc.data() : null;
  }

  async getAllShadowCardPrompts(limit = 100) {
    await this.init();
    const q = this.db.collection('shadowcard_prompts')
                .orderBy('created_at', 'desc')
                .limit(limit);
    const snapshot = await q.get();
    
    const prompts = [];
    snapshot.forEach(doc => prompts.push(doc.data()));
    return prompts;
  }

  async getShadowCardPromptsByElement(element) {
    await this.init();
    const q = this.db.collection('shadowcard_prompts')
                .where('element', '==', element)
                .orderBy('created_at', 'desc');
    const snapshot = await q.get();
    
    const prompts = [];
    snapshot.forEach(doc => prompts.push(doc.data()));
    return prompts;
  }

  async getShadowCardPromptsByRarity(rarity) {
    await this.init();
    const q = this.db.collection('shadowcard_prompts')
                .where('rarity', '==', rarity)
                .orderBy('created_at', 'desc');
    const snapshot = await q.get();
    
    const prompts = [];
    snapshot.forEach(doc => prompts.push(doc.data()));
    return prompts;
  }

  async searchShadowCardPrompts(query) {
    await this.init();
    const allPrompts = await this.getAllShadowCardPrompts(200);
    const lowerQuery = query.toLowerCase();
    
    return allPrompts.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.character_id.toLowerCase().includes(lowerQuery) ||
      (p.tags && p.tags.some(tag => tag.toLowerCase().includes(lowerQuery)))
    );
  }

  async deleteShadowCardPrompt(characterId) {
    await this.init();
    await this.db.collection('shadowcard_prompts').doc(characterId).delete();
    return { success: true, message: 'Prompt eliminado' };
  }

  async getShadowCardLibrary() {
    const prompts = await this.getAllShadowCardPrompts(100);
    return {
      total: prompts.length,
      by_element: {
        tierra: prompts.filter(p => p.element === 'tierra').length,
        agua: prompts.filter(p => p.element === 'agua').length,
        fuego: prompts.filter(p => p.element === 'fuego').length,
        aire: prompts.filter(p => p.element === 'aire').length,
        eter: prompts.filter(p => p.element === 'éter').length,
        luz: prompts.filter(p => p.element === 'luz').length,
        sombra: prompts.filter(p => p.element === 'sombra').length
      },
      by_rarity: {
        common: prompts.filter(p => p.rarity === 'common').length,
        rare: prompts.filter(p => p.rarity === 'rare').length,
        epic: prompts.filter(p => p.rarity === 'epic').length,
        legendary: prompts.filter(p => p.rarity === 'legendary').length
      },
      prompts: prompts
    };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default ShadowBrainClient;

// Ejemplo de uso:
// import { ShadowBrainClient } from './shadowbrain-sdk.mjs';
// const brain = new ShadowBrainClient();
// await brain.learnAboutHoja('preference', 'Le gusta el café por las mañanas');
// const context = await brain.whatDoIKnowAboutHoja();
