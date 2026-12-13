import {NATIVE_GAME_SOURCES} from './native-game-sources.js';
import {zipGeneratedFiles} from './java-game-generator.js';
export function planNativeGame(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>64||!/^[\p{L}\p{N} _-]+$/u.test(input.title)||!['coleta','sobrevivencia'].includes(input.genre))throw Error('Título ou gênero inválido.');
 for(const [k,min,max] of [['goal',input.genre==='coleta'?1:5,input.genre==='coleta'?24:120],['difficulty',1,5],['seed',0,4294967295]])if(!Number.isSafeInteger(input[k])||input[k]<min||input[k]>max)throw Error('Parâmetro inválido: '+k);
 return {version:1,engine:'C++20 / Win32 GDI',spec:{title:input.title.trim(),genre:input.genre,goal:input.goal,difficulty:input.difficulty,seed:input.seed},limits:'Protótipo 2D de coleta ou sobrevivência. Sem assets externos, áudio, save, 3D ou multiplayer. Dificuldade e semente afetam sobrevivência. Linux: apenas lógica/headless. Windows: janela GDI.'};
}
export function generateNativeGame(input,expected,approved){
 if(approved!==true)throw Error('Aprovação necessária');
 const plan=planNativeGame(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano mudou');
 const s=plan.spec,config='#pragma once\n#include "state.hpp"\nnamespace config {\ninline constexpr wchar_t title[]=L"'+s.title+'";\ninline constexpr game::Mode mode=game::Mode::'+(s.genre==='coleta'?'Collect':'Survival')+';\ninline constexpr int goal='+s.goal+',difficulty='+s.difficulty+';\ninline constexpr std::uint32_t seed='+s.seed+'u;\n}\n';
 return {plan,files:{...NATIVE_GAME_SOURCES,'src/config.hpp':config,'README.md':'# '+s.title+'\n\nC++20, Win32 GDI. Windows x64 com CMake e Visual Studio Build Tools (Desktop C++):\n\ncmake -S . -B build -A x64\ncmake --build build --config Release\nctest --test-dir build -C Release --output-on-failure\n./build/Release/JarvisNative.exe\n\nWASD/setas, P pausa, R reinicia. EXE nativo, sem JVM/Chromium; usa DLLs do Windows. Janela e console neste protótipo. Linux: cmake sem -A, testar lógica/headless apenas. O navegador não compila. Sem áudio, salvamento ou engine 3D.\n','jarvis-native-game.json':JSON.stringify({format:'jarvis-native-game',plan,validation:'Fontes; compile e teste no destino.'},null,2)}};
}
export function zipNativeGame(r){const fresh=generateNativeGame(r.plan.spec,r.plan,true);if(JSON.stringify(fresh.files)!==JSON.stringify(r.files))throw Error('Arquivos divergentes');return zipGeneratedFiles(fresh.files);}
