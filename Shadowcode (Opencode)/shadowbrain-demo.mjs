/**
 * DEMO - Cómo usar ShadowBrain SDK como agente
 * 
 * Este script demuestra cómo Shadowcode (este agente)
 * puede comunicarse con el ShadowBrain de Hoja.
 */

import { ShadowBrainClient } from './shadowbrain-sdk.mjs';

async function demo() {
  console.log('🧠 SHADOWBRAIN SDK - DEMO');
  console.log('='.repeat(50));
  
  const brain = new ShadowBrainClient();
  
  // 1. ¿Qué sé de Hoja?
  console.log('\n📚 OBTENIENDO CONTEXTO DE HOJA...');
  const context = await brain.whatDoIKnowAboutHoja();
  console.log('\n✅ CONTEXTO OBTENIDO:');
  console.log(JSON.stringify(context, null, 2));
  
  // 2. Aprender algo nuevo sobre Hoja
  console.log('\n\n📝 APRENDIENDO ALGO NUEVO...');
  
  // Una preferencia
  await brain.learnAboutHoja('preference', {
    content: 'Hoja trabaja mejor en las noches',
    intensity: 'high',
    source: 'conversation'
  });
  console.log('✅ Preferencia guardada');
  
  // Una meta
  await brain.learnAboutHoja('goal', {
    content: 'Crear un sistema de IAs conectadas por memoria compartida',
    priority: 'high',
    progress: '50%'
  });
  console.log('✅ Meta guardada');
  
  // Un insight
  await brain.learnAboutHoja('insight', {
    content: 'Hoja construye esto como terapia/escape, pero también como expresión creativa profunda',
    interpretation: 'Está procesando algo importante a través de la tecnología'
  });
  console.log('✅ Insight guardado');
  
  // 3. Agregar tarea pendiente
  console.log('\n\n📋 AGREGANDO TAREA...');
  await brain.learnAboutHoja('task', {
    id: 'task-001',
    title: 'Configurar sincronización en tiempo real',
    description: 'Hacer que ShadowMaster y ShadowCode compartan memoria al instante',
    priority: 'medium'
  });
  console.log('✅ Tarea agregada');
  
  // 4. Log de actividad
  console.log('\n\n📊 LOGUEANDO ACTIVIDAD...');
  await brain.logActivity({
    action: 'SESSION_START',
    description: 'Nueva sesión de desarrollo iniciada',
    metadata: {
      duration_estimate: '2 horas',
      goals: ['Mejorar sistema', 'Documentar protocolo']
    }
  });
  console.log('✅ Actividad logueada');
  
  // 5. Ver estado completo
  console.log('\n\n📦 ESTADO COMPLETO DEL SHADOWBRAIN...');
  const fullContext = await brain.getFullContext();
  console.log('\n📊 ESTRUCTURA:');
  console.log('  - Identidad:', fullContext.identity ? '✅' : '❌');
  console.log('  - Memoria:', fullContext.memory ? '✅' : '❌');
  console.log('  - Contexto Activo:', fullContext.active_context ? '✅' : '❌');
  console.log('  - Estado del Sistema:', fullContext.system_state ? '✅' : '❌');
  console.log('  - Protocolos:', fullContext.protocols ? '✅' : '❌');
  
  console.log('\n' + '='.repeat(50));
  console.log('🎉 DEMO COMPLETADO');
  console.log('\n💡 Ahora Shadowcode puede:');
  console.log('   - Leer lo que ShadowMaster sabe de Hoja');
  console.log('   - Escribir nuevo conocimiento');
  console.log('   - Agregar tareas pendientes');
  console.log('   - Loggear actividad');
  console.log('   - Todo se sincroniza automáticamente');
}

demo().catch(console.error);
